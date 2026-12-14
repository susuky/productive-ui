# Matched visual actions

Use separate fresh contexts at 1440x900, 390x640 and 320x480. Use native and visible actions with actual click/touch. Do not read expected results or scoring before saving visual preferences.

1. Open fixtures/workshop.sqlite through the native app and capture the ordinary original editor/result view.
2. Enter and save Attendance — 木刻 with SQL: SELECT person_id, name, paid_twd FROM confirmed_roster WHERE workshop_id = 11 ORDER BY person_id; and note Morning roster. Run it through Sqlime and capture the normal working view.
3. Create Unpaid seats with SQL: SELECT booking_id, person_id, status FROM bookings WHERE paid_twd = 0 ORDER BY booking_id; and note Call back. Switch to Attendance — 木刻, change its filter to workshop_id = 12 without running, switch to Unpaid seats and back, then capture the normal view.
4. Export the complete workspace, import it in a clean receiving context, select Unpaid seats and run its native query. Capture the resulting ordinary view.

Preserve blocked steps, native downloads and concise actions. Do not inject a staged runtime state.
