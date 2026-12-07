# Kanso evolution126 — implementation and native proof

## Result and scope

The candidate is frozen at **2026-12-07 00:40:26 UTC**, build08. Twelve frontend files are supplied as exact preimages, frozen source, a precise manifest and a unified patch. `npm run build` completed with exit 0, including `tsc -b` and the Vite production build. The self-contained frozen distribution is `.artifacts/kanso-evolution-126/dist-frozen` (67,250,698 bytes).

The complete original cold118 workspace was imported through the existing native importer into matched baseline and candidate runtimes. After the entire browser and both owned runtimes were shut down, a new browser context was offline before its first navigation. It then produced an actual complete native ZIP. That ZIP contains the current offline edit. A fresh original native runtime imported it successfully: all four complete bodies, four document binaries, eight version binaries, two attachment byte sequences, hierarchy, links, aliases and display preference survived. The separate media/relation/OCR workspace also survived a second fresh native transfer.

The independent cold118 assessment remains **8.89/10; first look 8.3; daily Yes; world class No**. It has not been altered or replaced with an implementation score. Its final stylesheet-based 2× test corrected an earlier inline-style measurement artifact: **desktop list overlap is not a final cold118 deduction**. This correction is retained throughout this handoff.

## Exact input and environment

Input: `evidence/v08/kanso-cold-118/pre-cold-workspace.zip`, the final original workspace with six versions. Original authored fixture data: `.artifacts/kanso-cold-118/fixture-data.json`. The native archive contains one workspace, three notebooks, four notes, two explicit links, seven aliases, six versions and two 5,661-byte PNG attachments. The authored multilingual bodies were not replaced with shortened marker fixtures. Original note titles, IDs, order, timestamps and complete strings were used.

The baseline was the published actual build `.artifacts/kanso-evolution-113/dist-integrated-actual`. Both builds used the unchanged actual backend through the neutral cold118 launcher, `seed:false`, and empty owned data directories. Baseline used ports 24256/24257; candidate used 24258/24259. Fresh transfers reused these owned ports only after the prior owners stopped. Shared 19544 was not restarted. Candidate source and dependencies were reused through symlinks except for the twelve frontend overrides. No actual-project source, backend, database, environment, configuration or Git mutation was performed by this agent. Every existing modified-file preimage still matched the actual frontend byte for byte at the freeze timestamp; new candidate paths were absent from the actual project.

## Design decision: A, B and the final first note

The shipping Productive UI Skill supplied the workflow. Its art-direction, typography, reference and operated-proof guidance were applied without installing a competing Skill or comparing models.

Two materially different compositions were rendered with the same native content:

| Composition | Operated evidence | Decision |
| --- | --- | --- |
| A: full-height native tree and list beside the manuscript | `composition-a-populated-three-panes-1440.png`, `composition-a-populated-390.png`, `composition-a-empty-1440.png`, `composition-a-empty-390.png` | Retained. The tree, notebook grouping and selection remain available while the writing object carries the main typographic emphasis. |
| B: tree and list stacked within one left column, broad manuscript on the right | `composition-b-populated-1440-refined.png`, `composition-b-populated-390.png`, `composition-b-empty-1440.png`, `composition-b-empty-390.png` | Rejected. Splitting navigation vertically reduced visible hierarchy without a corresponding writing benefit. The earlier clipped B render remains as `composition-b-populated-1440.png`. |

A's first empty paper was about 620px high and did too little. The final empty surface is an actual title draft with the placeholder **第一篇筆記** and the existing native create action. Typing creates no note. Enter or **開始書寫** creates the first note, and the body receives focus after the native opening state finishes. The test observed counts 0 before typing, 0 while typing and 1 after submission; the full multilingual body was identical after Save and Reload. No sample note, filler panel or additional explanatory row was added.

The final writing surface uses a serif title, a restrained paper tone and a single reading edge. The selected title is fully readable in the manuscript and navigation; the top identity shows the notebook path instead of another dominant copy of the selected note title. The original theme controls remain functional, including the operated dark theme.

