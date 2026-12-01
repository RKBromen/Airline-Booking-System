ALTER TABLE booking_passengers
    ADD COLUMN seat_number_snapshot VARCHAR(10) NULL;

UPDATE booking_passengers bp
JOIN flight_seats fs ON fs.id = bp.flight_seat_id
JOIN aircraft_seats ais ON ais.id = fs.aircraft_seat_id
JOIN bookings b ON b.id = bp.booking_id
SET bp.seat_number_snapshot = ais.seat_number,
    bp.flight_seat_id = NULL
WHERE b.status IN ('CANCELLED', 'EXPIRED');
