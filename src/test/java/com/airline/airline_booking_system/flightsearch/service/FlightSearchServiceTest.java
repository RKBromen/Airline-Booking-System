package com.airline.airline_booking_system.flightsearch.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.airline.airline_booking_system.flight.repository.FlightRepository;
import com.airline.airline_booking_system.flightschedule.dto.FlightScheduleDetail;
import com.airline.airline_booking_system.flightschedule.dto.SearchFlight;
import jakarta.persistence.EntityNotFoundException;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class FlightSearchServiceTest {
    private FlightRepository repository;
    private FlightSearchService service;

    @BeforeEach
    void setUp() {
        repository = mock(FlightRepository.class);
        service = new FlightSearchService(repository,
                Clock.fixed(Instant.parse("2026-11-30T05:30:00Z"), ZoneId.of("Asia/Ho_Chi_Minh")));
    }

    @Test
    void defaultSearchIncludesScheduledFlightsAndMarksPastFlightsViewOnly() {
        var past = searchFlight("2026-11-30T10:00:00");
        var future = searchFlight("2026-12-01T10:00:00");
        when(repository.searchFlight(null, null, null)).thenReturn(List.of(past, future));

        var results = service.searchFlights(null, null, null);

        assertEquals(2, results.size());
        assertFalse(results.get(0).isBookable());
        assertTrue(results.get(1).isBookable());
        verify(repository).searchFlight(null, null, null);
    }

    @Test
    void flightDetailsIndicateWhetherScheduleCanBeBooked() {
        when(repository.getScheduleById("past")).thenReturn(scheduleDetail("2026-11-30T10:00:00"));
        when(repository.getScheduleById("future")).thenReturn(scheduleDetail("2026-12-01T10:00:00"));

        assertFalse(service.findScheduleById("past").bookable());
        assertTrue(service.findScheduleById("future").bookable());
    }

    @Test
    void whitespaceFiltersAreNormalizedBeforeSearch() {
        service.searchFlights(" ", "", null);
        verify(repository).searchFlight(null, null, null);
    }

    private SearchFlight searchFlight(String departureTime) {
        var flight = new SearchFlight("id", "VN123", "SGN", "HAN",
                LocalDateTime.parse(departureTime), LocalDateTime.parse(departureTime).plusHours(2),
                java.math.BigDecimal.valueOf(100), 5L);
        return flight;
    }

    private FlightScheduleDetail scheduleDetail(String departureTime) {
        return new FlightScheduleDetail("id", "VN123", "HCMC", "SGN", "Hanoi", "HAN",
                LocalDateTime.parse(departureTime), LocalDateTime.parse(departureTime).plusHours(2),
                java.time.LocalTime.of(2, 0), "VN-A321");
    }

    @Test
    void defaultSearchUsesVietnamTimeForBookability() {
        service.searchFlights(null, null, null);
        verify(repository).searchFlight(null, null, null);
    }

    @Test
    void explicitFiltersAlsoReturnMatchingSchedulesThatHaveAlreadyDeparted() {
        service.searchFlights("SGN", null, null);
        verify(repository).searchFlight("SGN", null, null);
        service.searchFlights(null, "HAN", null);
        verify(repository).searchFlight(null, "HAN", null);
        LocalDate pastDate = LocalDate.of(2026, 11, 1);
        service.searchFlights(null, null, pastDate);
        verify(repository).searchFlight(null, null, pastDate);
    }

    @Test
    void missingScheduleIsNotFoundForDetailsAndSeats() {
        when(repository.getScheduleById("missing")).thenReturn(null);

        assertThrows(EntityNotFoundException.class, () -> service.findScheduleById("missing"));
        assertThrows(EntityNotFoundException.class, () -> service.seatChart("missing"));
        verify(repository, never()).seatingChart("missing");
    }

    @Test
    void emptyProjectionIsNotTreatedAsAValidSchedule() {
        when(repository.getScheduleById("missing"))
                .thenReturn(new FlightScheduleDetail(null, null, null, null, null, null, null, null, null, null));

        assertThrows(EntityNotFoundException.class, () -> service.findScheduleById("missing"));
        assertThrows(EntityNotFoundException.class, () -> service.seatChart("missing"));
        verify(repository, never()).seatingChart("missing");
    }
}
