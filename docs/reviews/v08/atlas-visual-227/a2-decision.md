# Atlas 227 — A2 visual decision

## Direction

Retain A's full-width active-session surface and sans-serif hierarchy. The actual comparison-2 desktop render separates the current task from the two-column records/progress region; the full training chart and recent-session list remain readable in one desktop viewport. B's serif title requires another line, and the vertical exercise ledger separates names from values across a wide row. It slows comparison and pushes recent work farther down. This decision follows the rendered screens, not build success.

A's active-editor-390 screen has a clear primary completion button, readable set fields, and consistent control sizes. A2 preserves this editor treatment.

## The mobile defect and source change

In comparison-2, A's 320px Today has a 24px workout title and a 46px primary button, but the primary button starts at y293. Its advice, 44px exercise disclosure/progress row, and button form three successive layers. The actual baseline button started at y218.

A2 preserves those text and control sizes and changes the source structure:

- The status, set count, progress bar and existing workout route share the header.
- The workout name and primary action form the main unit; the narrow layout places the action immediately below the name.
- Advice and the existing exercise disclosure share a footer. Opening the disclosure uses the full width, preserving every exercise and set value.
- Mobile event timestamps occupy the same row as their event. Full event names and routes remain present.
- The desktop card retains a full-width surface and two aligned content/action columns. The active editor is unchanged from A.

A2 is ready for actual rendering. The layout calculation predicts a roughly y203 primary action at 320px; only the next captured DOM and screenshot can establish its rendered position.

## Official external comparison

Public source inspected: [Hevy — Log & Track Workouts](https://www.hevyapp.com/features/track-workouts/).

Actual official working images were downloaded by the root worker and inspected through view_image:

- [Routine selection and live logging](https://www.hevyapp.com/wp-content/uploads/Hevy-routine-use-1-1024x683.png), retained as `evidence/v08/atlas-visual-227/reference/hevy-routine.png`.
- [Previous/current set logging](https://www.hevyapp.com/wp-content/uploads/Img-4385-1024x683.png), retained as `evidence/v08/atlas-visual-227/reference/hevy-logging.png`.

The strongest reason a person can still prefer Hevy is the proximity of the decision and its action. Each routine keeps its name, exercise preview and Start button in one compact unit. During a workout, previous values, current entries and completion share the same set row. The user does not have to compare spatially separated summaries.

A2 applies that principle to Today: the routine name now leads immediately to Continue, while status and supporting controls consume shared rows. This is a visible structural change. Atlas's existing working screen still requires opening its previous-sets view to compare detailed history, whereas Hevy exposes the comparison beside the current set. The A2 scope preserves the current editor and its complete data operations.

## Candidate and validation handoff

- Complete six-file overlay: `.artifacts/atlas-visual-227/alternatives/a2/changed-source/`.
- Exact patch against W225 baseline: `evidence/v08/atlas-visual-227/alternatives/a2/source.patch`.
- Exact A-to-A2 change: `evidence/v08/atlas-visual-227/alternatives/a2/from-a.patch`.
- Changed-source evidence: `evidence/v08/atlas-visual-227/alternatives/a2/changed-source/`.

Render with the same 91-record/3-attachment native fixture, the same appearance and viewport sizes, and the existing native UI import flow. The fixture has no overview_layout preference; existing user preferences continue to override defaults when present. A2 touches neither the backup/locale files being changed by root nor data behavior.

Inspect 1440, 390 and 320 first views and the 390 active editor; then the required theme, locale, actual Chrome zoom and text-enlargement cases. Check disclosure-open layout as well as the action position. Source and HTML snapshots belong in evidence, not published pages.
