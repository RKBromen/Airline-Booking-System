package com.airline.airline_booking_system.booking.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.*;
import org.springframework.beans.factory.annotation.Value;

import com.airline.airline_booking_system.booking.dto.BookedPassengerResponse;
import com.airline.airline_booking_system.booking.dto.BookingCancelResponse;
import com.airline.airline_booking_system.booking.dto.BookingCreateRequest;
import com.airline.airline_booking_system.booking.dto.BookingDTO;
import com.airline.airline_booking_system.booking.dto.BookingDetail;
import com.airline.airline_booking_system.booking.dto.BookingDetailByCode;
import com.airline.airline_booking_system.booking.dto.BookingHistory;
import com.airline.airline_booking_system.booking.dto.BookingPassengerDTO;
import com.airline.airline_booking_system.booking.dto.BookingResponse;
import com.airline.airline_booking_system.booking.dto.PassengerCreateRequest;
import com.airline.airline_booking_system.booking.entity.BookingPassengers;
import com.airline.airline_booking_system.booking.entity.Bookings;
import com.airline.airline_booking_system.booking.repository.BookingPassengerRepository;
import com.airline.airline_booking_system.booking.repository.BookingRepository;
import com.airline.airline_booking_system.flight.dto.FlightDTO;
import com.airline.airline_booking_system.flight.repository.FlightRepository;
import com.airline.airline_booking_system.flightschedule.entity.FlightSchedules;
import com.airline.airline_booking_system.flightschedule.entity.FlightSeats;
import com.airline.airline_booking_system.flightschedule.enums.FlightScheduleStatus;
import com.airline.airline_booking_system.flightschedule.enums.FlightSeatStatus;
import com.airline.airline_booking_system.flightschedule.repository.FlightScheduleRepository;
import com.airline.airline_booking_system.flightschedule.repository.FlightSeatRepository;
import com.airline.airline_booking_system.outbox.event.BookingCancelledEvent;
import com.airline.airline_booking_system.outbox.service.OutboxEventService;
import com.airline.airline_booking_system.user.entity.Users;
import com.airline.airline_booking_system.user.service.CurrentUserService;

@Service
@Transactional
public class BookingService {
        private final BookingRepository bookingRepository;
        private final BookingPassengerRepository bookingPassengerRepository;
        private final FlightScheduleRepository flightScheduleRepository;
        private final FlightSeatRepository flightSeatRepository;
        private final FlightRepository flightRepository;
        private final CurrentUserService currentUserService;
        private final OutboxEventService outboxEventService;
        private final ZoneId flightTimeZone;

        public BookingService(BookingRepository bookingRepository,
                        BookingPassengerRepository bookingPassengerRepository,
                        FlightScheduleRepository flightScheduleRepository, FlightSeatRepository flightSeatRepository,
                        FlightRepository flightRepository,
                        CurrentUserService currentUserService, OutboxEventService outboxEventService,
                        @Value("${app.flight-search.time-zone:Asia/Ho_Chi_Minh}") String flightTimeZone) {
                this.bookingRepository = bookingRepository;
                this.bookingPassengerRepository = bookingPassengerRepository;
                this.flightScheduleRepository = flightScheduleRepository;
                this.flightSeatRepository = flightSeatRepository;
                this.flightRepository = flightRepository;
                this.currentUserService = currentUserService;
                this.outboxEventService = outboxEventService;
                this.flightTimeZone = ZoneId.of(flightTimeZone);
        }

