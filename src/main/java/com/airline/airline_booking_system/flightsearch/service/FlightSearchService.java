package com.airline.airline_booking_system.flightsearch.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Clock;
import java.time.ZoneId;
import java.util.List;

import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

import com.airline.airline_booking_system.flight.repository.FlightRepository;
import com.airline.airline_booking_system.flightschedule.dto.FlightScheduleDetail;
import com.airline.airline_booking_system.flightschedule.dto.FlightSeatListResponse;
import com.airline.airline_booking_system.flightschedule.dto.FlightSeatResponse;
import com.airline.airline_booking_system.flightschedule.dto.SearchFlight;

@Service
public class FlightSearchService {
    private final FlightRepository repository;
    private final Clock clock;

    @Autowired
    public FlightSearchService(FlightRepository repository,
            @Value("${app.flight-search.time-zone:Asia/Ho_Chi_Minh}") String timeZone) {
        this(repository, Clock.system(ZoneId.of(timeZone)));
    }

    FlightSearchService(FlightRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    public List<SearchFlight> searchFlights(String departure, String arrival, LocalDate date) {
        String departureCode = normalizeFilter(departure);
        String arrivalCode = normalizeFilter(arrival);
        boolean unfiltered = departureCode == null && arrivalCode == null && date == null;
        return repository.searchFlight(departureCode, arrivalCode, date,
                unfiltered ? LocalDateTime.now(clock) : null);
    }

    private String normalizeFilter(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public FlightSeatListResponse seatChart(String scheduleId) {
        FlightScheduleDetail schedule = findScheduleById(scheduleId);
        List<FlightSeatResponse> seats = repository.seatingChart(scheduleId);
        return new FlightSeatListResponse(schedule.id(), seats);
    }

    public FlightScheduleDetail findScheduleById(String scheduleId) {
        FlightScheduleDetail schedule = repository.getScheduleById(scheduleId);
        if (schedule == null || schedule.id() == null) {
            throw new EntityNotFoundException("Flight schedule not found with id: " + scheduleId);
        }
        return schedule;
    }
}
