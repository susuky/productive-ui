# Independent cold review protocol — ordinary-cold-224

Status: preregistered before opening any product, product source, fixture, shipping Skill, upstream Skill, prior score, or prior review report.
Reviewer task: 1a19b8eff442444a92a2fa12d643b729
Project: /home/nvidia/ping/productive-ui
Review date: 2026-12-07
Phase 1: five working products and original/native data.
Phase 2: shipping Skill and nine upstream inputs, only after the Phase 1 report is sealed and the coordinator is notified.

## Independence and scope

I will derive findings from my own interactions, screenshots, native-data observations, and a new reviewer-authored harness. I will not read previous ratings, builder reports, revision rationales, reviewer reports, historical handoffs, or execute builder/historical review scripts. Workspace setup may list existing paths; their contents are excluded.

My writable scope is:
- docs/reviews/v08/ordinary-cold-224/
- evidence/v08/ordinary-cold-224/
- .artifacts/ordinary-cold-224/

No Git mutation, canonical source modification, shared runtime modification, or changes to another task's process/profile/data. The excluded archive176/archive177 materials and shared19544/PID3307356 will not be read, executed, inspected, or controlled. Before runtime authorization, only task and dedicated file tools will be used; no exec_command or search_files.

The coordinator will supply a neutral frozen source/fixture location and runtime authorization. Each tested build, launch command, browser version, fixture path, viewport, zoom method, native storage location and actual test time will be recorded. The protocol is fixed now; later deviations require a dated entry and an explanation tied to actual conditions. A failed test is not silently replaced by an easier path.

## User work and critical journeys

A completed task requires the intended business result, correctly retained data, and a result visible to the ordinary user. A screenshot of a control or a successful click is not task completion.

| Product | Primary critical journey | Second critical journey | Required end state |
| --- | --- | --- | --- |
| Stillwork | Locate and organize a local conversation, read its context, compose and retain a reply | Read and edit a long document, inspect its original image, then return to the conversation | Reply and document changes reopen correctly, conversation organization persists, original remains available |
| Bookshop / 頁邊 | Find a book, inspect availability, create or update a reservation | Maintain a book record and process the relevant pickup workflow | The correct book/customer/reservation and resulting availability/status remain mutually consistent |
| MANRI | A photography client submits a complete inquiry with the intended project information | Photographer finds that inquiry, changes its follow-up state, and plans the work | Inquiry details, status, dates and work plan agree after reopen |
| Morrow | Produce a print work order using material, due date, content and artwork | Reopen and revise the order while retaining unaffected specifications | Saved order contains the chosen print specification, content, due date and usable artwork |
| Frame | Create a framing job with original artwork, dimensions and materials | Reopen and revise dimensions/material choices and confirm the work description | Saved job retains the original image and correct size/material/metadata |

For each product I will first attempt the primary journey from its ordinary starting screen without reading implementation code. I will record confusing first-use decisions before learning a workaround.

## Fixed 100-point product rubric

Each row is scored by its listed subcriteria. Subcriterion grades use the same scale: 0 absent or unusable; 1 major blocking failure; 2 usable with recurring or costly workaround; 3 dependable with limited friction; 4 consistently strong across sampled work. Points equal weight multiplied by grade/4. Half grades are allowed only when the evidence explicitly spans two anchors.

| Category | Points | Subcriteria and weights |
| --- | ---: | --- |
| Task completion and practical coverage | 30 | Primary journey 12; second journey 8; discoverability and clear next action 5; correct validation/recovery for ordinary errors 5 |
| Data trust and continuity | 25 | Correct full native records/relations/metadata 7; drafts and immediate-save durability 6; export/import and original assets 6; closed-browser offline restart and next save 6 |
| Access across real conditions | 20 | Desktop and 320 px completion 5; real Chrome 200% completion 5; 2x text completion 4; keyboard/focus and unobstructed controls 6 |
| Information architecture and density | 10 | Findability and task hierarchy 4; useful working space and contextual secondary actions 3; clear naming, units and state 3 |
| Visual and interaction craft | 10 | Readability and coherent visual hierarchy 4; polish across populated, empty and editing states 3; feedback and input quality 3 |
| Repeat-use efficiency and control | 5 | Low repetition and retained working context 3; meaningful Undo/Redo and reversible state changes 2 |
| Total | 100 | Equal weighting between the five products in the suite mean |

