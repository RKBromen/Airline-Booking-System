package com.airline.airline_booking_system.booking.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import com.airline.airline_booking_system.booking.dto.BookingCreateRequest;
import com.airline.airline_booking_system.booking.dto.PassengerCreateRequest;
import com.airline.airline_booking_system.booking.repository.BookingPassengerRepository;
import com.airline.airline_booking_system.booking.repository.BookingRepository;
import com.airline.airline_booking_system.flight.repository.FlightRepository;
import com.airline.airline_booking_system.flightschedule.entity.FlightSchedules;
import com.airline.airline_booking_system.flightschedule.enums.FlightScheduleStatus;
import com.airline.airline_booking_system.flightschedule.repository.FlightScheduleRepository;
import com.airline.airline_booking_system.flightschedule.repository.FlightSeatRepository;
import com.airline.airline_booking_system.outbox.service.OutboxEventService;
import com.airline.airline_booking_system.user.service.CurrentUserService;
import org.junit.jupiter.api.Test;

class BookingServiceTest {
    @Test
    void doesNotCreateBookingForDepartedScheduledFlight() {
        var bookingRepository = mock(BookingRepository.class);
        var bookingPassengerRepository = mock(BookingPassengerRepository.class);
        var flightScheduleRepository = mock(FlightScheduleRepository.class);
        var flightSeatRepository = mock(FlightSeatRepository.class);
        var flightRepository = mock(FlightRepository.class);
        var currentUserService = mock(CurrentUserService.class);
        var outboxEventService = mock(OutboxEventService.class);
        var schedule = mock(FlightSchedules.class);
        String scheduleId = "schedule-id";
        when(flightScheduleRepository.findById(scheduleId)).thenReturn(Optional.of(schedule));
        when(schedule.getStatus()).thenReturn(FlightScheduleStatus.SCHEDULED);
        when(schedule.getDeparture_time()).thenReturn(
                LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")).minusMinutes(1));

        var service = new BookingService(bookingRepository, bookingPassengerRepository, flightScheduleRepository,
                flightSeatRepository, flightRepository, currentUserService, outboxEventService, "Asia/Ho_Chi_Minh");
        var request = new BookingCreateRequest(scheduleId,
                List.of(new PassengerCreateRequest("Test Passenger", "2000-01-01", "OTHER", "DOC", "seat-id")));

        assertThrows(IllegalArgumentException.class, () -> service.createBooking(request));
        verifyNoInteractions(bookingRepository, bookingPassengerRepository, flightSeatRepository, outboxEventService);
    }
}
