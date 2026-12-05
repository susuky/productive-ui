# Squoosh iteration 8 — operated validation

Completed 2026-12-05 UTC after the independent review was frozen.

## Findings resolved

The production build fixes all three assigned findings. There are 59 passing checks, no failed checks and no page errors. The normal build and patch dry run exit 0.

The copy notification clears Fit and both output links at every required viewport. Fit was clicked while the real notification remained visible, and Undo restored the original output. The notification uses the existing corner style; on phones it briefly overlays the upper preview below the zoom row.

The phone native slider input grows from 18 to 44 px. The ordinary-phone number grows from 24 to 44 px; the short-phone number remains 44 px. A real click near the upper edge of the expanded native range changes quality and produces a new blob. Keyboard increment from 60 to 60.1 also produces a new encode. The copy, save and import buttons are 44 × 44 px and remain wholly inside the 320 px viewport.

Resize stays open through 1440 × 900, 390 × 640, 390 × 400, 320 × 360 and 320 × 568. Unlocked 960 × 600 inputs and the unchecked aspect preference remain intact. The earlier build retained those numbers but reset Edit and the aspect checkbox; the recorded before/after transition states show that difference. Disabling and re-enabling Resize also preserves the preference and dimensions.

## Preserved work

The actual fitted photo size is unchanged at every matched viewport. At the two short sizes it remains 262.9 × 176.0 and 203.2 × 136.0 px with Resize or Quality open.

A deliberate 100% zoom and pan keeps exactly the same transform through five viewport changes. Pressing Enter on Fit restores automatic fitting. Explicitly closing the mobile output panel survives an orientation round trip; reopening it restores the retained inner Resize disclosure.

Actual WebP, JPEG and AVIF files decode at 960 × 600. The portrait device-screen sample decodes originally at 706 × 1442 and after resizing at 320 × 654. Its offline replay reloads through the service worker, imports the downloaded source file, encodes WebP and downloads another 320 × 654 output of 34,762 bytes.

The first-install offline notice is captured in fresh desktop and mobile contexts. The mobile notice overlaps neither upload nor sample labels. Both contexts have an active service-worker controller and real cross-origin isolation.

## Evidence

- [validation.json](validation.json): all 59 checks, download decode records and build results.
- [measurements.json](measurements.json): actual images, controls, toast intersections and viewport-transition state.
- [comparison.json](comparison.json): 17 matched screenshot pairs.
- [events.jsonl](events.jsonl): timestamped raw commands and observations.
- `screens/`: raw PNG captures.
- `traces/`: browser traces for the frozen baseline, candidate and fresh mobile offline context.
- `downloads/`: six real files.

Harness setup corrections remain in raw actions: an already-expired first-install notice was not clicked again, a Python loop variable was restored to the browser page, and the styled resize checkbox was operated with its keyboard input. These did not change application source or final measurements.

## Provenance

Baseline: frozen iteration 7 build at the private baseline origin. Candidate: iteration 8 build at the private candidate origin. Both use COOP same-origin and COEP require-corp. The shared 5914 server lacked those headers during setup. No browser isolation policy was bypassed.

The parent task has now deployed the frozen iteration 8 build on shared port 5914 and verified HTTP 200, COOP same-origin, COEP require-corp and crossOriginIsolated=true. Its deployment record is [squoosh-server.json](../release-checks/refinement-2/squoosh-server.json).

The iteration 8 source patch and six before/after source files are stored with its study. Earlier review ledgers remain unchanged. No Git stage or commit was performed.
