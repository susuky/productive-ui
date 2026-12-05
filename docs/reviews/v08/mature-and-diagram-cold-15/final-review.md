# Independent review 15: mature compressor and editable architecture

## Product verdict

| Product operated in Phase1 | Score | Would I use it? | World-class in the operated scope? |
| --- | ---: | --- | --- |
| Squoosh iteration 10, port 5934 | **94/100** | **Yes** | **No** |
| Document Reader diagram refinement 2 | **96/100** | **Yes** | **Yes** |

The scores and product judgments were frozen before reading the Skill, source code, study briefs, or generation records. The detailed ten-criterion evaluation remains in [first-verdict.md](first-verdict.md) and [criterion-ledger.json](criterion-ledger.json). Phase2 leaves those judgments unchanged.

The compressor completes my daily compression task. My own 1800 × 1200 PNG became a 48,004-byte, 900 × 600 WebP at quality 65 and effort 4. A transparent mobile fixture produced a 480 × 360 RGBA WebP whose corner retained alpha 0. Manual 100% zoom, pan, a 35% comparison divider, Pixelated preview and Light background survived closing and reopening Edit. Actual downloads also worked at 390, 320, a short viewport, and enlarged text. The public official Squoosh produced the same 48,004-byte output with the same source image and final settings.

Two defects keep the complete operated compressor experience below my world-class threshold. The Close image X nearly disappears against the white checkerboard in Light mode. With true 2× text enlargement, the toolbar, View options menu and settings have clipped content. The width input reached x = 401 in a 390 px viewport. These consequences affect ordinary use for someone who needs larger text, even though the actual compression pipeline completes successfully. Evidence and precise repairs are in the frozen ledger.

The diagram completes a small technical-document task with unusually little friction: understand two flows, read them on a phone, download an SVG for a README, and maintain an editable file. I downloaded the actual SVG and rendered it through a relative path in my own README preview. In the official Excalidraw editor, I opened the actual native download, changed Worker to PDF extractor, moved Google by +80/−20, downloaded the saved file, and reopened that download in a fresh browser context. Both versions contained 79 elements; the changed text, group position and bound connector survived. This is an artifact I would use with a team.

Its remaining friction is modest within that task: the repeated API, app and index instances need clearer visual identification as the same services, and the Excalidraw download relies on knowing how to reach the external editor. I regard the operated artifact as world-class for this small architecture explanation and native-maintenance workflow. The 96 score records those two specific deductions rather than implying perfection.

## Phase2 answers

### Would I uninstall all nine listed skills and install only Productive UI?

**「是否願意卸載使用者列出的全部九個 skills，只安裝 Productive UI？」No.**

**Would I make Productive UI my daily, single UI/UX entry point? Yes.**

My default work would begin with Productive UI. It owns decisions a user without design training needs help with: the job to complete, the information to recognize together, the first useful action, visual direction, state continuity, responsive behavior, and the delivered artifact. The operated products show the value of connecting those decisions to real usage and working output.

I would keep access to specialist sources. Modern Web Guidance offers targeted browser-platform guidance and compatibility data. Stitch Skills supports Stitch's own design and code-transfer workflows. Apple Design Skill supplies a focused HIG-based platform review. The other repositories provide distinct craft, art-direction, reference-library or publication-diagram workflows that I may want for a particular job. Those are concrete reasons to retain them while using Productive UI as the daily entry point.

I read the current official README content for all nine after the freeze. The source-based comparison and exact access scope are in [official-source-comparison.md](official-source-comparison.md). No alternative skill was installed or used to build the candidates, and no ranking of their generated-product quality was made.

Productive UI's current method is well suited to integrated work. Its local-fix rule lets an agent preserve an established visual system and make the necessary repair. Its diagram guidance treats a native editable artifact as part of the deliverable. The remaining compressor defects also show where execution requires more specific observation: the complete enlarged controls and the open menu must actually be inspected and operated.

Sources: [Skill](../../../../skills/productive-ui/SKILL.md), [Refinement](../../../../skills/productive-ui/references/refinement.md), [Frontend engineering](../../../../skills/productive-ui/references/frontend-engineering.md), [Diagrams](../../../../skills/productive-ui/references/diagrams.md).

### Can a person without design training give an ordinary request and get world-class UI/UX on the first delivery?

**The runs support a strong, usable first delivery. I would not publish a claim of reliable first-delivery world-class quality from these records.**

