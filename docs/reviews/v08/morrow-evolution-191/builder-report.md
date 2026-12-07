# Morrow Press refinement 1 — builder delivery

The new five-file product is at `docs/studies/morrow-press/refinement-1/`. It keeps the original artwork, native workspace format and persistence behavior, and implements the four observations in [the sealed source findings](../skill-cold-186/remaining-findings.md). The exact accepted source is frozen in [after/](after/); the original five-file source is retained in [before/](before/).

## What changed

1. The artwork becomes a thumbnail beside the original print facts when the available work column is narrow. Its width follows the work column, and the existing full-artwork action remains available.
2. Compact layouts keep only the Save button sticky. The original total and saved/pending state remain in the form flow. The desktop composition retains the complete quote/status footer. A narrow-layout overflow rule was corrected so native Chrome 200% also keeps Save visible.
3. The existing pending-status text is now a button. It opens the actual changed fields and saved/current totals from the existing saved and draft objects. The supplied transfer shows **Copies 300 → 420** and **$95.00 → $110.60**. Escape returns to the status button; the existing Save and Discard retain their meanings.
4. Print specifications share one group. Due date, production state and notes follow one dividing rule. Printed sides, trimming and press-sheet count align together. No explanatory group labels or permanent secondary-action row were added.

The application still uses its original browser APIs and native JSON model. The service-worker cache name identifies this separate product. `seed.json` is unchanged.

## Matched measurements

Every before/after measurement imports the entire original `improvement-before-input.json` through the native file chooser. It includes all four jobs in their original order, complete long English/Traditional Chinese content and all original SVG strings.

The following journey uses the same native mouse-wheel rule on both versions: reveal the complete control and its uncovered center, then click it. Distances are observed CSS-pixel scroll movements, not minimum-path estimates or timing claims.

| Environment | Copies scroll, before → after | Save scroll, before → after | Result |
| --- | ---: | ---: | --- |
| Native Chrome 200%, outer 1440 / inner 720 / DPR 2 | 325 → **0** | 964 → **0** | Copies and Save are visible together at entry |
| 1440 × 1000, true root text 2× | 650 → **0** | 650 → **0** | Thumbnail and production controls share the first work view |
| 320 × 568, fixed-root text 2× | 369 → **369** | 369 → **349** | Larger editing area; Copies travel is unchanged |
| 320 × 568, true root text 2× | 982 → **738** | 738 → **736** | Copies require less traversal |
| 390 × 844, fixed-root text 2× | 0 → **0** | 0 → **0** | Both controls remain operable |

At native Chrome 200%, the Copies control's entry position moves from **604.73 to 392.57 CSS px**. The test uses Chrome's own appearance setting `zoomLevel=2`; the observed geometry is outerWidth 1440, innerWidth 720 and devicePixelRatio 2.

| Environment | Sticky control box height, before → after | Viewport height outside that box, before → after |
| --- | ---: | ---: |
| 320 × 568, fixed-root text 2× | 266.97 → **60.78 px** | 301.03 → **507.22 px** |
| 320 × 568, true root text 2× | 389.38 → **89.59 px** | 178.63 → **478.41 px** |
| 390 × 844, fixed-root text 2× | 196.59 → **60.78 px** | 647.41 → **783.22 px** |
| 1440 × 1000, true root text 2× | 297.22 → **89.59 px** | 702.78 → **910.41 px** |

Footprint means the sticky element's border box; its visual shadow is excluded. Editing height is viewport height minus that box. The total and save status are in flow in compact layouts. Review takes one activation of the existing pending-status control, followed by Escape or its Close button.

The complete accepted normal/root/fixed-root matrix covers 1440 × 1000, 390 × 844 and 320 × 568. Every native import matches the full input; every text-enlargement snapshot reports complete measured 2× text with zero font or native-appearance mismatches. No matrix case has horizontal document overflow or a page error.

See [measurements.json](../../../../evidence/v08/morrow-evolution-191/measurements.json), [accepted-matrix.json](../../../../evidence/v08/morrow-evolution-191/accepted-matrix.json), [native wheel records](../../../../evidence/v08/morrow-evolution-191/accepted-native-wheel.json), and [the native Chrome record](../../../../evidence/v08/morrow-evolution-191/accepted-native200-after.json).

## Native behavior and data preservation

The accepted native journey verifies:

