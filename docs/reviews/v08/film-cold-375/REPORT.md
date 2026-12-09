# Independent cold review 375 — Silver Room

**86/100. World-class threshold: not met. Daily adoption as the studio's sole system: no, in its current state.**

The standard C-41 and black-and-white workflow is already useful. The product has a coherent visual identity, clear per-roll requirements and strong full-native portability. A scan-only order is nevertheless routed into film development, and cold offline full export exits the installed Chrome 152 browser. These are concrete failures in ordinary studio work.

## Independent judgment

The [rubric](rubric-sealed.json) was sealed before any product view. The [empty first impression](first-impression-empty-sealed.json) was **7.8/10**; the [full first impression](first-impression-full-sealed.json) was **8.4/10**. The [final score](score-sealed.json) was sealed after the tests. No author report, earlier reviewer score, or author before/after screenshot was read.

The neutral entry was `docs/reviews/v08/novice-refinement-351/REVIEWER-START.md`. The complete frozen package was copied into the reviewer's owned directory. Candidate source was not edited.

| Category | Score | Concrete assessment |
| --- | ---: | --- |
| Visual craft | 21/25 | Forest green, paper tones, serif headings and film-edge roll numbers create a recognizable studio. Three intake entries compete on the empty screen. Long names crowd the narrow order rail, and similarly weighted panels make the full desktop composition heavy. |
| Daily workflow | 20/25 | Ordinary intake, payments, attachments and per-roll processing work. Scan-only routing is incorrect. The delivery entry opens distribution tools while completion remains on separate per-roll controls. An undone development action remains in the history without an undo marker. |
| Interaction | 15/15 | Labeled fields, native Undo/Redo, touch selection, keyboard traversal and Escape were usable. New drafts survived closing and reloading. |
| Data and recovery | 16/20 | Full native values and media survive both empty restores and final cold reopening. Chrome 152 cold offline export exits twice; Chrome 159 completes the same full-data path. |
| Responsive and enlargement | 14/15 | 1440/390/320 layouts remain operable. One desktop headline reaches only 1.5094× with root scaling; fixed-root text enlargement reaches 2× throughout. |
| **Total** | **86/100** | The sealed world-class threshold was 92, with minimum category scores and no blocking daily-work failures. |

The result falls below the stated target of a novice producing world-class UI/UX solely through the design-engineer skill. I would reconsider full daily adoption after correcting scan-only routing and the observed Chrome 152 offline-export path.

## Actual new work

| Work | Performed through the product |
| --- | --- |
| SR-0056 | Two-roll intake, different processing/scan requirements, original JPEG and text attachment, NT$780 transfer payment, native Undo/Redo, processing, HTML delivery package, both delivery confirmations, reload and history readback. |
| SR-0057 | Black-and-white intake with file, processing start, an intentionally unsubmitted customer-note amendment, reload and full native export. |
| SR-0058 | New intake while offline after complete browser/server shutdown, file attachment, native Undo/Redo, an unsubmitted amendment, offline reload and native export. |
| SR-0059 | New scan-only order between the two empty restores, original TIFF, NT$180 deposit against NT$480, reload and export. Incorrect development progression was observed and natively undone. |

[Complete work inputs](reviewer-new-work.json) and the recorded [controller](controller.mjs) / [steps](steps/) retain the actual operations.

### Incorrect scan-only progression

SR-0059 explicitly selects **僅掃描** and says the positive film is already developed. Its primary action is still **完成收件 → 沖片**. Activating that control actually moves the roll into development. Native Undo returns it to intake. The final redo stack preserves that undone action.

Evidence: [initial scan-only UI](../../../../evidence/v08/film-cold-375/scan-only-intake-initial-ui.txt), [rendered screen](../../../../evidence/v08/film-cold-375/scan-only-intake-stage.jpg), [incorrect stage](../../../../evidence/v08/film-cold-375/scan-only-incorrect-development-stage.txt), and [restored history](../../../../evidence/v08/film-cold-375/restored-work-d-open-history.txt).

The correct route for this selected service is intake → scanning → ready for delivery. Requiring a development state records an operation the customer explicitly did not request.

## Complete data and native restoration

All 15 supplied orders and all 104 history entries were read through the UI before new work. Four supplied drafts were opened and their complete form values recorded. All current per-roll and draft media links were downloaded. One supplied file had no reference anywhere in the input state; it was recovered through the product's full native export.

| Record | Supplied frozen native | Final native |
| --- | ---: | ---: |
| Saved orders | 15 | 19 |
| Drafts, including edits | 4 | 6 |
| History entries | 104 | 121 |
| Files | 33 | 38 |
| Undo entries | 101 | 117 |
| Redo entries | 0 | 1 |

Every supplied order, draft, history entry and original media value remained unchanged. The earlier `original-complete-workspace.json` records were also compared with the frozen candidate's matching records: zero changes to existing orders, drafts, history or files. Added reviewer work remains present.

Both fresh-runtime restores first exported native files proving **zero orders, drafts, history and files**. Restore 1 transferred 18 orders / 118 history entries / 37 files. A further meaningful job was created before Restore 2, which transferred 19 orders / 121 history entries / 38 files. Both complete native-to-native comparisons contain **zero differences**. All 38 media payloads were compared directly byte for byte.

After Restore 2, all six drafts were reopened. Every exposed form value matched its native original exactly. The entire browser was then closed, the server remained off, and the same recipient profile was reopened from about:blank with offline set before navigation. Its full native export again had zero differences, including all six drafts and the pending redo.