Final first-view images: `frozen-first-note-1440.png`, `frozen-first-note-390.png`, `frozen-first-view-populated-1440.png`, `frozen-first-view-populated-390.png`. `final-populated-*` and `build03-title-navigation-*` include restored reading positions and are retained as reading/navigation evidence; they should not be described as top-of-document first looks.

### Reference credit

The relevant operated reference was Oil UI's **Minutes**, discovered through the shipping Skill: [gallery page](https://ui.oiloil.org/en/works/minutes/) and [live source view](https://oil-ui-gallery.vercel.app/works/minutes/live/index.html?state=source). The source-selection control was operated, and both desktop and mobile screens were inspected. Evidence: `reference-minutes-live-desktop.png`, `reference-minutes-note-source.png`, `reference-minutes-mobile.png`, `reference-operation.json`. The useful behavior was a clear reading object with contextual source access. No reference assets or source code were copied.

## Every actual cold118 deduction

| Cold118 deduction | Implemented behavior | Operated proof |
| --- | --- | --- |
| Coherent but generic first view; unfinished secondary forms | A/B composition study, stronger manuscript hierarchy, functional first-note title entry, localized media chooser and a fully styled contextual relation form | Composition images, final first-view images, `first-note-native-final-proof.json`, `frozen-relation-*` |
| Repeated truncation of long notebook/note names | Full wrapping in tree, list, list heading and note switcher; variable tree-row measurement; top identity uses notebook context | `build03-title-navigation-geometry`, `build03-title-navigation-1440-2x-reach.json`, matched matrix and final first views |
| Mobile navigation disappears during editing | Existing workspace-menu entry stays in the same header while editing; native tree and routes remain available | `build03-mobile-stable-navigation.png`, `mobile-route-return.json`, mobile matrix |
| Ordinary image opens a large all-purpose form | Localized file chooser inserts the native image immediately; URL/search and filename/caption/size/alignment remain in natural expansions | `image-direct-chooser-*`, `media-common-native.json`, `media-adjustments-native.json`, `frozen-image-url-native.json` |
| Explicit knowledge relation requires menu plus a separate panel | Existing formatting toolbar and slash context open the original native relation form directly; target receives initial focus | `native-contextual-relation.json`, `frozen-relation-focus-layout.json`, fresh feature transfer |
| Full ZIP refused after a complete offline download and cold return | Full download also caches a native archive; normal online events refresh it; offline export overlays current local note state and emits the existing native format | Cold shutdown/first-navigation records, current offline ZIP, complete comparisons below |
| Authored display name omitted from ZIP | `kanso-name` is saved through the existing portable settings contract as `settings.displayName`, then applied after native import | `fresh-display-preference-native.json`, `fresh-imported-display-name.png` |
| 390×480 true-2× Markdown settings button overflow | Intrinsic settings-tools columns grow/reflow while preserving complete labels and font size | `candidate-settings-short-2x.png`; button clientWidth and scrollWidth both 288px |
| OCR feedback exposes server installation details | Successful image import remains visible; product feedback explains that text recognition is unavailable and retains retry/manual-note routes | `ocr-import-retry-native.json`, OCR outcome images and fresh OCR image proof |

Image upload used the original PNG bytes. Its native image count was 1→2→1→2→2 for initial, insert, Undo, Redo and Reload. A filename, full multilingual caption, width 480 and center alignment were saved and reloaded, with all attachment bytes unchanged. URL insertion was also operated and undone. The Unsplash search field retained the encoded external search link. The relation test created a new native `supports` relation from the writing note to the Kyoto note, retained the original two link IDs, and restored it through the original importer.

## Matched native and responsive evidence

The initial original-to-baseline and original-to-candidate comparisons enumerate every field and ZIP entry before classifying differences. Each had exactly four manifest differences: two attachment physical paths, export time and source origin. All four document binaries and six version binaries were equal; each logical attachment was exactly 5,661 bytes. Two portable Markdown files changed only their relative attachment references to the importer-generated physical filenames; all other portable files were byte-identical. The raw entry-name sequence and Markdown diffs are retained in `native-portable-file-differences.json`.

