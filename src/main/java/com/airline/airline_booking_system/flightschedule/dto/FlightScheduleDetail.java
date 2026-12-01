package com.airline.airline_booking_system.flightschedule.dto;

import java.time.LocalDateTime;
import java.time.LocalTime;

import org.springframework.data.annotation.PersistenceCreator;

public record FlightScheduleDetail(String id, String flightNumber, String departure_city, String departure_airport,
        String arrival_city, String arrival_airport, LocalDateTime departure_time, LocalDateTime arrival_time,
        LocalTime duration, String aircraft_number, boolean bookable) {

    @PersistenceCreator
    public FlightScheduleDetail(String id, String flightNumber, String departure_city, String departure_airport,
            String arrival_city, String arrival_airport, LocalDateTime departure_time, LocalDateTime arrival_time,
            LocalTime duration, String aircraft_number) {
        this(id, flightNumber, departure_city, departure_airport, arrival_city, arrival_airport, departure_time,
                arrival_time, duration, aircraft_number, false);
    }
}
