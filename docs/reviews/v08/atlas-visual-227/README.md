# Training Atlas visual alternatives — 227

## Task and success condition

A returning athlete opens Today, recognizes the current workout, continues it, and can inspect today's records, exercise progress, and the recent training pattern. The first view should feel considered and easy to keep using. The same real content and existing operations must remain available on desktop, 390 px, 320 px, actual Chrome 200% zoom, and the two text enlargement modes.

The productive-ui skill and the chapters Art direction, Typography, Frontend engineering, Quality frontier, Reference examples, Design systems, and Charts are the design guidance for this work. No earlier review, score, or builder report was used to diagnose the current interface.

## Observed baseline

Directly inspected:

- evidence/v08/release-checks/integration-213/atlas-native-final/screens/after-home-desktop.png
- evidence/v08/release-checks/integration-213/atlas-native-final/screens/after-home-390.png
- evidence/v08/release-checks/integration-213/atlas-native-final/screens/after-home-320.png

The current workout is recognizable and its primary button has strong contrast. These are worth preserving. Its title, advice, progress, exercise disclosure, and action occupy separate vertical layers. On the 320 px first frame, the current workout and two Today log entries consume almost all useful height. The desktop pairs a heavy framed workout/chart column with unframed rows and values whose visual axes are less coherent.

The reference mechanism in the skill's Daily mobile data / Pulse example is to give one action or answer clear precedence and to express secondary values according to their role in that task. The task-specific advantage here is preserving the full workout identity and native record context while making the immediate operation and progress read as a single object. No live external-reference operation is claimed in this note.

## Alternative A — Workbench

The active session becomes a horizontal working surface: name and advice on the left, progress and the actual training action on the right. The initial workout block uses the existing full-width option. Existing saved order, widths, hidden modules, and layout editing continue through the original preference mechanism.

Supporting content uses precise sans-serif roles, quiet section headings, aligned values, and restrained panel geometry. Exercise progress retains its comparable columns and groups metric meaning, previous value, and date together. On narrow content widths the workout becomes a single readable column, with the progress and exercise disclosure sharing space before the primary action.

## Alternative B — Training journal

The active session uses a larger serif title and unframed, ruled composition. The workout remains in the existing two-column overview arrangement by default. Exercise progress changes from a set of vertical value columns to a row-oriented ledger with the current value aligned opposite its exercise. Today's records, recent records, and the chart share the same edge and section rhythm.

The selected session title carries this type relationship into the working training screen. Controls keep the existing UI family, semantics, native data, and interactions.

## Source scope

Each candidate is an overlay of six complete files against:

.artifacts/atlas-draft-225/candidate-source

Changed files:

- apps/web/src/App.tsx
- apps/web/src/main.tsx
- apps/web/src/components/TodayOverview.tsx
- apps/web/src/components/OverviewBlocks.tsx
- apps/web/src/components/AthleteProgress.tsx
- apps/web/src/components/AtlasVisual.css (new)

The shared changes regroup the workout DOM and exercise metric metadata. Root route navigation now marks Today active for both / and /overview. The candidates preserve original data calculations, filtering, event handlers, titles, units, dates, recovery wording, disclosure content, navigation targets, and save/export contracts. No new product copy, fake data, dependency, backend, database, environment, or configuration change is introduced.

Complete overlay files:

- .artifacts/atlas-visual-227/alternatives/a/changed-source/
- .artifacts/atlas-visual-227/alternatives/b/changed-source/

Exact unified patches and changed-only source snapshots:

- evidence/v08/atlas-visual-227/alternatives/a/source.patch
- evidence/v08/atlas-visual-227/alternatives/a/changed-source/
- evidence/v08/atlas-visual-227/alternatives/b/source.patch
- evidence/v08/atlas-visual-227/alternatives/b/changed-source/

## Build and comparison handoff

Root owns isolated materialization, build, rendering, and native interaction verification. Apply one overlay to one thin baseline copy; use the existing Vite build and installed dependencies. Keep the same complete 91-record fixture, theme and locale preferences, initial state, viewport, zoom, and data-settled moment for both alternatives. Preserve any existing overview_layout preference and record whether it exists; do not reset the native data for a preferred composition.

Initial comparisons needed:

1. Today at desktop, 390 px and 320 px, including a full-page capture for record continuity.
2. Continue workout into the actual active session, then return to Today.
3. Expand the real exercise disclosure and a complete long workout name; open layout editing without saving a change.
4. Existing alternate theme and Traditional Chinese locale.
5. Actual Chrome 200% zoom and both text-enlargement modes with the active controls.

Save rendered HTML/source observations in evidence/v08/atlas-visual-227, rather than turning them into public site pages.

## Selection

Selection remains open until both built interfaces have been viewed at normal size with the same native data. No score or final visual verdict has been assigned.
