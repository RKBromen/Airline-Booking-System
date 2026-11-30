package com.airline.airline_booking_system.flightsearch.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.airline.airline_booking_system.flight.repository.FlightRepository;
import com.airline.airline_booking_system.flightschedule.dto.FlightScheduleDetail;
import jakarta.persistence.EntityNotFoundException;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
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
    void defaultSearchUsesCurrentVietnamTimeIncludingTimeOfDay() {
        service.searchFlights(null, null, null);
        verify(repository).searchFlight(null, null, null, LocalDateTime.of(2026, 11, 30, 12, 30));
    }

    @Test
    void clearedAndWhitespaceFiltersUseTheSameFutureOnlyDefault() {
        service.searchFlights(" ", "", null);
        verify(repository).searchFlight(null, null, null, LocalDateTime.of(2026, 11, 30, 12, 30));
    }

    @Test
    void explicitFiltersKeepTheExistingSearchBehavior() {
        service.searchFlights("SGN", null, null);
        verify(repository).searchFlight("SGN", null, null, null);
        service.searchFlights(null, "HAN", null);
        verify(repository).searchFlight(null, "HAN", null, null);
        LocalDate pastDate = LocalDate.of(2026, 11, 1);
        service.searchFlights(null, null, pastDate);
        verify(repository).searchFlight(null, null, pastDate, null);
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
