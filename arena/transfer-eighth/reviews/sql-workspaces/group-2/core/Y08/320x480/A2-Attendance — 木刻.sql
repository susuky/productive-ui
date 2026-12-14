-- Roster, exact IDs
SELECT person_id, name, paid_twd
FROM confirmed_roster
WHERE workshop_id = 12
ORDER BY person_id;