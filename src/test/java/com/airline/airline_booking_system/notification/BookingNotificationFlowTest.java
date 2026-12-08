package com.airline.airline_booking_system.notification;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assumptions.assumeTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.kafka.core.KafkaTemplate;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.templatemode.TemplateMode;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import com.airline.airline_booking_system.kafka.producer.OutboxKafkaPublisher;
import com.airline.airline_booking_system.notification.consumer.BookingEventConsumer;
import com.airline.airline_booking_system.notification.entity.NotificationHistory;
import com.airline.airline_booking_system.notification.enums.NotificationStatus;
import com.airline.airline_booking_system.notification.enums.NotificationType;
import com.airline.airline_booking_system.notification.repository.NotificationHistoryRepository;
import com.airline.airline_booking_system.notification.service.EmailService;
import com.airline.airline_booking_system.notification.service.MockEmailService;
import com.airline.airline_booking_system.notification.service.NotificationEmailTemplate;
import com.airline.airline_booking_system.notification.service.NotificationEmailWorker;
import com.airline.airline_booking_system.notification.service.NotificationService;
import com.airline.airline_booking_system.notification.service.SmtpEmailService;
import com.airline.airline_booking_system.outbox.entity.OutboxEvent;
import com.airline.airline_booking_system.outbox.event.BookingCancelledEvent;
import com.airline.airline_booking_system.outbox.event.BookingConfirmedEvent;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import tools.jackson.databind.json.JsonMapper;

class BookingNotificationFlowTest {
    private static final String BOOKING_ID = "booking-phase5-test";
    private static final String RECIPIENT = "customer@example.com";
    private static final String RECIPIENT_NAME = "Nguyen Van A";

    private final List<NotificationHistory> savedNotifications = new ArrayList<>();

    private NotificationHistoryRepository repository;
    private KafkaTemplate<String, String> kafkaTemplate;
    private JsonMapper jsonMapper;
    private OutboxKafkaPublisher outboxPublisher;
    private NotificationService notificationService;
    private BookingEventConsumer consumer;

    @BeforeEach
    void setUp() {
        savedNotifications.clear();
        repository = mock(NotificationHistoryRepository.class);
        kafkaTemplate = mock(KafkaTemplate.class);
        jsonMapper = JsonMapper.builder().findAndAddModules().build();
        outboxPublisher = new OutboxKafkaPublisher(kafkaTemplate, jsonMapper);
        notificationService = new NotificationService(repository);

        Validator validator = Validation.buildDefaultValidatorFactory().getValidator();
        consumer = new BookingEventConsumer(validator, notificationService);

        when(kafkaTemplate.send(anyString(), anyString(), anyString()))
                .thenAnswer(invocation -> new CompletableFuture<>());
        when(repository.existsByEventIdAndNotificationTypeAndRecipient(anyString(), any(), anyString()))
                .thenAnswer(invocation -> savedNotifications.stream().anyMatch(notification ->
                        notification.getEventId().equals(invocation.getArgument(0))
                                && notification.getNotificationType() == invocation.getArgument(1)
                                && notification.getRecipient().equals(invocation.getArgument(2))));
        when(repository.save(any(NotificationHistory.class))).thenAnswer(invocation -> {
            NotificationHistory notification = invocation.getArgument(0);
            if (notification.getId() == null) notification.setId(UUID.randomUUID().toString());
            if (notification.getCreatedAt() == null) notification.setCreatedAt(Instant.now());
            if (notification.getStatus() == null) notification.setStatus(NotificationStatus.PENDING);
            savedNotifications.add(notification);
            return notification;
        });
        when(repository.findTop20ByStatusOrderByCreatedAtAsc(NotificationStatus.PENDING))
                .thenAnswer(invocation -> savedNotifications.stream()
                        .filter(notification -> notification.getStatus() == NotificationStatus.PENDING)
                        .toList());
        when(repository.claimPending(anyString(), eq(NotificationStatus.PENDING),
                eq(NotificationStatus.PROCESSING), any(Instant.class))).thenAnswer(invocation -> {
                    NotificationHistory notification = findNotification(invocation.getArgument(0));
                    if (notification == null || notification.getStatus() != NotificationStatus.PENDING) return 0;
                    notification.setStatus(NotificationStatus.PROCESSING);
                    notification.setRetryCount(notification.getRetryCount() + 1);
                    notification.setProcessingUntil(invocation.getArgument(3));
                    return 1;
                });
        when(repository.findById(anyString())).thenAnswer(invocation ->
                Optional.ofNullable(findNotification(invocation.getArgument(0))));
    }

