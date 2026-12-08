
package com.airline.airline_booking_system.outbox.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.Instant;
import java.util.List;

public record BookingConfirmedEvent(
                String bookingId,
                String bookingCode,
                String userId,
                String flightScheduleId,
                BigDecimal totalAmount,
                List<String> seatIds,
                LocalDateTime occurredAt,
                String recipientEmail,
                String recipientName,
                String flightNumber,
                Instant departureTime,
                List<String> seatNumbers,
                String destination) {
}
