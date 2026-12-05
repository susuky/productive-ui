# Independent operated review — Squoosh and editable architecture diagram

## Decision

**Squoosh: 92/100. Diagram: 91/100. I would use both for real work. Neither reaches world-class quality across the entire operated scope.** These are the unchanged scores frozen in [first-verdict.md](first-verdict.md), before skill, source or builder notes were opened.

The useful result is substantial. Squoosh preserves the image-compression engine while making the image and download state easier to manage across desktop and phones. The diagram communicates the required system, supplies actual native editable objects and a usable README SVG, and gives phone readers a readable explanation. The remaining issues are specific: Squoosh's short-screen footer clips at 200% text; diagram edge annotations stay at their original coordinates when the connected service moves.

## Scores

| Criterion | Weight | Squoosh | Diagram |
|---|---:|---:|---:|
| Craft | 20 | 18 | 18 |
| Hierarchy / readability | 20 | 18 | 17 |
| Task completion | 20 | 20 | 19 |
| Interaction / editability | 15 | 15 | 13 |
| Adaptation | 15 | 11 | 15 |
| Preservation | 10 | 10 | 9 |
| **Total** | **100** | **92** | **91** |

Detailed point deductions are fixed in the first verdict and mirrored in [criterion-ledger.json](criterion-ledger.json). The typography and compositional deductions are review judgments. Geometry, downloads, arrow bindings and browser behavior are operated observations.

## What I actually completed

### Squoosh: real compression, responsive editing and offline work

I started from **Large photo**, using the rendered controls without source knowledge. At 1440×900, the initial whole-image view is immediately useful. Resize width 800 produces height 536 with aspect ratio maintained. MozJPEG quality 64 was entered through the numeric field, and actual downloads from the UI produced:

| Output | Dimensions | Bytes |
|---|---|---:|
| JPEG | 800×536 | 46,833 |
| WebP | 800×536 | 55,666 |
| AVIF | 800×536 | 35,484 |

These are output records, not a matched-quality codec ranking. The files are in [downloads](downloads/).

I then zoomed twice to 33%, panned the image with the pointer, and changed from desktop to 390×640. The deliberate zoom stayed at 33%; the changed framing remained deliberate. Explicit Fit returned to automatic framing. Fit remained useful through 320×568, 390×400 and 320×360. Comparison works with the pointer and keyboard: Home and End reach 0 and 100, ArrowRight increments the divider, and an actual pointer drag subsequently set it to 68.

The decisive offline test used a new harmless 960×640 image. After confirming an activated, controlling service worker, I put the context offline, performed a fresh reload, imported that image, and encoded all three formats:

| Offline output | Decoded dimensions | Bytes |
|---|---|---:|
| JPEG | 960×640 | 11,873 |
| WebP | 960×640 | 7,860 |
| AVIF | 960×640 | 4,752 |

The page reload, import, encoding and downloads all completed. [offline-decodes.json](offline-decodes.json) records the decoded results. No local page or console errors were recorded.

The key limitation is at **320×360 with actual 200% text**, applied independently of viewport size. The result typography grows while the short-screen footer retains its old footprint. The AVIF download target is 44px tall but starts at y=344.84; only approximately 15px remains inside a 360px viewport. The body/document cannot scroll vertically to reveal the remainder. A real download succeeded by clicking the visible strip, so the observed defect is clipped information and an undersized visible touch target. This is the most consequential remaining failure for the phone-comfort goal. At 390×640, enlarged text is much more usable, although the transient “Fitted” label overgrows its fixed control.

At normal text size, the 320×360 AVIF panel also gives its first visible control space to Lossless; Quality is lower in its internal scroll area. The layout preserves the image and download controls, but the most frequently adjusted setting could lead this compact state more effectively.

Evidence: [desktop photo](screens/squoosh-02-desktop-photo.png), [manual zoom on phone](screens/squoosh-08-mobile-pan-preserved.png), [short AVIF panel](screens/squoosh-13-short-settings-settled.png), [200% text, short phone](screens/squoosh-17-text200-320x360.png), [offline import](screens/squoosh-19-offline-import.png), [offline AVIF output](screens/squoosh-20-offline-avif-encoded.png).

### Diagram: correct system story and genuine native editing

The preview immediately presents a recognizable web/API core, separate metadata and original-file storage, and contrasting ingestion and question routes. Google sign-in, queue/worker parsing, PDF reads, page-aware indexing, selected-document retrieval and LLM answers with source links are all present. The original PDF and source pages share the paper symbol while retaining distinct labels.

The path controls work, including keyboard Enter. Actual-size/Fit works. On phones, the browser preview changes to a readable sequence rather than tiny scaled geometry. Overview, Upload and Question each present meaningful content. The requested widths/heights all avoid horizontal overflow; independent 200% text enlargement also reflows into a readable scrolling page.

I downloaded the actual **80,924-byte .excalidraw** and **14,751-byte SVG** from the preview. The SVG was independently rendered at 900px image width to judge README use. Its relationships and service titles remain understandable, though some smaller connector annotations demand close reading. The native file has 87 real elements, including service groups and bound connectors.

I opened the real native file at https://excalidraw.com/ in fresh browser contexts. I changed **Worker → Parse worker**, moved the whole group **+80,+30**, saved an actual .excalidraw download, opened that downloaded file in another fresh context, and used native Fit. The label and position survived. The consume, read and indexing connectors remain meaningfully attached to the moved service.

