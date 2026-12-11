# Training Atlas 19 — targeted remediation

The frozen changes are deployed at http://127.0.0.1:3001/. The final frontend is /tmp/atlas-v08/dist-iteration19-final. The original independent verdict remains unchanged; this phase adds no scores.

## Changes and observed results

| Observed issue | Change | Rendered evidence |
| --- | --- | --- |
| 339px document width in a 320px enlarged home view | Energy values wrap into available columns; compact controls retain usable fixed dimensions | before-home-320x568-2x.png → after-home-320x568-2x.png; final document width313px |
| Stacked short labels and long title delayed Continue | Compact header grid, two-line title, primary action immediately after title; short view uses one title line | after-home-390x420-2x.png; Continue occupies y229.64–290.84 within the first screen |
| Enlarged journal columns and date clipping | Cards follow readable text width, headers wrap, native date input reserves enough width, period details wrap | before-journal-1440x900-2x.png → after-journal-1440x900-2x.png; after-journal-date-320-2x.png shows complete12/04/2026 |
| Session narrative required nested menus | An existing toolbar slot opens the existing training form directly; the narrative sits below the title | after-note-direct-open.png and final-narrative-completed-save-reopen.png |

The evidence files above are in [the evidence directory](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/atlas-iteration-19). Home and journal have matched original-data captures at1440×900,390×640,320×568, and390×420, with normal and independently doubled computed text/line height. Font samples and geometry are retained.

## Work continuity

On the final build, an edited long narrative survived completed Save, navigation, reload, and reopening. The original narrative was restored. A49.5kg×8 planned set remained planned after Save/reopen; explicit Record while offline changed the session from6 recorded/6 planned to7 recorded/5 planned. Offline reload retained the local pending record; reconnection reached紀錄已同步. The earlier48.5kg×9 journey is also preserved.

An immediate reload issued directly after clicking Save returned prior values. That attempt is retained in final-build-continuity.json. The completed-Save journey and its visible completion boundary are retained separately in final-completed-save-continuity.json.

## Delivery

[change.patch](change.patch), source-before/, source-after/, [source-freeze.json](source-freeze.json), [checks.json](checks.json), and [provenance.json](provenance.json) preserve the four-file change and actual checks. TypeScript checking and production build exited0. The repository check exited0 with archived-link warnings retained.

Deployment copied assets first and replaced entry documents afterward. Existing assets remain. Backend PID3395932 is unchanged; served entry HTML matches the frozen build and referenced assets return200. The final worker exited0;14 private contexts and11 owned fixture servers closed. All six normal services still return200.

[Neutral setup and authored data initialization](fixture-setup.md) create a fresh fictional account and session without a prior reviewer profile. Private authentication files and server logs are excluded from staging.
