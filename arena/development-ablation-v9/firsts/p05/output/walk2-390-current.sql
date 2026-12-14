SELECT w.title, p.name, p.email, b.status, b.paid_twd, b.note
FROM bookings b JOIN people p USING(person_id) JOIN workshops w USING(workshop_id)
WHERE b.workshop_id = 12
ORDER BY b.booking_id;