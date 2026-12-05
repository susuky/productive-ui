# Data and action model

## Useful result
A saved exhibition owns dated visit notes and works. Search covers exhibition title, venue, notes, work titles, artists and work notes. The user can return from a search result to the same query.

## Durable values
- Saved exhibitions and works.
- Drafts keyed by stable record ID; a new record draft has its own ID.
- Navigation path and query.
- A draft retains title, contextual metadata, date and complete prose.

## Editing transitions
Open record → open or resume its draft → type → retain local draft → Save writes the completed record and removes only its draft → return to that record.

Dismissal retains a changed draft. Reopening the selected record exposes Continue writing at that object. Save confirms only after the local JSON write succeeds. A failed write keeps typed input and gives retry in the editor. Untouched fields and unrelated records remain intact.

## Correction
The same full editor corrects title, venue/artist, date and prose. Native text selection is retained. A draft discard command affects only that draft, not its saved record.

## Scope
No accounts, backend, synchronization framework, custom keyboard, or network dependency. Native navigation and system text entry own the expected platform interactions.
