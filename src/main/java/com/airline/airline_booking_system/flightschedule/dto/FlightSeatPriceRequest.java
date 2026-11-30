package com.airline.airline_booking_system.flightschedule.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

public record FlightSeatPriceRequest(
        @NotNull @DecimalMin("0.00") @Digits(integer = 13, fraction = 2) BigDecimal price) {
}