    @Test
    void bookingConfirmationAndCancellationFlowRendersHtmlAndHandsItToEmailService() {
        publishBookingEvent("BookingConfirmedEvent", "booking-confirmed", "BK-CONFIRMED",
                new BigDecimal("1250000"));
        publishBookingEvent("BookingCancelledEvent", "booking-cancelled", "BK-CANCELLED",
                new BigDecimal("980000"));

        ArgumentCaptor<String> payloads = ArgumentCaptor.forClass(String.class);
        verify(kafkaTemplate, times(2)).send(anyString(), anyString(), payloads.capture());
        consumer.onBookingConfirmed(payloads.getAllValues().get(0));
        consumer.onBookingCancelled(payloads.getAllValues().get(1));

        assertEquals(2, savedNotifications.size());
        EmailService emailService = mock(EmailService.class);
        NotificationEmailWorker worker = new NotificationEmailWorker(
                notificationService, emailService, new NotificationEmailTemplate(templateEngine()));
        worker.processPending();

        ArgumentCaptor<String> recipients = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<String> subjects = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<String> textBodies = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<String> htmlBodies = ArgumentCaptor.forClass(String.class);
        verify(emailService, times(2)).send(
                recipients.capture(), subjects.capture(), textBodies.capture(), htmlBodies.capture());

        assertTrue(recipients.getAllValues().stream().allMatch(RECIPIENT::equals));
        assertTrue(subjects.getAllValues().stream().anyMatch(subject -> subject.contains("BK-CONFIRMED")));
        assertTrue(subjects.getAllValues().stream().anyMatch(subject -> subject.contains("BK-CANCELLED")));
        assertTrue(htmlBodies.getAllValues().stream().allMatch(body -> body.contains("Airline Booking System")));
        assertTrue(htmlBodies.getAllValues().stream().anyMatch(body -> body.contains("BK-CONFIRMED")));
        assertTrue(htmlBodies.getAllValues().stream().anyMatch(body -> body.contains("BK-CANCELLED")));
        assertTrue(htmlBodies.getAllValues().stream().allMatch(body -> body.contains("12A, 12B")));
        assertTrue(htmlBodies.getAllValues().stream().allMatch(body -> body.contains("TP Hồ Chí Minh")));
        assertTrue(textBodies.getAllValues().stream().allMatch(body -> body.contains(RECIPIENT_NAME)));
        assertTrue(textBodies.getAllValues().stream().allMatch(body -> body.contains("Số ghế: 12A, 12B")));
        assertTrue(textBodies.getAllValues().stream().allMatch(body -> body.contains("Điểm đến: TP Hồ Chí Minh")));
        assertTrue(savedNotifications.stream().allMatch(n -> n.getStatus() == NotificationStatus.SENT));
        assertTrue(savedNotifications.stream().allMatch(n -> n.getSentAt() != null));
    }

    @Test
    void sendsARealHtmlNotificationThroughConfiguredSmtpWhenOptedIn() {
        assumeTrue("true".equalsIgnoreCase(System.getenv("RUN_REAL_SMTP_NOTIFICATION_TEST")),
                "Set RUN_REAL_SMTP_NOTIFICATION_TEST=true to send a real message");

        String recipient = requiredEnvironment("REAL_SMTP_TEST_RECIPIENT");
        String username = requiredEnvironment("MAIL_USERNAME");
        String password = requiredEnvironment("MAIL_PASSWORD");
        String from = requiredEnvironment("MAIL_FROM");

        publishBookingEvent("BookingConfirmedEvent", "booking-confirmed", "BK-PHASE5-TEST",
                new BigDecimal("1.00"));
        ArgumentCaptor<String> payload = ArgumentCaptor.forClass(String.class);
        verify(kafkaTemplate).send(eq("booking-confirmed"), eq(BOOKING_ID), payload.capture());

        BookingEventConsumer realRecipientConsumer = new BookingEventConsumer(
                Validation.buildDefaultValidatorFactory().getValidator(), notificationService);
        realRecipientConsumer.onBookingConfirmed(payload.getValue().replace(RECIPIENT, recipient));

        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
        mailSender.setHost(System.getenv().getOrDefault("MAIL_HOST", "smtp.gmail.com"));
        mailSender.setPort(Integer.parseInt(System.getenv().getOrDefault("MAIL_PORT", "587")));
        mailSender.setUsername(username);
        mailSender.setPassword(password);
        mailSender.setDefaultEncoding("UTF-8");
        mailSender.getJavaMailProperties().put("mail.smtp.auth", "true");
        mailSender.getJavaMailProperties().put("mail.smtp.starttls.enable", "true");
        mailSender.getJavaMailProperties().put("mail.smtp.starttls.required", "true");
        mailSender.getJavaMailProperties().put("mail.smtp.connectiontimeout", "10000");
        mailSender.getJavaMailProperties().put("mail.smtp.timeout", "10000");
        mailSender.getJavaMailProperties().put("mail.smtp.writetimeout", "10000");

        EmailService realEmailService = new SmtpEmailService(mailSender, from);
        NotificationEmailWorker worker = new NotificationEmailWorker(
                notificationService, realEmailService, new NotificationEmailTemplate(templateEngine()));
        worker.processPending();

        assertEquals(NotificationStatus.SENT, savedNotifications.getFirst().getStatus());
        assertNotNull(savedNotifications.getFirst().getSentAt());
        assertNull(savedNotifications.getFirst().getLastError());
    }

