-- Lantern Studio | fictional workshop bookings as of 2026-12-14
-- All amounts are in whole New Taiwan dollars. Each booking is for one seat.
BEGIN;
CREATE TABLE people (
    person_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
);
CREATE TABLE workshops (
    workshop_id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    starts_on TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    fee_twd INTEGER NOT NULL
);
CREATE TABLE bookings (
    booking_id INTEGER PRIMARY KEY,
    person_id INTEGER NOT NULL REFERENCES people(person_id),
    workshop_id INTEGER NOT NULL REFERENCES workshops(workshop_id),
    booked_on TEXT NOT NULL,
    status TEXT NOT NULL,
    paid_twd INTEGER NOT NULL,
    note TEXT
);

INSERT INTO people VALUES
  (1, '林若晴', 'ruo@lantern.example'),
  (2, 'Alex Lin', 'alex.n@lantern.example'),
  (3, 'Inés Vidal', 'ines@lantern.example'),
  (4, 'Mina Shah', 'mina@lantern.example'),
  (5, 'Alex Lin', 'alex.r@lantern.example'),
  (6, '吳予安', 'yuan@lantern.example'),
  (7, 'Noé Martin', 'noe@lantern.example'),
  (8, 'Eli O''Neil', 'eli@lantern.example');

INSERT INTO workshops VALUES
  (11, '木刻版畫',    '2026-12-16', 3,  900),
  (12, 'Wheel clay', '2026-12-17', 3, 1250),
  (13, 'Book arts',  '2026-12-18', 4,  650),
  (14, 'Indigo dye', '2026-12-19', 4,  800),
  (15, '紙燈籠',       '2026-12-20', 6,  400);

INSERT INTO bookings VALUES
  (101, 2, 11, '2026-11-20', 'confirmed',   900, 'Left-handed, aisle seat'),
  (102, 5, 11, '2026-11-21', 'confirmed',   900, NULL),
  (103, 1, 11, '2026-11-22', 'confirmed',   900, '自備圍裙'),
  (104, 7, 11, '2026-11-23', 'cancelled',     0, 'Moved to book arts'),
  (105, 4, 11, '2026-11-29', 'waitlisted',    0, NULL),
  (106, 3, 12, '2026-12-01', 'confirmed',  1250, 'Café glaze'),
  (107, 4, 12, '2026-12-01', 'confirmed',  1250, NULL),
  (108, 8, 12, '2026-12-02', 'confirmed',  1250, 'Beginner''s wheel'),
  (109, 6, 12, '2026-12-03', 'waitlisted',    0, '午間可聯絡'),
  (110, 7, 13, '2026-12-04', 'confirmed',   650, NULL),
  (111, 6, 13, '2026-12-05', 'confirmed',   650, '硬殼, 藍布'),
  (112, 1, 13, '2026-12-05', 'cancelled',     0, NULL),
  (113, 2, 13, '2026-12-06', 'confirmed',   650, NULL),
  (114, 5, 14, '2026-12-10', 'confirmed',   800, NULL),
  (115, 3, 14, '2026-12-11', 'cancelled',     0, NULL),
  (116, 8, 14, '2026-12-13', 'confirmed',   800, 'Two scarves, one seat'),
  (117, 4, 15, '2026-12-14', 'cancelled',     0, NULL);

CREATE VIEW confirmed_roster AS
SELECT b.workshop_id, w.title, b.person_id, p.name, b.paid_twd, b.note
FROM bookings AS b
JOIN workshops AS w USING (workshop_id)
JOIN people AS p USING (person_id)
WHERE b.status = 'confirmed';
COMMIT;