The original diagram case directly represents an ordinary user without design training. Its [TASK](../../../studies/editable-diagram/current-input/TASK.md) supplies the document-reading system facts and asks the agent to choose composition and style. Its [registration](../../../studies/editable-diagram/current-input/registration.json) identifies an ordinary-request forward task, records the input Skill snapshot, and says no prior implementation or review was provided.

The original builder's [run notes](../../../studies/editable-diagram/current-input/output/implementation-notes.md) record a first complete file set after 9 minutes 36 seconds and an inspected output freeze after 24 minutes 58 seconds. They describe alternative compositions, an official C4 reference, repaired native text widths, and repaired download markup. Those timings and observations come from that builder's record.

After freezing my product verdict, I opened the original preview, downloaded its SVG, and rendered it at an actual 680 px README width. Its 1320 px source makes 16 px relation text display at about 8.24 px, and some 13 px secondary labels display at about 6.70 px. The original is coherent, but that ordinary embedded reading size is visibly uncomfortable. My direct Phase2 evidence is [phase2-original-readme-680.png](../../../../evidence/v08/mature-and-diagram-cold-15/phase2-original-readme-680.png).

The original native verification moved Worker from x = 1010 to x = 1011. That records a saved coordinate change with very little demand on connector rerouting. The later [refinement 1 TASK](../../../studies/editable-diagram/refinement-1/TASK.md) explicitly requests meaningful +80/+30 movement and native bound annotations. [Refinement 2 TASK](../../../studies/editable-diagram/refinement-2/TASK.md) targets 680 px legibility, long return routes and the clipped first native-editor view. Its [run record](../../../studies/editable-diagram/refinement-2/README.md) describes the two-view composition, larger text at 680 px, and a physically smaller native scene.

My 96/100 verdict belongs to refinement 2. The historical chain demonstrates novice-friendly creation followed by effective, evidence-driven refinement. The final artifact incorporates two rounds of specific feedback.

Squoosh is an applied mature-product study. The [original study](../../../studies/squoosh/README.md) describes direct implementation on an existing upstream tool. Its identity, assets, codec pipeline and substantial interaction design already existed. [Iteration 10 TASK](../../../studies/squoosh/v08/iteration-10/TASK.md) is a precise feedback request about stale downloads and input recovery. Its 94/100 result measures the operated mature product after that work.

### Is there direct evidence of autonomous improvement while preserving entered work?

**Yes for useful adjacent improvement and working-state continuity. The source of each result matters.**

The [v08 study](../../../studies/squoosh/v08/README.md) describes an adjacent problem discovered after adding Fit: an image that had been fitted stopped fitting when the viewport became a phone. The next change made Fit an explicit mode, recomputed framing while that mode was selected, and respected manual zoom and pan. This is a useful new improvement discovered from the preceding work.

My own replay directly confirms continuity in the current compressor. I uploaded my own image, altered output settings, set manual 100%, positioned the comparison divider at 35%, panned, changed preview options, and opened and closed Edit. The controls and comparison position remained consistent; the download remained 900 × 600 at quality 65. See [desktop-continuity.json](../../../../evidence/v08/mature-and-diagram-cold-15/desktop-continuity.json) and the corresponding before/after screenshots.

The [iteration 10 run record](../../../studies/squoosh/v08/iteration-10/README.md) also reports that a failed replacement retained the previous valid image and manual camera, and that a subsequent valid selection cleared the error. Those are the earlier implementer's recorded tests. My Phase1 used normal selections and settled downloads; its direct observations cover that narrower interaction sequence.

For the diagram, my native file roundtrip directly proves that edits to the delivered file survive saving and reopening. The renamed component and meaningful movement are visible in [native-reopened.png](../../../../evidence/v08/mature-and-diagram-cold-15/native-reopened.png), with saved-file changes recorded in [native-roundtrip-changes.json](../../../../evidence/v08/mature-and-diagram-cold-15/native-roundtrip-changes.json).

The evidence therefore supports three concrete outcomes: a useful adjacent improvement in a mature tool; preservation of my active compressor settings and view; and preservation of actual native diagram edits across a file roundtrip. Iteration 10 and refinement 2 followed explicit feedback. The next candidates from this review are also feedback-informed corrections.

## The most useful method finding

