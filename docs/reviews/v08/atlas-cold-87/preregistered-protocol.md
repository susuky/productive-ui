# Atlas cold review 87 — preregistration

Frozen before opening the submitted UI. Date: 2026-12-06 UTC.
Reviewer task: e60441ca10004d629f9d087e0a990178.
Status: PREREGISTRATION FROZEN. Phase 1 findings will be written separately.

## Scope and blindness

The only eligible UI build is `.artifacts/atlas-evolution-85/dist-integrated-actual`, opened only after root sends READY. Before freezing Phase 1, the reviewer reads no Productive UI skill, README, prior reviews, other agents' commentary, competitor material, or implementation source. Allowed preparation: c4/webcodex-tasks, workspace_info/AGENTS, runtime launch instructions, and anonymous native input data. Build source is not used to discover user workflows.

Owned locations: `.artifacts/atlas-cold-87`, `docs/reviews/v08/atlas-cold-87`, `evidence/v08/atlas-cold-87`; own runtime/profile and ports 23587–23590. Actual training-atlas source, database, configuration and backend are untouched. No commit. No hashes, checksums, fingerprints, or integrity machinery. Shared dependencies/assets are reused. Root filesystem must remain below 80%; observed initial usage is 77%. Port 19544 is preserved.

## Four answers required

1. Is first-impression visual quality excellent, good, ordinary, or poor? Cite the first untouched desktop and phone captures.
2. Would I choose to use it daily for the observed job? Give a direct yes/no with the decisive observed friction.
3. Does the delivered UI meet world-class quality? A yes requires at least 95/100, no unresolved severe primary-workflow failure, and coherent performance under every required viewport/font condition. Scores are never adjusted to meet a target.
4. Can a person without design training succeed by using the delivered result? Assess visible navigation, controls, feedback and recovery; identify specific observed points where prior knowledge is required.

Phase 2 separately evaluates whether installing only the skill is compelling and whether its claims have evidence. Phase 1 scores cannot be revised in response to skill text or competitor comparisons.

## Fixed score: 100 points

| Dimension | Points | Full-credit condition |
| --- | ---: | --- |
| Visual craft and reading comfort | 20 | Clear typographic hierarchy, deliberate proportions, legible density, refined spacing/color, and coherent component states on first desktop/phone views. Decorative attractiveness cannot compensate for unreadable content. |
| Discoverability and novice task clarity | 15 | Main work and record location are identifiable without documentation; visible labels predict effects; secondary controls do not consume a redundant row; error, empty, edit, saved and recovery states explain the user's next action. |
| Native core-workflow execution | 25 | Real multilingual long-form records can be opened, edited in the middle, undone/redone, saved, reloaded, and revisited through visible controls; keyboard editing, scrolling and focus behave predictably. |
| Responsive layout and text enlargement | 25 | At 1440×960, 390×844, 320×568 and 390×480, both normal and actual 2× computed non-root font sizes retain readable content, reachable controls, useful work area and a coherent flow without concealed truncation or false viewport scaling. |
| Data continuity and offline return | 15 | Native export downloads real data; a brand-new isolated runtime imports it through visible native UI; re-export preserves every field/value and record; a whole-browser cold restart loads the first target navigation offline and makes stored work usable. |

Deductions are assigned once to the dominant dimension to avoid counting the same defect repeatedly. Every concrete deduction includes screenshot path(s), exact native operation/reproduction, impact, severity and points lost. Repeated consequences of one cause are grouped. A blocker loses the portion of its category associated with the blocked requirement; unrelated points remain assessable.

Interpretation: 95–100 world-class for the tested job; 85–94 strong but with consequential unfinished detail; 70–84 usable with material friction; 50–69 recurring task failure or heavy friction; below 50 unsuccessful for the tested job. First-impression craft can differ from overall score.

## Native operation protocol

- Start a new isolated runtime and fresh browser profile; do not inject application state or call application APIs.
- Take untouched initial desktop and phone captures before exploratory editing.
- Find the actual primary navigation, data location, edit/save, import and export controls by their user-visible labels and DOM accessibility names.
- Use real native mouse/keyboard interactions. DOM inspection is restricted to observable labels, accessibility roles, computed presentation metrics, focus and geometry. Do not inspect framework internals or compiled logic.
- Use anonymous complete native data if provided. Add long Traditional Chinese, English and Japanese content plus punctuation, emoji, paragraphs and a long unbroken identifier using visible controls. Preserve original data and record coverage.
- Open a long record and scroll its editor to the middle. Move the native caret there, insert a unique multilingual phrase, press native Undo and Redo, verify text after each action, save via the visible control, reload, reopen and verify exact surviving text.
- Export through the actual native control and retain the downloaded file.
- Create a second entirely new runtime data store and browser profile at a separate owned port. Import the downloaded file through the actual visible import control/file picker. Re-export through the native export control and compare parsed record/field/value content recursively, reporting any explicit, user-visible import normalization. This comparison is semantic and creates no integrity mechanism.
- For cold offline: first complete an online visit so offline resources may be installed; close the entire browser process. Reopen the same persistent profile into about:blank, set the context/browser offline before the first navigation to the app, navigate, and complete a stored-data task. Closing only a page or context while retaining the browser does not count.
- Capture both success and failure states. Do not use CSS hiding, overflow clipping, text masking, DOM removal, reduced root font size, modified native appearance, browser zoom or fake viewport scaling to pass.

## Viewport/font matrix

Required CSS pixel sizes: desktop 1440×960, phone 390×844, narrow 320×568, short 390×480. Device scale factor remains 1; browser zoom remains 1; root computed font size remains 16px. Capture normal and true 2× text at every size on representative work surfaces, including a long-record editing surface.

For each 2× run, record every non-root element's computed font size at the same state with normal styling before setting its exact doubled pixel value. Read computed sizes again and confirm the ratio is 2 for all tested non-root text/controls; confirm root remains 16 and zoom/visual viewport scale remain 1. Preserve original native `appearance` and record it. Recompute from restored normal styles after dynamic controls enter the document. Never multiply inherited sizes cumulatively.

At each state inspect and operate: page/panel scrolling, navigation, primary action, edit field, save/cancel, keyboard focus visibility, lower content and mobile control access. An offscreen item passes only if normal scrolling or visible native navigation reaches it. Horizontal document overflow, unreadable collisions, clipped labels, unscrollable editor content, sticky overlays covering work, or hidden action areas are recorded with actual screenshots and operations.

## Evidence and phase freeze

Keep a chronological action log, environment/runtime launch record, screenshots, observed DOM/geometry/font checks, native export/import artifacts, and score deductions under the owned paths. Record screen, state, viewport and font condition in filenames and findings. Freeze `phase1-score.md` and `phase1-score.json` before requesting Phase 2. Send root the frozen score and evidence paths. Read the Productive UI skill and 9 competitors only after explicit Phase 2 authorization. Phase 2 is a separate document.

## Cleanup and continuation

Observe the same WebCodex job/process after a pause; never restart an unknown live command. Stop only this review's browser/server processes and remove disposable own runtime/profile when evidence is complete, preserving the evidence and exported native data. Preserve port 19544 and other agents' files/processes.