The score is based on observed user experience. Source code quality, implementation elegance, audit pass counts and the number of screenshots do not add UX points.

### Decision rules

**Daily-use ready** requires at least 80/100 and every following gate:
1. Both critical journeys reach their intended result through the normal UI.
2. No demonstrated silent loss or corruption of accepted input, saved content, original assets or business state.
3. The primary journey is completable at desktop, 320 px, real Chrome 200%, 2x text, and by keyboard.
4. Required state survives a full browser close/relaunch, and the next offline edit can be saved and reopened.
5. A complete export/import preserves the available native records, drafts, ordering, metadata and usable originals.

**World-class** requires at least 93/100, every daily-use gate, no subcriterion below grade 3, and no repeated high-friction step in either critical journey. High visual scores cannot offset failed data or completion gates.

A product scoring 80+ with a failed gate is reported as “not daily-use ready” with its numeric score retained. Any silent data loss is a blocking finding regardless of score. Suite-level daily-use/world-class readiness requires all five products to pass the respective definition. I will also state whether I personally would use each product for the specified daily work, and explain that judgment from observed task cost and retained outcomes.

## Fixed sampling plan

Minimum sampling is five primary critical journeys plus five second journeys, followed by the same checks in each product:

1. **Desktop:** 1440 x 900 CSS pixels at true browser zoom 100%. Perform both critical journeys with populated native records.
2. **Narrow:** 320 x 740 CSS pixels at browser zoom 100%. Complete the primary journey including an editing/form state, validation or empty state, and its final save. Inspect both top and bottom of the relevant surface.
3. **Real Chrome zoom:** fixed 1440 x 900 browser window, Chrome zoom 200%. Use chrome.tabs.setZoom/getZoom or a documented native browser zoom mechanism. Record the reported 2.0 zoom plus CSS viewport/devicePixelRatio observations. CSS zoom, transforms, reduced viewport alone, and deviceScaleFactor alone do not count.
4. **2x text:** at browser zoom 100%, double computed text sizes while preserving viewport and non-text dimensions. Record the method and inspect main list, detail, editor/form and primary action. This is a text-resizing experiment, separately reported from browser zoom.
5. **Keyboard:** one primary journey per product using Tab/Shift+Tab, Enter/Space, Escape, and expected editor shortcuts. Record focus entry, order, visible focus, modal return, reachability and final result.
6. **Unobstructed actions:** inspect primary save/submit, close/back, destructive/undo, asset download and the last field/action in each relevant viewport state. Use actual clicks and point hit-testing where geometry is ambiguous.
7. **Data census:** enumerate every available native record, not only the visible first page. Compare all fields in pre/post native snapshots for fields expected to persist, including identifiers, ordering, relationships, timestamps, custom metadata, non-Latin content and unsaved drafts. Changes intentionally made by the test must be named.
8. **Representative edge records:** inspect first, middle and last record in available order; the longest title/text; an empty optional field; a record with special characters/non-Latin text; and each available attachment type. If fewer records exist, inspect every record.
9. **Original assets:** exercise every original-download control for the distinct supplied asset types, with at least one image in every product that supports images. Reopen the downloaded file, inspect original dimensions, type, filename and available metadata, and compare those to the supplied original. No new hashes, checksums or integrity infrastructure.
10. **Transfer:** export the complete workspace/product state through its normal UI, import into an empty owned profile/state, and compare the full semantic record/draft/order/metadata inventory. Open imported original assets and continue the primary workflow.
11. **Undo/Redo:** two meaningful edits in each editable product, Undo both, Redo both, save and reopen. Include at least one state-changing action with its advertised Undo where available. Missing Undo is scored from its task cost, and advertised but ineffective Undo is a functional failure.
12. **Final-character save:** in each product, enter a unique final character and immediately invoke the normal Save/submit without an artificial debounce wait, then reload. Repeat once on a second editable field or operation. Compare actual saved content rather than only the visible success message.
13. **Drafts and continuity:** leave one meaningful unsaved draft per product, move between records, reload, and then complete a full browser-process close. Relaunch the same owned profile without network access, inspect the saved records and draft, make a new edit, save and reopen again.
14. **Offline method:** offline means the browser cannot use network responses during relaunch and subsequent work; reloading an already open tab is recorded separately. Local service dependencies, service-worker cache state and any failure to relaunch are documented exactly.
15. **Error and empty state:** trigger one realistic validation error and one empty/search-no-result condition per product, then recover into a successful task.

