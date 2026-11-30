package com.airline.airline_booking_system.payment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import com.airline.airline_booking_system.booking.entity.Bookings;
import com.airline.airline_booking_system.booking.repository.BookingPassengerRepository;
import com.airline.airline_booking_system.booking.repository.BookingRepository;
import com.airline.airline_booking_system.flightschedule.entity.FlightSchedules;
import com.airline.airline_booking_system.flightschedule.entity.FlightSeats;
import com.airline.airline_booking_system.flightschedule.repository.FlightSeatRepository;
import com.airline.airline_booking_system.outbox.service.OutboxEventService;
import com.airline.airline_booking_system.payment.entity.Payments;
import com.airline.airline_booking_system.payment.repository.PaymentRepository;
import com.airline.airline_booking_system.payment.service.VnPayIPNService;
import com.airline.airline_booking_system.payment.service.VnPaySignatureService;
import com.airline.airline_booking_system.user.entity.Users;

@ExtendWith(MockitoExtension.class)
class VnPayIPNServiceTest {
    @Mock
    private VnPaySignatureService signatureService;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private BookingPassengerRepository bookingPassengerRepository;
    @Mock
    private FlightSeatRepository flightSeatRepository;
    @Mock
    private OutboxEventService outboxEventService;

    @InjectMocks
    private VnPayIPNService service;

    private Payments payment;
    private Bookings booking;
    private FlightSeats heldSeat;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(service, "tmnCode", "merchant");

        booking = new Bookings();
        booking.setId("booking-1");
        booking.setBookingCode("BK-1");
        booking.setStatus(Bookings.BookingStatus.PENDING);
        booking.setTotal_amount(new BigDecimal("1500000"));
        booking.setUsers(new Users());
        booking.getUsers().setId("user-1");
        booking.setFlight_schedules(new FlightSchedules());
        booking.getFlight_schedules().setId("schedule-1");
        booking.setExpires_at(LocalDateTime.now().plusMinutes(10));

        payment = new Payments(
                "payment-1",
                booking,
                Payments.PaymentMethod.VNPAY,
                new BigDecimal("1500000"),
                Payments.PaymentStatus.PENDING,
                "transaction-1",
                LocalDateTime.now(),
                null,
                null);

        heldSeat = new FlightSeats();
        heldSeat.setId("seat-1");

        when(signatureService.verifySignature(org.mockito.ArgumentMatchers.anyMap())).thenReturn(true);
        when(paymentRepository.findByTransactionId("transaction-1")).thenReturn(Optional.of(payment));
        when(paymentRepository.findByTransactionIdForUpdate("transaction-1")).thenReturn(Optional.of(payment));
        when(bookingRepository.findByIdForUpdate("booking-1")).thenReturn(Optional.of(booking));
        when(flightSeatRepository.findHeldSeatsByBookingIdForUpdate("booking-1"))
                .thenReturn(List.of(heldSeat));
        when(flightSeatRepository.releaseHeldSeats("booking-1")).thenReturn(1);
    }

    @Test
    void customerCancellationReleasesSeatsAndCancelsBookingImmediately() {
        var result = service.validateIpn(Map.of(
                "vnp_SecureHash", "valid",
                "vnp_TmnCode", "merchant",
                "vnp_TxnRef", "transaction-1",
                "vnp_Amount", "150000000",
                "vnp_ResponseCode", "24",
                "vnp_TransactionStatus", "02"));

        assertEquals("00", result.rspCode());
        assertEquals(Payments.PaymentStatus.FAILED, payment.getStatus());
        assertEquals(Bookings.BookingStatus.CANCELLED, booking.getStatus());
        verify(flightSeatRepository).releaseHeldSeats("booking-1");
        verify(bookingPassengerRepository).clearSeatAssignmentsByBookingId("booking-1");
        verify(outboxEventService).saveEvent(
                org.mockito.ArgumentMatchers.eq("booking-1"),
                org.mockito.ArgumentMatchers.eq("BookingCancelledEvent"),
                org.mockito.ArgumentMatchers.eq("booking-cancelled"),
                org.mockito.ArgumentMatchers.any());
    }
}
