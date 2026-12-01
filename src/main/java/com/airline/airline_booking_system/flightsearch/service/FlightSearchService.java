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
        LocalDateTime now = LocalDateTime.now(clock);
        List<SearchFlight> flights = repository.searchFlight(departureCode, arrivalCode, date);
        flights.forEach(flight -> flight.setBookable(
                flight.getDeparture_time() != null && flight.getDeparture_time().isAfter(now)));
        return flights;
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
        boolean bookable = schedule.departure_time() != null
                && schedule.departure_time().isAfter(LocalDateTime.now(clock));
        return new FlightScheduleDetail(schedule.id(), schedule.flightNumber(), schedule.departure_city(),
                schedule.departure_airport(), schedule.arrival_city(), schedule.arrival_airport(),
                schedule.departure_time(), schedule.arrival_time(), schedule.duration(),
                schedule.aircraft_number(), bookable);
    }
}
