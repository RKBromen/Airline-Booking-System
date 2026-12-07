package com.airline.airline_booking_system.booking.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.airline.airline_booking_system.booking.dto.BookingDTO;
import com.airline.airline_booking_system.booking.dto.BookingHistory;
import com.airline.airline_booking_system.booking.entity.Bookings;

import jakarta.persistence.LockModeType;

@Repository
public interface BookingRepository extends JpaRepository<Bookings, String> {
    boolean existsByBookingCode(String bookingCode);

    @Query(value = """
            SELECT
            b.id AS id,
            b.booking_code AS bookingCode,
            b.created_at AS createAt,
            b.status AS status,
            b.total_amount AS totalAmount,
            f.flight_number AS flightNumber,
            dep.code AS departureAirport,
            arr.code AS arrivalAirport,
            fsc.departure_time AS departureTime,
            fsc.arrival_time AS arrivalTime
                    from bookings b, flight_schedules fsc, flights f, airports dep, airports arr
                    where b.flight_schedule_id = fsc.id and fsc.flight_id = f.id
                    and dep.id = f.departure_airport_id and arr.id = f.arrival_airport_id
                    and b.user_id = :userId
            ORDER BY b.created_at DESC;
                                """, nativeQuery = true)
    List<BookingHistory> history(@Param("userId") String userId);

    @Query(value = """
            select * from bookings where booking_code = :code
            """, nativeQuery = true)
    Bookings findByBookingCode(@Param("code") String bookingCode);

    @Query(value = """
            SELECT
                b.id AS id,
                b.booking_code AS bookingCode,
                b.created_at AS createdAt,
                b.status AS status,

                (
                    SELECT bp.full_name
                    FROM booking_passengers bp
                    WHERE bp.booking_id = b.id
                    ORDER BY bp.created_at ASC, bp.id ASC
                    LIMIT 1
                ) AS primaryPassenger,

                (
                    SELECT COUNT(*)
                    FROM booking_passengers bp
                    WHERE bp.booking_id = b.id
                ) AS passengerCount,

                f.flight_number AS flightNumber,
                dep.code AS departureAirport,
                arr.code AS arrivalAirport,
                fsc.departure_time AS departureTime,
                b.total_amount AS totalAmount

            FROM bookings b
            JOIN flight_schedules fsc ON b.flight_schedule_id = fsc.id
            JOIN flights f ON fsc.flight_id = f.id
            JOIN airports dep ON f.departure_airport_id = dep.id
            JOIN airports arr ON f.arrival_airport_id = arr.id

            WHERE (:keyword IS NULL OR :keyword = ''
                OR b.booking_code LIKE CONCAT('%', :keyword, '%'))

            AND (:status IS NULL OR :status = ''
                OR b.status = :status)

            ORDER BY
                CASE WHEN :sortBy = 'createdAt' AND :direction = 'ASC'
                    THEN b.created_at END ASC,
                CASE WHEN :sortBy = 'createdAt' AND :direction = 'DESC'
                    THEN b.created_at END DESC,
                CASE WHEN :sortBy = 'departureTime' AND :direction = 'ASC'
                    THEN fsc.departure_time END ASC,
                CASE WHEN :sortBy = 'departureTime' AND :direction = 'DESC'
                    THEN fsc.departure_time END DESC,
                CASE WHEN :sortBy = 'totalAmount' AND :direction = 'ASC'
                    THEN b.total_amount END ASC,
                CASE WHEN :sortBy = 'totalAmount' AND :direction = 'DESC'
                    THEN b.total_amount END DESC,
                b.created_at DESC
            """, countQuery = """
            SELECT COUNT(*)
            FROM bookings b
            WHERE (:keyword IS NULL OR :keyword = ''
                OR b.booking_code LIKE CONCAT('%', :keyword, '%'))
            AND (:status IS NULL OR :status = ''
                OR b.status = :status)
            """, nativeQuery = true)
    Page<BookingDTO> getAll(
            @Param("keyword") String keyword,
            @Param("status") String status,
            @Param("sortBy") String sortBy,
            @Param("direction") String direction,
            Pageable pageable);

    @Query("""
                  SELECT b.id
            FROM Bookings b
            WHERE b.status = :status
              AND b.expires_at IS NOT NULL
              AND b.expires_at <= :now
              AND NOT EXISTS (
                  SELECT p.id
                  FROM Payments p
                  WHERE p.bookings.id = b.id
                    AND p.status = com.airline.airline_booking_system.payment.entity.Payments.PaymentStatus.SUCCESS
              )
            ORDER BY b.expires_at ASC
              """)
    List<String> findExpiredBookingIds(
            @Param("status") Bookings.BookingStatus status,
            @Param("now") LocalDateTime now, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Bookings b WHERE b.id = :id")
    Optional<Bookings> findByIdForUpdate(@Param("id") String id);

    Optional<Bookings> findByIdAndUsers_Id(String id, String userId);
}
