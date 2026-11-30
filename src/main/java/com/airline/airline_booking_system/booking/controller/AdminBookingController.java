package com.airline.airline_booking_system.booking.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.airline.airline_booking_system.booking.dto.BookingDTO;
import com.airline.airline_booking_system.booking.dto.BookingDetail;
import com.airline.airline_booking_system.booking.service.BookingService;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("api/v1/admin/bookings")
public class AdminBookingController {
    private final BookingService bookingService;

    public AdminBookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public Page<BookingDTO> getAll(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException("Invalid pagination parameters");
        }

        if (!List.of("createdAt", "departureTime", "totalAmount").contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field");
        }

        if (!List.of("ASC", "DESC").contains(direction.toUpperCase())) {
            throw new IllegalArgumentException("Invalid sort direction");
        }

        Pageable pageable = PageRequest.of(
                page,
                size);

        return bookingService.getAll(
                keyword,
                status,
                sortBy,
                direction,
                pageable);
    }

    @GetMapping("/{id}")
    public BookingDetail getDetail(@PathVariable("id") String bookingId) {
        return bookingService.getAdminDetail(bookingId);
    }
}