Both builds received the same actual middle edit in note 3. The original 6,126-character rendered body became 6,153 characters. Undo restored the complete previous body, Redo restored the edited body, and Save/Reload preserved it exactly. Full original UI reads covered all four notes, including the original native child-page context and images. The UI body lengths at the imported starting point were 6,601 / 6,372 / 6,126 / 0; the original authored rich content and native structures are retained in the input archive.

The **16-case matched responsive matrix belongs to build02**: baseline/candidate × 1440×960, 390×844, 320×568 and 390×480 × normal/true-2× text. Each element's own computed baseline font and finite line height were recorded before applying an adopted stylesheet. Root font remained 16px and zoom remained 1. `normal`/unknown line heights were recorded separately. Every 2× case had zero font-size or finite-line-height scaling errors, and actual native middle editing/Undo remained operational. All cases preserved the full body and had no page-width overflow. Candidate title-height clipping was absent in all eight cases.

Subsequent source-specific follow-ups are labelled separately: build03 wraps list headings and reserves tree actions; build06 verifies the final first-note create/focus flow; build07/08 complete the direct relation form and target focus. The final build08 provides the cold-offline/fresh-native proof, final first views, relation 2× actions, URL insertion and theme operation. These follow-ups are not presented as another complete 16-case matrix.

The manuscript's measured desktop editor width was 761px with scrollWidth 761px; its mobile width was 344px with scrollWidth 344px. The document and page did not overflow horizontally. Complete text wraps at the normal 17px reading size. No text shrinking was used to repair geometry.

## Offline archive contract and complete cold transfer

The first cache is created by the existing **完整工作區** download flow, without requiring a prior manual export. The captured pre-download state had no native archive cache. The completed pack contained 783/783 resources. An ordinary online middle edit and Save automatically refreshed the native archive. The normal refresh debounce is 1,800ms; request/timestamp evidence is in `native-cache-automatic-update.json`. Immediately before shutdown, the final cached archive and live native export differed only in `exported_at`.

The offline exporter begins with that complete native ZIP. It preserves existing relationships, aliases, notebooks, versions, attachment binaries and the other native records. It combines the persisted native Yjs state with current local Yjs documents, pending note metadata, local new notes and child links, HTML drafts, pending personal-task changes and the current authored display preference. It regenerates the existing portable note files with native serializers. Unchanged document binaries and all version binaries remain byte-identical. Format `kanso-workspace`, version 3, and native fields remain unchanged. No checksum, hash, integrity sidecar or backend change was introduced.

The exporter requires a ready full-workspace pack and its native archive. Newly referenced attachments missing from that archive prevent a complete export and produce an actionable download message. Cached non-note records are taken from the most recently completed native snapshot. **Pending course drafts are not merged by this implementation**; course and agent records are retained from that snapshot. The original118 fixture contains no course/agent records. Automatic refresh is asynchronous; this proof establishes completeness against the explicitly captured pre-cold native snapshot plus the operated current offline note edit, not an untested atomic snapshot across every possible concurrent product mutation.

The cold test closed all owned browser processes and both owned runtimes. Ports 24256–24259 were confirmed closed. A new persistent browser context had `offline:true`, `navigator.onLine === false`, and `about:blank` before the first application navigation. Four full bodies and the original images read back exactly. A new 33-character middle insertion was typed while offline; Undo, Redo, Save and offline Reload all preserved their complete expected bodies. The resulting note 3 body is 6,212 characters, including both earlier matched/online edits and the new offline insertion.

The actual downloaded archive is `cold-offline-current-native.zip`, **87,304 bytes**. Relative to the cached native archive, every manifest field was compared. The only four differences were export time, the edited text at `notes[2].content.blocks[16].content[0].text`, `notes[2].updated_at` and `notes[2].list_updated_at`. The edited document binary and its portable note file changed as expected. All other document binaries, all eight version binaries and both original attachment byte sequences remained equal.

