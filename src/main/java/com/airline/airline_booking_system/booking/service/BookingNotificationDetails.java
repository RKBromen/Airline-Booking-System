package com.airline.airline_booking_system.booking.service;

import java.util.List;
import java.util.stream.Stream;

import com.airline.airline_booking_system.airport.entity.Airports;
import com.airline.airline_booking_system.flightschedule.entity.FlightSchedules;
import com.airline.airline_booking_system.flightschedule.entity.FlightSeats;

public final class BookingNotificationDetails {
    private BookingNotificationDetails() {
    }

    public static List<String> seatNumbers(List<FlightSeats> seats) {
        return seats.stream()
                .map(seat -> seat.getSeats().getSeatNumber())
                .sorted()
                .toList();
    }

    public static String destination(FlightSchedules schedule) {
        Airports airport = schedule.getFlights().getArrival_airport_id();
        String cityAndCountry = Stream.of(airport.getCity(), airport.getCountry())
                .filter(value -> value != null && !value.isBlank())
                .reduce((first, second) -> first + ", " + second)
                .orElse("");
        String airportName = airport.getName() + " (" + airport.getCode() + ")";
        return cityAndCountry.isBlank() ? airportName : cityAndCountry + " — " + airportName;
    }
}