- Full file-chooser import and native download export, including job order, every original field and all four original SVG strings.
- Native keyboard Undo through **420 → 42 → 4 → 300**, and Redo through **4 → 42 → 420**; first Save and reload preserve the exact expected complete workspace.
- The original Compare prices: **240 / $87.20 / $0.36 per copy**, **300 / $95.00 / $0.32**, and **420 / $110.60 / $0.26**. Choosing 420 creates a pending edit over saved 300.
- The actual original pending transfer, reload recovery, the two-row field/price review, Escape focus return, and Discard restoring the entire original workspace.
- A real rejected `localStorage.setItem`: saved storage stays at the full original workspace with 300, the visible unsaved quantity remains 444, native export preserves the in-memory pending 444, and retry after restoring writes saves/reloads the complete expected 444 workspace.
- Every original artwork in the native full-art dialog; the complete long title and multilingual notes; details/Escape, search, empty results, status filter and new-job save.
- The native transfer/review/Discard/Compare/Save journeys at both 390 and 320 widths.
- Pending-review and original Compare dialogs at all three widths with true root and fixed-root 2× text. Every subsequent Save/export matches the expected complete workspace.

[Native results](../../../../evidence/v08/morrow-evolution-191/accepted-native-functionality.json) and [preservation details](../../../../evidence/v08/morrow-evolution-191/preservation.json) contain the outcomes. Full native exports are retained beside them. The source's `seed.json` and all original sealed files remain unchanged.

## Cold offline proof and closure

The warm-up browser imported the complete input, finished service-worker installation, exported the native workspace and cleared its ordinary HTTP cache. It then closed entirely. All owned online test browsers exited, the owned server stopped, and ports 24404 and 24405 had no listener.

A new persistent Chrome was created with offline mode already enabled. Before its first navigation, its page was **about:blank** and **navigator.onLine was false**. With the server still stopped, the application opened the exact complete native workspace, displayed all four original artworks, and produced the same three Compare prices. Selecting 420 and Save succeeded offline.

That entire browser also closed. Another new offline browser started from about:blank, opened the application and retained **420**, **$110.60**, the saved status and the exact complete expected workspace. All browsers then closed.

[Cold offline result](../../../../evidence/v08/morrow-evolution-191/offline-cold-result.json), [pre-navigation closure](../../../../evidence/v08/morrow-evolution-191/before-cold-closure.json), [final runtime closure](../../../../evidence/v08/morrow-evolution-191/closure.json) and [driver drain](../../../../evidence/v08/morrow-evolution-191/driver-drain.json) record these steps. Shared HTTP 19544 and PID 3307356 remain present. Disk use is **68%**. Only the builder's inactive disposable browser profiles were removed after their complete exports and evidence were retained.

## Preserved candidate failures

Every candidate's source and captured failures remain in place:

- **Candidate 1:** the large desktop footer still covered Copies, and moving the press-sheet count into the thumbnail facts increased the narrow entry height. Source: `candidate-1-source/`; captures and measurements: `candidate1-*`.
- **Candidate 2:** the desktop fixed-root 2× Save button shrank to 44 px under flex layout. Source: `candidate-2-source/`; captures and measurements: `candidate2-*`.
- **Candidate 3:** native 200% retained a non-scrolling overflow ancestor, so Save required traversal; the new 320/root2 review heading wrapped into individual letters. Source: `candidate-3-source/`; captures and measurements: `final-*`. These names are retained exactly as captured.
- **Initial keyboard assertion:** one Undo was expected to restore 300. Chrome restored 42, reflecting its native per-character history. The original failed assertion remains in `native-functionality.json`. The complete sequence passes in `accepted-native-functionality.json`.

The accepted implementation is `candidate-4-source/`, identical to the tested product and the frozen `after/`. The sealed186 sources, failures, reports and judgments are untouched. This builder delivery assigns no independent replacement grade.

## Source and replay

[Minimal patch](minimal.patch) and [source manifest](source-manifest.json) describe the four changed files and unchanged seed. JavaScript and service-worker syntax checks pass. `python3 scripts/check.py` exits 0 with maintained links passing; its output retains the repository's existing 453 links in frozen submissions/captured responses.

From `/home/nvidia/ping/productive-ui`:

```sh
python3 -m http.server 24404 --bind 127.0.0.1 --directory docs/studies/morrow-press/refinement-1
```

Open **http://127.0.0.1:24404/** and use Workspace → Import workspace to load `evidence/v08/morrow-evolution-191/complete-original-input.json`. The standalone product consists of exactly five relative files.
