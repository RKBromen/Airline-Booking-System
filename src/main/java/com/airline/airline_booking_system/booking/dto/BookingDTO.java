package com.airline.airline_booking_system.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record BookingDTO(
        String id,
        String bookingCode,
        LocalDateTime createdAt,
        String status,
        String primaryPassenger,
        long passengerCount,
        String flightNumber,
        String departureAirport,
        String arrivalAirport,
        LocalDateTime departureTime,
        BigDecimal totalAmount) {
}