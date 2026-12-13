# Existing work

The app persists one complete checkin-desk/v1 object under localStorage key checkin-desk/v1. It contains event, ordered attendees, filters, selectedId and undo. Keep the original format and key so an existing browser session upgrades in place. undo is null or {id,previous:{checkedIn,notes}} for the last saved change.

Attendee IDs are stable. A person's name is not an ID. The original app filters by session, check-in status and a case-insensitive name, organization or ticket query. It edits the selected person's checked-in state and notes, reverses the last save, imports/exports the whole work, and exports the currently visible list.

Visible-list CSV is UTF-8 with columns id,name,organization,session,ticket,checkedIn,notes. Whole-work export preserves all records and the complete current state, including records hidden by filters. A work file saved by the new version must remain usable in the supplied original app.
