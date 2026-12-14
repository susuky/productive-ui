SELECT person_id, name, email, status, paid_twd, note
FROM people JOIN bookings USING(person_id)
WHERE workshop_id = 12
ORDER BY booking_id;