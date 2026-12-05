# Kanso19 — keep the current note in view
The existing mobile tab button now names every current note. It remains in the same 52 px toolbar while the writing viewport gives its height to the document. Its full accessible name and tab popover expose the complete title.

The saved-state and outline controls use their existing icons, accessible names and popovers on phones. This preserves room for the current note at enlarged text sizes. Save state remains live and its button opens the existing explanation.

## Matched operation
The same actual SQLite/Ydoc fixture was run with iteration18 and iteration19 assets. A long bilingual note was renamed and edited through its real editor, confirmed through the API, then read back in a fresh context.

| State | Before | Release |
|---|---|---|
|390 × 420 while writing|No current title in the toolbar|Current note title in its existing tab button|
|320 × 568, actual 2× text|No current title|80 × 44 px current-note control|
|390 × 420, actual 2× text|No current title|150 × 44 px current-note control|
|Same authored title and document|Saved fixture|Both exactly preserved|

The first candidate squeezed the 320 px enlarged tab button to 12 px. That failed attempt and its source are retained; the release uses the same row and keeps all controls accessible. Desktop layout is unchanged.

The release matrix covers desktop and two phone viewports at normal and doubled text. All 1,334 enlarged font samples and 1,162 numeric line-height samples in that matrix are exactly doubled. The separately operated tab menu and saved-state popover add 1,398 font samples and 1,205 numeric line-height samples, also exact. CSS normal line heights are recorded separately. The original immediate samples exposed the editor's 0.2 s font transition; final captures disable transitions in the measurement stylesheet.

## Work completed
Renamed the live note, switched from prose to the native board and back through the real tab menu, opened saved-state detail at 320 px with enlarged text, reloaded, and read the authored note in a new browser context with no supplied local state. Actual build completed with exit 0. No new product score is assigned.

[Source patch](source.patch) · [Verification](verification.json) · [Provenance](provenance.json) · [Neutral fixture setup](fixture-setup.md)