At least four meaningful screenshots per product will be visually inspected: populated desktop task, 320 px task, true 200% zoom task, and 2x text task. Additional screenshots capture failures, originals, changed state or persistence findings. Screenshots must show actual tested UI; source/style assertions are supporting evidence only.

If an unavailable feature blocks an expected journey, I will record where the normal UI leads, what is missing, and the exact resulting task cost. I will not implement that feature or manually rewrite storage to turn the failure into a pass.

## Source evidence and UX evidence remain separate

Two linked ledgers will be produced:

**UX ledger:** task, starting state, exact ordinary actions, observed rendered result, outcome, screenshot paths, severity and affected rubric subcriterion.

**Source/native-data ledger:** frozen source locator, launch/storage schema observations, native inventory before/after, export/import content, downloaded original characteristics, browser restart/offline facts and reproducible commands. Source can explain a UX failure or establish what was retained, but cannot establish that a task was pleasant, obvious or completed.

Each finding will carry one of these evidence states:
- Observed and reproduced.
- Observed once with a complete state/action record.
- Source-supported explanation of an observed result.
- Untested, with the specific missing observation and its effect on the claim.

The final report will distinguish a product failure from a runtime/environment interruption. Untested required gates remain open and cannot support a readiness pass.

## Evidence, severity and reproducibility

Severity:
- Blocking: lost/corrupt data, wrong business result, inaccessible critical task, or cannot reopen/continue work.
- Major: recurring workaround, substantial user uncertainty, or common input/viewport blocks a task branch.
- Minor: localized friction with a clear completion path.
- Craft: visual/interaction weakness that does not impair correctness or completion.

For each issue: record product/build, original state, steps, expected result, observed result, affected data, reproduction result and evidence files. Do not infer a broad failure from a single selector timeout. On an ambiguous test, inspect the rendered page and retry once with the observed accessible control or an ordinary manual-equivalent interaction.

Use one reviewer-authored harness only for mechanical actions, state capture and reproducibility. Do not import existing review assertions or ratings. Native reads may verify outcomes; they must not secretly complete user actions.

Keep disk use below 80%. Only inactive profiles owned by this review may be cleaned. All browser/server process ownership and cleanup actions are explicit. No Google search, login, CAPTCHA or external account operation.

## Phase boundary and deliverables

Phase 1 deliverables:
- PROTOCOL.md (this preregistration).
- PHASE1.md with the five independent scorecards, gate matrix, daily-use/world-class judgments, highest-impact findings and reproducible evidence references.
- Structured observed-results/native-data records and reviewer-authored scripts within owned paths.
- PHASE1-SEALED.md recording completion time, reviewed frozen source/fixtures, covered/untested checks and the fixed conclusions.

After sealing Phase 1, notify the coordinator and wait for Phase 2 authorization/location. Do not revise Phase 1 scores merely because the Skill describes a desirable process.

Phase 2 will separately evaluate the shipping Skill and all nine supplied upstream inputs for:
- Whether I would choose the shipping Skill alone to perform these five daily product-development jobs.
- Whether a person without design training can obtain world-class UX through it.
- Whether it enables autonomous, substantive improvement of an existing product.
- Which conclusions are supported by the actual product evidence and which need a fresh execution.

Phase 2 has a separate 100-point rubric: task-to-outcome guidance 25; native-data and working-product discipline 20; design judgment and accessible interaction 20; novice usability and autonomy 20; iterative improvement and evidence quality 15. The same 0–4 anchors apply. Upstream count and instruction volume earn no automatic credit. The review will state an independent score and willingness judgment.

## Initial status

Protocol written before runtime work. Awaiting runtime-go, neutral frozen source and fixture locations. No product or shipping/upstream Skill has been opened.