The iteration 10 [text-enlargement proof](../../../studies/squoosh/v08/iteration-10/text-enlargement-keyboard-proof.json) reports a 32 px Quality input, its geometry, and zero page overflow. Its enlargement targeted direct text parents and controls. My probe first captured every existing element's computed font size, including the root, then assigned each its own absolute doubled pixel size. It opened and inspected Resize and View options.

The document still had zero horizontal scroll overflow while controls were clipped. A hidden overflow boundary can produce exactly that result. The correction is to measure and use the actual required surfaces: the complete input, selected format, completion action, and opened menu. Record both the clipped visible region and sampled pointer reachability, then complete the task with those controls.

This is a test-selection problem with a concrete implementation consequence. Flexible tracks, intrinsic minimum sizing, wrapping and bounded menus need to be exercised in the expanded state. The current [frontend chapter](../../../../skills/productive-ui/references/frontend-engineering.md) already directs the agent toward independent text enlargement and resilient layouts. The missing proof was the enlarged complete working state.

## Source and operation ledger

| Evidence | Origin | What I actually did |
| --- | --- | --- |
| Squoosh iteration 10 | Existing Squoosh plus recorded refinements | Phase1 desktop/mobile compression with my images; settings, comparison and view continuity; actual downloads; true 2× text |
| Diagram refinement 2 | Ordinary original request plus refinements 1 and 2 | Phase1 reading and path selection; both downloads; README rendering; official native edit, move, save, download and fresh-context reopen |
| Original diagram current-input | Registered ordinary-request forward task | Phase2 read TASK, registration and run notes; opened the preview; downloaded the original SVG and rendered it at 680 px |
| Original Squoosh and v08 | Direct applied-product studies | Phase2 read the brief, source attribution and recorded Fit/continuity results |
| Iteration 10 and refinement 2 TASKs/records | Feedback-informed implementation | Phase2 read authorized prompts, implementation records and specified evidence |
| Current Skill and six reference chapters | Current method | Read the complete core plus diagrams, refinement, quality-frontier, frontend-engineering, platforms and evaluation |
| [Official Squoosh](https://squoosh.app/) | Public official product | Operated the same own image, format, resize, quality and effort; downloaded the final 48,004-byte output |
| [Official Excalidraw](https://excalidraw.com/) | Public official native editor | Imported the actual file; changed text and position; saved, downloaded and reopened it |
| Nine alternative skills | Their current official repository READMEs | Phase2 source-based capability comparison; no generated-product benchmark |

The original input Skill snapshot differs from the current Skill text. The historical run is assessed through its own input and record. Current method wording is assessed as the current method.

## Provenance and corrections

The actual Phase1 freeze completed at 04:41:48 UTC on 2026-12-05. Phase2 began at 04:42:42 UTC. The earlier 04:40:30 label in the initially prepared metadata was a planning label; the [timestamp addendum](phase1-provenance-addendum.json) records the actual write times without changing the frozen judgments.

Phase1 did not call task_get, task_events, workspace_info or work_on_project. Tool responses contained this reviewer's own process output and paths. A parent message mentioned a commit and push status late in Phase1; it supplied no product score or finding. In Phase2, the authorized refinement TASKs and READMEs contained references to older review scores. I did not open those review folders or adjust the frozen scores.

The evidence preserves probe failures and their correction. These include a desktop-only mismatch for a mobile menu locator, a custom checkbox overlay, an incorrect preview URL, initial native file-dialog automation failures, and a screenshot taken before a path-highlight transition settled. The completed native roundtrip used Chrome with the FileSystemAccessLocal feature disabled so the official editor used its ordinary file chooser/download route. No product state or downloaded scene was injected to simulate the edit.

The public Squoosh comparison initially changed Effort when the script intended Quality. I inspected the displayed fields, corrected them to effort 4 and quality 65, and downloaded again. The final comparison uses that corrected file. The complete method and exposure record remain in [provenance.json](provenance.json), the addendum, and the raw session log.

## Follow-up candidates

After Phase2 conclusions were sent to the parent, the parent authorized separate candidates:

- [Squoosh iteration 11](../../../studies/squoosh/v08/iteration-11/): fix true 2× control clipping and the Light-mode close icon.
- [Diagram refinement 3](../../../studies/editable-diagram/refinement-3/): identify the repeated services within the existing diagram heading and provide a compact download/editor handoff at the existing Excalidraw entry.

These are repairs informed by this review. They preserve iteration 10, refinement 2 and the Phase1 score files. Their own source, matched evidence and verification records belong with each candidate.
