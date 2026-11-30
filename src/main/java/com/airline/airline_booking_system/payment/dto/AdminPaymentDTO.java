package com.airline.airline_booking_system.payment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.airline.airline_booking_system.payment.entity.Payments;

public record AdminPaymentDTO(
        String id,
        String bookingId,
        String bookingCode,
        String transactionId,
        Payments.PaymentMethod paymentMethod,
        Payments.PaymentStatus status,
        BigDecimal amount,
        LocalDateTime createdAt,
        LocalDateTime paidAt) {

}