Evidence: [all original/final values](../../../../evidence/v08/film-cold-375/complete-original-and-final-fidelity.json), [restore 1 differences](../../../../evidence/v08/film-cold-375/restore1-all-value-differences.json), [restore 2 differences](../../../../evidence/v08/film-cold-375/restore2-all-value-differences.json), [six restored draft forms](../../../../evidence/v08/film-cold-375/restored-six-drafts-all-ui-values.json), [final cold proof](../../../../evidence/v08/film-cold-375/final-cold-client-persistence-proof.json).

### Exact storage differences

The server's `runtime-restore2/workspace.json` differs from the full client/native workspace in **nine paths**: six `state.drafts` entries are absent, `state.draftBases` is absent, `state.view.selected` is null and `state.view.filter` is 進行中 rather than 全部. The full before/after values are retained in [the exact comparison](../../../../evidence/v08/film-cold-375/server-versus-client-nine-paths-explicit.json). No fields were excluded to obtain a pass.

The final cold client export demonstrates where those values survive: the recipient browser retains them and includes them in its native backup. The server snapshot has the committed order/history/media records. The [38-file location map](../../../../evidence/v08/film-cold-375/every-file-exact-storage-location-map.json) records each file's exact source path, origin and JSON location across the frozen input, main server, offline export and both recipient servers.

## Browser and offline results

The first full shutdown removed every recorded browser/server/Xvfb child PID and cleared ports 27160–27179. The new browser started at about:blank, offline was set before its first app navigation, and the server stayed off. App assets returned through the service worker; API requests failed with the expected offline network condition.

**Google Chrome 152.0.7977.82**, executable `/usr/bin/google-chrome`, exited during native full export on two cold offline attempts. The native UI action was 工作室資料 → 匯出完整工作室, followed by the browser download event and saveAs. The second bounded observation captured exit **133** and **Trace/breakpoint trap (core dumped)**. Its stderr also contains inotify and GPU initialization errors. Classification: observed browser/runtime compatibility failure; root cause unassigned.

The first launch did not separately redirect Chrome stderr or expose its exit code through the persistent-context API. Its closed-context observation, screenshot and requests remain saved. The second launch captures stderr and exit status. The interrupted browser processes prevented their traces from flushing; their controller steps and failure receipts are retained.

**Chrome for Testing 159.0.8154.6**, executable `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`, used a complete copy of the same owned profile without application-state edits. It completed cold offline export with zero differences, new offline work, Undo/Redo, reload and export. Both native restores and the final cold recipient check also completed on this version.

Evidence: [first failure](../../../../evidence/v08/film-cold-375/offline-native-first-export-failure-observation.json), [second failure](../../../../evidence/v08/film-cold-375/offline-second-failure-summary.json), [stderr](../../../../evidence/v08/film-cold-375/chrome-offline-second-stderr.log), [compatible cold start](../../../../evidence/v08/film-cold-375/offline-compatible-before-navigation.json), [offline new work](../../../../evidence/v08/film-cold-375/offline-new-work-proof.json).

## Size, text, touch and keyboard

All element geometry, computed fonts, line heights, scroll extents, text ranges and per-element font ratios were recorded. The fixed-root method retains the original root size and doubles every element's measured text size/line height. Root scaling changes the root size and measures the resulting actual text gain.

| Viewport | Root text gain | Fixed-root text gain | Rendered text elements |
| --- | --- | --- | ---: |
| 1440 | 1.5094×–2× | 2× | 164 |
| 390 | 2× | 2× | 56 |
| 320 | 2× | 2× | 56 |

No visible action text produced horizontal overflow. The raw overflow list retains the two 1px file inputs used by visible upload labels. Both 320-wide enlarged form methods reached 2×; their sticky Save/Discard area remained usable.

Native Chrome zoom used real Xvfb keyboard input. At 200%, innerWidth changed from 1440 to 720 and devicePixelRatio from 1 to 2. Both the detail screen and editor were inspected.

Three real touch events operated Back, order selection and Edit at 390. Keyboard traversal recorded 22 stops in the dialog and one BODY boundary stop; no background application control received focus. Escape closed the editor while preserving its existing draft.

Evidence: [complete layout summary](../../../../evidence/v08/film-cold-375/layout-summary.json), [touch/keyboard](../../../../evidence/v08/film-cold-375/touch-and-keyboard.json), [320 enlarged editor](../../../../evidence/v08/film-cold-375/form-320-body-fixed-root200.jpg), [native Chrome 200%](../../../../evidence/v08/film-cold-375/native-chrome200-form.jpg).

## Preserved collector failures

The first full-data screenshot was taken before import completed; the loading capture and corrected first full capture both remain. A filename-only download locator collided with two rolls sharing a filename; it was corrected to the observed roll section. A delivery loop attempted the next roll before handling the current roll's confirmation; the actual confirmation was then completed. These collector mistakes are retained separately from the scan-only product failure and browser exits. A screenshot protocol error during the second Chrome 152 attempt also remains recorded.

Queued and rate-limited tool observations continued on the same controller process. No unknown mutation was resent.

## Deliverables and cleanup

Use [REPLAY.md](REPLAY.md) to open a fresh workspace and restore the complete final native file. The complete source/input package, profiles, runtimes, native backups, downloaded original media, screenshots, per-element measurements and event steps remain under the three owned review roots.

Five completed traces cover the main online session, compatible offline session, both native restores and final cold recipient check. [Final cleanup](../../../../evidence/v08/film-cold-375/final-all-owned-cleanup.json) records all owned browser/Xvfb children gone and no listeners in 27160–27179. Server shutdowns were awaited and recorded. Four compatible browser sessions exited normally with code 0. The controller's own exit receipt is `evidence/v08/film-cold-375/controller-exit.json`.

No candidate source edits, repository staging, commits or pushes were made.