        public FlightSchedules getFlightSchedules(String scheduleId) {
                return flightScheduleRepository.findById(scheduleId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Cannot find flight schedule " + scheduleId));
        }

        private String generateBookingCode() {
                return "BK" + UUID.randomUUID()
                                .toString()
                                .replace("-", "")
                                .substring(0, 12)
                                .toUpperCase();
        }

        private void validateFlightSchedule(FlightSchedules schedule) {
                if (schedule.getStatus() != FlightScheduleStatus.SCHEDULED) {
                        throw new IllegalArgumentException(
                                        "Lịch bay hiện không mở bán vé");
                }
                if (!schedule.getDeparture_time().isAfter(LocalDateTime.now(flightTimeZone))) {
                        throw new IllegalArgumentException("Không thể đặt vé cho lịch bay đã khởi hành");
                }
        }

        private void validatePassengerRequests(BookingCreateRequest request) {
                if (request.passengers() == null || request.passengers().isEmpty()) {
                        throw new IllegalArgumentException(
                                        "Danh sách hành khách không được để trống");
                }

                Set<String> seatIds = new HashSet<>();

                for (var passenger : request.passengers()) {
                        if (passenger.flightSeatId() == null
                                        || passenger.flightSeatId().isBlank()) {
                                throw new IllegalArgumentException(
                                                "Mỗi hành khách phải chọn một ghế");
                        }

                        if (!seatIds.add(passenger.flightSeatId())) {
                                throw new IllegalArgumentException(
                                                "Không được chọn trùng ghế: " + passenger.flightSeatId());
                        }
                }
        }

        public BookingResponse createBooking(
                        BookingCreateRequest request) {

                // 1. Validate request và user
                validatePassengerRequests(request);
                Users user = currentUserService.getCurrentUser();

                // 2. Kiểm tra lịch bay
                FlightSchedules schedule = getFlightSchedules(request.flightScheduleId());

                validateFlightSchedule(schedule);

                LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
                LocalDateTime expiresAt = now.plusMinutes(10);

                // 3. Tìm các ghế, xác minh thuộc cùng lịch bay
                // LinkedHashMap giữ thứ tự ghế theo request
                Map<String, FlightSeats> selectedSeats = new LinkedHashMap<>();
                BigDecimal totalAmount = BigDecimal.ZERO;

                for (PassengerCreateRequest passenger : request.passengers()) {
                        FlightSeats seat = flightSeatRepository
                                        .findById(passenger.flightSeatId())
                                        .orElseThrow(() -> new IllegalArgumentException(
                                                        "Không tìm thấy ghế: " + passenger.flightSeatId()));

                        if (seat.getFlight_schedules() == null
                                        || !schedule.getId().equals(
                                                        seat.getFlight_schedules().getId())) {
                                throw new IllegalArgumentException(
                                                "Ghế không thuộc lịch bay đã chọn: " + seat.getId());
                        }

                        selectedSeats.put(seat.getId(), seat);
                        totalAmount = totalAmount.add(seat.getPrice());
                }

                // 4. Tạo booking và lưu trước để có khóa ngoại
                Bookings booking = new Bookings();
                booking.setId(UUID.randomUUID().toString());
                booking.setBookingCode(generateBookingCode());
                booking.setUsers(user);
                booking.setFlight_schedules(schedule);
                booking.setStatus(Bookings.BookingStatus.PENDING);
                booking.setTotal_amount(totalAmount);
                booking.setExpires_at(expiresAt);
                booking.setCreated_at(now);
                booking.setUpdated_at(now);

                bookingRepository.saveAndFlush(booking);

                // 5. Giữ từng ghế bằng câu UPDATE có điều kiện
                for (FlightSeats seat : selectedSeats.values()) {
                        int updated = flightSeatRepository.holdSeat(
                                        booking.getId(),
                                        expiresAt,
                                        seat.getId(),
                                        schedule.getId(),
                                        now);

                        if (updated != 1) {
                                throw new IllegalArgumentException(
                                                "Ghế không còn khả dụng: " + seat.getId());
                        }

                        // Đồng bộ Entity trong bộ nhớ với dữ liệu vừa cập nhật
                        seat.setStatus(FlightSeatStatus.HELD);
                        seat.setBookings(booking);
                        seat.setHeld_until(expiresAt);
                }

                // 6. Tạo thông tin hành khách
                List<BookingPassengers> passengers = new ArrayList<>();
                List<BookedPassengerResponse> passengerResponses = new ArrayList<>();

                for (PassengerCreateRequest passenger : request.passengers()) {
                        FlightSeats seat = selectedSeats.get(passenger.flightSeatId());

                        if (passenger.fullName() == null
                                        || passenger.fullName().isBlank()
                                        || passenger.dateOfBirth() == null
                                        || passenger.gender() == null
                                        || passenger.documentNumber() == null
                                        || passenger.documentNumber().isBlank()) {
                                throw new IllegalArgumentException(
                                                "Thông tin hành khách không được để trống");
                        }

                        if (!passenger.documentNumber().matches("[0-9]{12}")) {
                                throw new IllegalArgumentException("CCCD của hàng khách phải đủ 12 chữ số");
                        }

                        LocalDate dateOfBirth;
                        BookingPassengers.Gender gender;

                        try {
                                dateOfBirth = LocalDate.parse(passenger.dateOfBirth());
                                gender = BookingPassengers.Gender.valueOf(
                                                passenger.gender().toUpperCase());
                                if (dateOfBirth.isAfter(LocalDate.now())) {
                                        throw new IllegalArgumentException("Ngày sinh không được vượt qua hôm nay");
                                }
                        } catch (IllegalArgumentException ex) {
                                throw new IllegalArgumentException(
                                                "Ngày sinh hoặc giới tính không hợp lệ", ex);
                        }

                        BookingPassengers bookingPassenger = new BookingPassengers(
                                        UUID.randomUUID().toString(),
                                        booking,
                                        seat,
                                        passenger.fullName(),
                                        dateOfBirth,
                                        gender,
                                        passenger.documentNumber(),
                                        now);
                        bookingPassenger.setSeatNumberSnapshot(seat.getSeats().getSeatNumber());

                        passengers.add(bookingPassenger);

                        passengerResponses.add(new BookedPassengerResponse(
                                        bookingPassenger.getId(),
                                        bookingPassenger.getFull_name(),
                                        seat.getSeats().getSeatNumber()));
                }

                // 7. Lưu hành khách và cập nhật các quan hệ
                bookingPassengerRepository.saveAll(passengers);
                flightSeatRepository.saveAll(selectedSeats.values());

                booking.setSeats(new ArrayList<>(selectedSeats.values()));
                booking.setPassengers(passengers);

                bookingRepository.save(booking);

                // 8. Trả response
                return new BookingResponse(
                                booking.getId(),
                                booking.getBookingCode(),
                                schedule.getId(),
                                booking.getStatus().name(),
                                booking.getTotal_amount(),
                                booking.getExpires_at(),
                                passengerResponses);
        }

        public List<BookingHistory> showHistory() {
                String userId = currentUserService.getCurrentUserId();
                List<BookingHistory> res = bookingRepository.history(userId);
                return res;
        }

        public BookingDetail getDetail(String bookingId) {
                Bookings booking = getOwnedBooking(bookingId);
                FlightDTO flight = flightRepository.getFlight(bookingId);
                List<BookingPassengerDTO> passengers = bookingPassengerRepository.getPassenger(bookingId);
                BookingDetail detail = new BookingDetail(booking.getId(), booking.getBookingCode(),
                                booking.getStatus().toString(), flight,
                                passengers, booking.getTotal_amount(), booking.getExpires_at());
                return detail;
        }

        public BookingDetailByCode getDetailByCode(String bookingCode) {
                Bookings booking = bookingRepository.findByBookingCode(bookingCode);
                FlightDTO flight = flightRepository.getFlight(booking.getId());
                List<BookingPassengerDTO> passengers = bookingPassengerRepository.getPassenger(booking.getId());
                return new BookingDetailByCode(bookingCode, booking.getStatus().toString(), flight, passengers,
                                booking.getTotal_amount(),
                                booking.getExpires_at());
        }

        public Page<BookingDTO> getAll(
                        String keyword,
                        String status,
                        String sortBy,
                        String direction,
                        Pageable pageable) {
                return bookingRepository.getAll(
                                keyword,
                                status,
                                sortBy,
                                direction,
                                pageable);
        }

        public BookingCancelResponse cancelBooking(String bookingId) {

                // 1. Lấy ID người dùng hiện tại
                String userId = currentUserService.getCurrentUserId();

                // 2. Khóa booking để tránh xử lý đồng thời
                Bookings booking = bookingRepository.findByIdForUpdate(bookingId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Không tìm thấy booking"));

                // 3. Kiểm tra quyền sở hữu
                if (booking.getUsers() == null
                                || !booking.getUsers().getId().equals(userId)) {
                        throw new IllegalArgumentException(
                                        "Bạn không có quyền hủy booking này");
                }

                // 4. Chỉ cho phép hủy booking PENDING
                if (booking.getStatus() != Bookings.BookingStatus.PENDING) {
                        throw new IllegalArgumentException(
                                        "Chỉ booking PENDING mới được hủy qua API này");
                }

                // 5. Khóa các ghế HELD thuộc booking
                List<FlightSeats> seats = flightSeatRepository.findHeldSeatsByBookingIdForUpdate(
                                booking.getId());

                // Lưu lại ID ghế trước khi giải phóng
                List<String> seatIds = seats.stream()
                                .map(FlightSeats::getId)
                                .toList();
                List<String> seatNumbers = BookingNotificationDetails.seatNumbers(seats);

                // 6. Giải phóng ghế
                int releasedCount = flightSeatRepository.releaseHeldSeats(booking.getId());

                if (releasedCount != seatIds.size()) {
                        throw new IllegalStateException(
                                        "Số lượng ghế được giải phóng không khớp");
                }

                int clearedAssignments = bookingPassengerRepository.clearSeatAssignmentsByBookingId(
                                booking.getId());
                if (clearedAssignments != seatIds.size()) {
                        throw new IllegalStateException(
                                        "Số lượng liên kết ghế hành khách được gỡ không khớp");
                }

                // 7. Cập nhật trạng thái booking
                LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);

                booking.setStatus(Bookings.BookingStatus.CANCELLED);
                booking.setUpdated_at(now);

                bookingRepository.save(booking);

                // 8. Tạo BookingCancelledEvent
                BookingCancelledEvent event = new BookingCancelledEvent(
                                booking.getId(),
                                booking.getBookingCode(),
                                booking.getUsers().getId(),
                                booking.getFlight_schedules().getId(),
                                booking.getTotal_amount(),
                                seatIds,
                                now,
                                booking.getUsers().getEmail(),
                                booking.getUsers().getFullName(),
                                booking.getFlight_schedules().getFlights().getFlight_number(),
                                booking.getFlight_schedules().getDeparture_time().toInstant(ZoneOffset.UTC),
                                seatNumbers,
                                BookingNotificationDetails.destination(booking.getFlight_schedules()));

                // 9. Lưu Outbox Event trong cùng transaction
                outboxEventService.saveEvent(
                                booking.getId(),
                                "BookingCancelledEvent",
                                "booking-cancelled",
                                event);

                // 10. Trả response
                return new BookingCancelResponse(
                                booking.getId(),
                                booking.getStatus().name());
        }

        public Bookings validateBooking(String bookingId) {
                Users user = currentUserService.getCurrentUser();

                Bookings booking = bookingRepository.findById(bookingId)
                                .orElseThrow(() -> new RuntimeException("Booking not found"));

                if (!booking.getUsers().getId().equals(user.getId())) {
                        throw new AccessDeniedException(
                                        "You are not allowed to pay for this booking");
                }

                if (booking.getStatus() != Bookings.BookingStatus.PENDING) {
                        throw new IllegalStateException(
                                        "Booking is not pending");
                }

                LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);

                if (booking.getExpires_at() == null ||
                                !booking.getExpires_at().isAfter(now)) {
                        throw new IllegalStateException(
                                        "Booking payment has expired");
                }

                return booking;
        }

        private Bookings getOwnedBooking(String bookingId) {
                Users user = currentUserService.getCurrentUser();

                Bookings booking = bookingRepository.findById(bookingId)
                                .orElseThrow(() -> new RuntimeException("Booking not found"));

                if (!booking.getUsers().getId().equals(user.getId())) {
                        throw new AccessDeniedException(
                                        "You are not allowed to access this booking");
                }

                return booking;
        }

        public BookingDetail getAdminDetail(String bookingId) {
                Bookings booking = bookingRepository.findById(bookingId)
                                .orElseThrow(() -> new RuntimeException("Booking not found"));

                FlightDTO flight = flightRepository.getFlight(bookingId);

                List<BookingPassengerDTO> passengers = bookingPassengerRepository.getPassenger(bookingId);

                return new BookingDetail(
                                booking.getId(),
                                booking.getBookingCode(),
                                booking.getStatus().toString(),
                                flight,
                                passengers,
                                booking.getTotal_amount(),
                                booking.getExpires_at());
        }
}