| Transfer | Complete native result | All enumerated manifest differences |
| --- | --- | --- |
| Current offline ZIP → fresh original importer | 1 workspace, 3 notebooks, 4 notes, 2 links, 7 aliases, 8 versions, 2 attachments; all four complete bodies exact; display name restored | Two attachment physical paths, export time, source origin |
| Media/relation/OCR ZIP → separate fresh original importer | 1 workspace, 3 notebooks, 5 notes, 3 links, 8 aliases, 8 versions, 4 attachments; all five document binaries and eight version binaries exact | Four attachment physical paths, export time, source origin |

`native-document-version-bytes.json` lists every document/version binary and its direct byte comparison. All six original118 version binaries survive the offline output unchanged. All eight cached version binaries survive offline export and fresh import unchanged. All four offline output document binaries survive fresh import unchanged. The feature transfer likewise preserves all five document binaries, all eight version binaries and all four attachment byte sequences. The display preference is a portable setting; authentication identity and destination ownership were not changed by the frontend patch.

### ZIP entries and portable-file differences

Every common ZIP entry was compared as raw bytes, and every removed/added entry name was recorded before interpreting the native importer's path remapping.

| Comparison | Changed common entries | Physical attachment entry-name changes |
| --- | --- | --- |
| Original118 → initial baseline | Two Markdown files and `workspace.json` | Two names replaced at their existing ZIP positions |
| Original118 → initial candidate | Two Markdown files and `workspace.json` | Two names replaced at their existing ZIP positions |
| Cached native ZIP → current offline ZIP | The edited note's document binary, its Markdown and `workspace.json` | None; complete ZIP entry-name sequence unchanged |
| Current offline ZIP → fresh native export | Two Markdown files and `workspace.json` | Two names replaced at their existing ZIP positions |
| Feature ZIP → fresh native export | Three Markdown files and `workspace.json` | Four names replaced at their existing ZIP positions |

The initial and fresh-import Markdown changes contain only relative attachment-path replacements. The cached-to-offline Markdown changes contain the actual new text and the note's updated timestamp. Attachment logical IDs and bytes remain preserved; the complete manifest comparisons retain every relationship and order field except the explicitly enumerated changes. Evidence: `final-entry-differences.json` and `native-portable-file-differences.json`, including the full raw unified Markdown diffs.

## Failures retained and corrected

Real implementation failures are retained: the initial B layout clipped a title; the first A empty paper lacked a useful writing action; early candidate title-height limits clipped long mobile titles; first-note focus was lost before the native opening state finished; the first direct relation dialog lacked the graph view's inherited form styling; and the first typecheck found a typed-array buffer mismatch. Their corrected source and operated follow-ups are identified above. The raw records and earlier screenshots have not been replaced with an invented passing grade.

Harness failures are recorded separately in `FAILURES.md` and `raw-failures.jsonl`: missing Playwright/base64 imports, ambiguous or incorrect accessible-role assumptions, an asynchronous cache-read timing assumption, a guessed file path/extension, and an original-fixture-only attachment lookup used on the larger feature workspace. The original native mutation was observed and continued; uncertain mutations were not rerun to obtain output. All complete native comparisons enumerate differences before any interpretation.

## Handoff

See `HANDOFF.md` for the twelve-file integration map. Evidence root: `evidence/v08/kanso-evolution-126`. The exact source manifest, preimages, frozen source, patch, frozen dist, build logs, original and produced native ZIPs, full body records, byte comparisons, complete failure ledger and evidence index are retained. Owned runtimes and browser profiles are closed; only owned disposable runtime/profile directories are removed. `final-cleanup.json` records the actual port/process check and root-filesystem `df` percentage, which remains below 80%.

Root subsequently announced integration of these exact twelve frozen frontend files under integration-133. The actual/preimage audit records the 00:40:26 UTC freeze boundary; actual-project changes made by root after that boundary are the authorized integration, not unexplained drift. This agent has made no source changes after freeze.
