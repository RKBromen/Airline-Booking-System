package com.airline.airline_booking_system.payment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

import com.airline.airline_booking_system.booking.entity.Bookings;
import com.airline.airline_booking_system.payment.controller.VnpayCallbackController;
import com.airline.airline_booking_system.payment.dto.VnPayIPNResponse;
import com.airline.airline_booking_system.payment.entity.Payments;
import com.airline.airline_booking_system.payment.repository.PaymentRepository;
import com.airline.airline_booking_system.payment.service.VnPayIPNService;
import com.airline.airline_booking_system.payment.service.VnPaySignatureService;

@ExtendWith(MockitoExtension.class)
class VnpayCallbackControllerTest {
    @Mock
    private VnPaySignatureService signatureService;

    @Mock
    private VnPayIPNService vnPayIPNService;

    @Mock
    private PaymentRepository paymentRepository;

    private VnpayCallbackController controller;
    private final Map<String, String> params = Map.of(
            "vnp_TxnRef", "transaction-001",
            "vnp_ResponseCode", "00",
            "vnp_TransactionStatus", "00");

    @BeforeEach
    void setUp() {
        controller = new VnpayCallbackController(signatureService, vnPayIPNService, paymentRepository);
        ReflectionTestUtils.setField(controller, "frontendUrl", "http://localhost:3000");
    }

    private void givenValidSignatureAndPayment() {
        when(signatureService.verifySignature(params)).thenReturn(true);
        Bookings booking = new Bookings();
        booking.setId("booking-001");
        Payments payment = new Payments();
        payment.setBookings(booking);
        when(paymentRepository.findByTransactionId("transaction-001")).thenReturn(Optional.of(payment));
    }

    @Test
    void handleReturnConfirmsPaymentBeforeRedirectingToSuccess() {
        givenValidSignatureAndPayment();
        when(vnPayIPNService.validateIpn(params)).thenReturn(new VnPayIPNResponse("00", "Confirm Success"));

        var response = controller.handleReturn(params);

        assertEquals(HttpStatus.FOUND, response.getStatusCode());
        assertEquals(
                "http://localhost:3000/payment/result?bookingId=booking-001&result=success",
                response.getHeaders().getLocation().toString());
        verify(vnPayIPNService).validateIpn(params);
    }

    @Test
    void handleReturnRejectsPaymentThatFailsConfirmationValidation() {
        givenValidSignatureAndPayment();
        when(vnPayIPNService.validateIpn(params)).thenReturn(new VnPayIPNResponse("04", "Invalid amount"));

        var response = controller.handleReturn(params);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(vnPayIPNService).validateIpn(params);
    }

    @Test
    void handleReturnDoesNotConfirmInvalidSignature() {
        when(signatureService.verifySignature(params)).thenReturn(false);

        var response = controller.handleReturn(params);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        verify(vnPayIPNService, never()).validateIpn(params);
    }
}
