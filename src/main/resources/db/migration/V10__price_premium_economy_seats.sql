UPDATE flight_seats fs
JOIN flight_schedules schedule ON schedule.id = fs.flight_schedule_id
JOIN aircraft_seats aircraft_seat ON aircraft_seat.id = fs.aircraft_seat_id
SET fs.price = ROUND(schedule.base_price * 1.25, 2)
WHERE schedule.status = 'SCHEDULED'
  AND fs.status = 'AVAILABLE'
  AND fs.price = schedule.base_price
  AND aircraft_seat.seat_class = 'PREMIUM_ECONOMY';