    @Test
    void sendsARealCancellationEmailForTheSameTestBookingWhenOptedIn() {
        assumeTrue("true".equalsIgnoreCase(System.getenv("RUN_REAL_SMTP_NOTIFICATION_TEST")),
                "Set RUN_REAL_SMTP_NOTIFICATION_TEST=true to send a real message");

        String recipient = requiredEnvironment("REAL_SMTP_TEST_RECIPIENT");
        publishBookingEvent("BookingCancelledEvent", "booking-cancelled", "BK-PHASE5-TEST",
                new BigDecimal("1.00"));
        ArgumentCaptor<String> payload = ArgumentCaptor.forClass(String.class);
        verify(kafkaTemplate).send(eq("booking-cancelled"), eq(BOOKING_ID), payload.capture());

        BookingEventConsumer realRecipientConsumer = new BookingEventConsumer(
                Validation.buildDefaultValidatorFactory().getValidator(), notificationService);
        realRecipientConsumer.onBookingCancelled(payload.getValue().replace(RECIPIENT, recipient));

        SmtpEmailService smtpEmailService = new SmtpEmailService(
                mailSenderFromEnvironment(), requiredEnvironment("MAIL_FROM"));
        NotificationEmailWorker worker = new NotificationEmailWorker(
                notificationService, smtpEmailService, new NotificationEmailTemplate(templateEngine()));
        worker.processPending();

        NotificationHistory cancellation = savedNotifications.getFirst();
        assertEquals(NotificationStatus.SENT, cancellation.getStatus());
        assertEquals(NotificationType.BOOKING_CANCELLED, cancellation.getNotificationType());
        assertEquals("BK-PHASE5-TEST", cancellation.getBookingCode());
        assertNotNull(cancellation.getSentAt());
        assertNull(cancellation.getLastError());
    }

    private void publishBookingEvent(String eventType, String topic, String bookingCode, BigDecimal totalAmount) {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        Instant departure = now.plusDays(2).toInstant(ZoneOffset.UTC);
        Object payload = eventType.equals("BookingConfirmedEvent")
                ? new BookingConfirmedEvent(BOOKING_ID, bookingCode, "user-phase5-test", "schedule-test",
                        totalAmount, List.of("seat-1", "seat-2"), now, RECIPIENT, RECIPIENT_NAME, "AB123", departure,
                        List.of("12A", "12B"), "TP Hồ Chí Minh — Sân bay Tân Sơn Nhất (SGN)")
                : new BookingCancelledEvent(BOOKING_ID, bookingCode, "user-phase5-test", "schedule-test",
                        totalAmount, List.of("seat-1", "seat-2"), now, RECIPIENT, RECIPIENT_NAME, "AB123", departure,
                        List.of("12A", "12B"), "TP Hồ Chí Minh — Sân bay Tân Sơn Nhất (SGN)");

        OutboxEvent outboxEvent = new OutboxEvent();
        outboxEvent.setId(UUID.randomUUID());
        outboxEvent.setAggregateId(BOOKING_ID);
        outboxEvent.setEventType(eventType);
        outboxEvent.setEventVersion(1);
        outboxEvent.setTopic(topic);
        outboxEvent.setMessageKey(BOOKING_ID);
        outboxEvent.setPayload(jsonMapper.valueToTree(payload));
        outboxEvent.setCreatedAt(now);
        outboxPublisher.publish(outboxEvent);
    }

    private NotificationHistory findNotification(String id) {
        return savedNotifications.stream().filter(notification -> notification.getId().equals(id))
                .findFirst().orElse(null);
    }

    private String requiredEnvironment(String key) {
        String value = System.getenv(key);
        assertNotNull(value, key + " must be set for a real SMTP test");
        assertFalse(value.isBlank(), key + " must not be blank for a real SMTP test");
        return value;
    }

    private JavaMailSenderImpl mailSenderFromEnvironment() {
        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
        mailSender.setHost(System.getenv().getOrDefault("MAIL_HOST", "smtp.gmail.com"));
        mailSender.setPort(Integer.parseInt(System.getenv().getOrDefault("MAIL_PORT", "587")));
        mailSender.setUsername(requiredEnvironment("MAIL_USERNAME"));
        mailSender.setPassword(requiredEnvironment("MAIL_PASSWORD"));
        mailSender.setDefaultEncoding("UTF-8");
        mailSender.getJavaMailProperties().put("mail.smtp.auth", "true");
        mailSender.getJavaMailProperties().put("mail.smtp.starttls.enable", "true");
        mailSender.getJavaMailProperties().put("mail.smtp.starttls.required", "true");
        mailSender.getJavaMailProperties().put("mail.smtp.connectiontimeout", "10000");
        mailSender.getJavaMailProperties().put("mail.smtp.timeout", "10000");
        mailSender.getJavaMailProperties().put("mail.smtp.writetimeout", "10000");
        return mailSender;
    }

    private TemplateEngine templateEngine() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode(TemplateMode.HTML);
        resolver.setCharacterEncoding("UTF-8");
        resolver.setCacheable(false);

        SpringTemplateEngine engine = new SpringTemplateEngine();
        engine.setTemplateResolver(resolver);
        return engine;
    }
}
