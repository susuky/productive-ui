# Daily cold 19 — frozen provenance

Freeze time: **2026-12-05T09:57:06.568720+00:00**.

## Isolation and reading boundary

This reviewer started with a fresh task context containing the delegated instructions. Before freeze, the reviewer read:

- c4/webcodex-tasks SKILL.md for the required remote workflow.
- Repository root AGENTS.md returned by workspace_info, and checked for additional applicable AGENTS.md at the exact parent paths; no additional files were printed.
- docs/cases/products/kanso/v08/iteration-18/fixture-setup.md.
- docs/cases/products/atlas/v08/iteration-19/fixture-setup.md.
- The neutral Kanso fixture-data titles, prose, camera, and actual scene file.
- The neutral Atlas fixture-data session and training note.
- The reviewer's own scripts, screenshots, DOM snapshots, downloaded exports, and operation log.

No application source, repair narrative, earlier review, historical score, other reviewer's conclusion, Productive UI skill, or the nine comparison skills was read before this freeze. Setup helpers were executed exactly as neutral setup instructed; their application/source contents were not inspected.

## Runtime and fictional data

Remote task: **6a548ac8059742cfb0c6cda3f49dbd23**.

Project: /home/nvidia/ping/productive-ui.

Browser runtime: /home/nvidia/miniforge3/bin/python, Playwright Chromium channel=chrome, headless private contexts. Downloads enabled. Atlas uses the neutral fixture clock. Report timestamps use real UTC.

The supplied builds are /tmp/atlas-v08/dist-iteration19-final and /tmp/kanso-v08/dist-iteration18-final. Private services were started from the named setup helpers:

- Atlas: http://127.0.0.1:40589
- Kanso: http://127.0.0.1:45073

The normal services at 3001 and 4310, and all other services listed in setup, were left running and unchanged. No real user's account or browser profile was used.

Private state and authentication material stay under /tmp/daily-cold-19-private-2. They are not review deliverables. Setup creates a new fictional account; each authored Kanso note and board has a newly generated ID.

Owned working objects:

- Atlas session: c94ddcac-0ebe-488d-92f9-fd3ad093c338.
- Kanso authored note: 9eae7c56-5357-4eb7-876f-cb76ef246c60.
- Kanso authored native board: 304ca41f-dda5-4dc6-88be-ef746e4eeeb6.
- Kanso actual-import board in a new context: de0054fb-b990-4821-b9ae-012df6d07f3f.

## Authored work and interactions

The supplied text was entered through normal inputs and the rich editor, preserving its repeated opening paragraph. Paragraphs were entered using keyboard text insertion and Enter; the reviewer added blank paragraphs between the supplied paragraphs. Original bilingual content was then appended. All additions are recorded in events.jsonl and the actual downloaded note export.

Atlas's name and note were entered through the visible settings dialog. Values and Record actions used observed exercise-scoped inputs. The initial five recorded/seven planned condition was established through the UI. Network offline/online simulation uses BrowserContext.set_offline. A second fresh Atlas browser context reads synchronized values from the private server.

Kanso's initial scene import and later actual-export import use a DataTransfer containing a File built from exact local file bytes, dispatched on the native interactive canvas, as the neutral setup instructs. Subsequent shapes and text use the visible native toolbar and genuine pointer/keyboard input. The supplied camera was written only to the newly created board's permitted private storage key during setup. The later 80% camera was produced by actual zoom buttons and panning.

The actual downloaded files are board-authored-export.excalidraw and authored-note-export.json. The former has four scene elements and authored text; the latter contains the full note and offline addition. No expected outcome or score was inserted into a fixture.

## Viewports and text method

Exercised 1440×900, 1024×768, 390×640, 320×568, and 390×420. The raw folder has paired viewport screenshots and DOM snapshots.

For authoritative text tests, every visible element (including HTML root) was sampled before any scaling. The samples record computed font size, computed line height, and numeric line height. Where line height was normal, a hidden two-line typography probe measured the numeric baseline and was removed. A single injected stylesheet then applied twice each sampled absolute pixel value, with structural selectors and no editable-node attribute mutation. Before/after files record all values. Root was 16→32 px, and every sample matched 2× in the accepted runs:

- Atlas 320 px session: 511 elements.
- Atlas 320 px history: 388 elements.
- Kanso 390 px note: 271 elements.
- Kanso 390 px board: 283 elements.
- Kanso 320 px native drawing: 416 elements.

No viewport zoom or text shrink was used. Native canvas zoom/pan is a separate actual product action.

## Failure preservation

events.jsonl retains every worker command, timestamp, page error, console error, and operation exception. The worker stdout is also durably available through WebCodex process output. No failure was removed to improve a score.

An initial non-PTY orchestration run reached readiness, received EOF on stdin, and cleaned up its own children with exit code 0. The active reviewer worker was then launched in a PTY using a new private directory. This was an orchestration correction; no shared service was restarted.

The inline-style and retained-node text helpers remain as evidence of unsuccessful test approaches. Their editor results are excluded; text-test-css.py supplies the accepted, non-mutating method. A history route reached under session-specific structural CSS is also excluded and has an independently repeated fresh-history result.

The last Atlas independent probe is preserved at **8/13 recorded** and **5 pending**. The earlier file named atlas-final-restored-session shows **7/12** after a failed restoration attempt; its filename is not a success assertion.

## Deliverables and cleanup

Review documents: docs/reviews/v08/daily-cold-19/.

Raw evidence, authored exports, and reviewer scripts: evidence/v08/daily-cold-19/.

Only those two review paths were written in the repository. No product files, service configuration, real-user data, or shared services were changed. No commit or push was performed. Cleanup will close the reviewer's private contexts/browser and stop only its two fixture children; the final cleanup event is appended to the raw log after this immutable verdict freeze.
