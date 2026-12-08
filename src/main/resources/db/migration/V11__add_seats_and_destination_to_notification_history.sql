ALTER TABLE notification_history
    ADD COLUMN seat_numbers JSON NULL,
    ADD COLUMN destination VARCHAR(255) NULL;
