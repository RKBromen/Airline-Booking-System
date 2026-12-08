UPDATE flight_seats fs
JOIN flight_schedules schedule ON schedule.id = fs.flight_schedule_id
JOIN aircraft_seats aircraft_seat ON aircraft_seat.id = fs.aircraft_seat_id
SET fs.price = ROUND(
    schedule.base_price * CASE aircraft_seat.seat_class
        WHEN 'BUSINESS' THEN 1.5
        WHEN 'FIRST' THEN 2
        ELSE 1
    END,
    2
)
WHERE schedule.status = 'SCHEDULED'
  AND fs.status = 'AVAILABLE'
  AND fs.price = schedule.base_price;