The environment needed one explicit adaptation. Native headless Chromium's File System Access pickers produced no filechooser/download event. The unmodified site loaded HTTP 200, accepted a genuine file drop, and allowed edits. For the complete roundtrip I used a new context with only window.showOpenFilePicker and window.showSaveFilePicker omitted before page load, invoking Excalidraw's own ordinary file-input/download fallback. I repeated import and editing in that context; no scene data or app state was injected. All unsuccessful picker attempts remain recorded.

The remaining native edit problem is visible in the saved/reopened scene: **arrow annotations are free text**. Moving Worker reroutes its connectors, while “Index text by page” stays at the original location; the redirected line meets/crosses that annotation. A 1px move would barely expose this. The +80,+30 move changes routing enough to reveal it.

The main overview also leaves the final citation relationship partly to prose. LLM→Source pages is shown, but the reader's route back to the original object is not drawn as directly as the upload path. The mobile explanation makes the intended relationship clear.

Evidence: [original preview](screens/diagram-01-desktop-preview.png), [native edited group](screens/diagram-06-native-label-and-move.png), [actual native file reopened](screens/diagram-12-native-actual-file-reopened-fit.png), [phone reading view](screens/diagram-15-mobile.png), [200% text](screens/diagram-18-text200-320x360.png), [actual SVG at README width](screens/diagram-19-actual-svg-readme-width.png), [saved edited native file](downloads/document-reader-native-edited.excalidraw).

## Reference calibration

**Before the score freeze**, I used the live https://squoosh.app/ as a runtime reference, loading its built-in photograph and viewing desktop and 390×640 editor states. The original's immediate 100% crop is a strong inspection surface but requires framing work. The delivered Fit behavior, named sample controls and more legible output emphasis improve this task. I did not claim full upstream codec or offline coverage; those deeper operated checks belong to the delivered artifact. Initial upstream sample loading exceeded the first screenshot wait; both early and settled views are retained.

**After the score freeze**, I inspected the official [C4 container example](https://c4model.com/diagrams/container), including its [actual diagram image](https://c4model.com/images/examples/Containers.png). This is visual/reference documentation, not an operated app. It reinforces explicit system boundaries, responsibilities and directional labels. The delivered diagram offers a calmer reading surface and much better phone presentation for this particular novice brief; the C4 example is more explicit about several communication roles. This inspection did not change the frozen scores.

The native Excalidraw site is runtime evidence for editability, not a competitor architecture composition.

## Can an ordinary non-designer request with this skill produce this result?

**The diagram is good evidence of that workflow. Squoosh is strong evidence of iterative refinement and repair.**

After freezing my verdict, I read the current Productive UI skill plus its diagrams, refinement and quality-frontier references. They ask the agent to own composition and implementation; derive the person, goal, first action and things to preserve; compare consequential alternatives; use real outputs; keep chosen pan/zoom; enlarge actual text; and perform a cold operated review. These are practical instructions that can turn a plain request into design decisions without asking a novice to manage typography, palettes or layout vocabulary.

The diagram's exact task is an ordinary-language feature description ending with “I have no design background; choose the composition and visual style.” Its registration identifies an ordinary-request forward task and records that no prior implementation or review was provided. The frozen input SKILL.md, diagrams.md, refinement.md and quality-frontier.md are text-identical to the current files. The implementation notes record a self-chosen visual thesis, two composition alternatives, a C4 reference, and concrete repairs found during its own browser/native inspection.

The builder notes report the first complete file set at **9m36s**, first inspected usable output at **24m58s**, and native roundtrip proof shortly afterward. These are reported build timings, separate from my independently recorded review actions. The agent made meaningful design decisions autonomously: one API as the center, separate teal/violet routes, matched paper symbols, an external-model boundary, native groups/bindings, and a phone reading view.

Squoosh's current delivery has a different provenance. The iteration-8 task explicitly asks to repair earlier operated findings: feedback overlap, phone target size and Resize state across breakpoints. Its README describes six changed source files and validation of those targeted repairs. The broad Fit improvement predates that task, and the current skill's quality-frontier chapter contains a worked Squoosh/Fit example. Thus the artifact supports successful feedback-informed improvement and preserves earlier gains; its present quality has a multi-iteration lineage.

The skill transfers well to tasks where the important object, core action and preserved state can be made concrete. The observed diagram shows the agent can choose a credible composition from a novice brief. The observed Squoosh shows it can retain a mature product's identity while improving specific recurring work. Evidence for unrelated, unseen categories is less direct: these runs include a known mature-product example and a carefully documented diagram task, with no matched skill-off run here. The practical implication is to keep the skill's autonomous brief/alternatives/operation loop, and judge new categories by their own completed tasks.

Two verification details deserve stronger emphasis in the skill's application:

1. **Enlarged text must reach the most constrained active state.** A 390px-wide text check did not expose the 320×360 footer clipping.
2. **Native editing must change geometry materially.** The builder's recorded Worker move was x=1010→1011. My +80,+30 move preserved endpoint bindings but exposed detached annotation placement.

These findings are reproducible extensions of the actual task, and both have concrete small fixes.

## Process integrity and delivery

The first verdict was frozen before reading any skill or build notes. I never opened prior reviewer directories. The later files read and runtime adaptations are enumerated in [provenance.json](provenance.json). All failed attempts, including harness/network/selector failures, are preserved; they are separated from artifact findings in [failed-attempts.json](failed-attempts.json). No app source was changed during this review, and no staging, commits or global checker were run.

[raw-actions.ndjson](raw-actions.ndjson) retains the executed browser actions and results. Screenshots, actual downloads and browser traces remain under this review directory. The final criterion scores stay **92 and 91**.
