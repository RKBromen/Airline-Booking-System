package com.airline.airline_booking_system.booking.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.airline.airline_booking_system.booking.dto.BookingPassengerDTO;
import com.airline.airline_booking_system.booking.entity.BookingPassengers;

@Repository
public interface BookingPassengerRepository extends JpaRepository<BookingPassengers, String> {
    @Query(value = """
            select bp.id, bp.full_name,
                   coalesce(bp.seat_number_snapshot, ais.seat_number) as seat_number
            from booking_passengers bp
            left join flight_seats fs on bp.flight_seat_id = fs.id
            left join aircraft_seats ais on fs.aircraft_seat_id = ais.id
            where bp.booking_id = :bookingId;
            """, nativeQuery = true)
    List<BookingPassengerDTO> getPassenger(@Param("bookingId") String bookingId);

    @Modifying(flushAutomatically = true)
    @Query(value = """
            UPDATE booking_passengers bp
            JOIN flight_seats fs ON fs.id = bp.flight_seat_id
            JOIN aircraft_seats ais ON ais.id = fs.aircraft_seat_id
            SET bp.seat_number_snapshot = COALESCE(bp.seat_number_snapshot, ais.seat_number),
                bp.flight_seat_id = NULL
            WHERE bp.booking_id = :bookingId
              AND bp.flight_seat_id IS NOT NULL
            """, nativeQuery = true)
    int clearSeatAssignmentsByBookingId(@Param("bookingId") String bookingId);
}
