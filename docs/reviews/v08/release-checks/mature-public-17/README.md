# Mature public integration 17 — frozen

Squoosh iteration 11 and Editable Diagram refinement 3 are the current public study entries. Their frozen implementation outputs remain unchanged.

## Open the work

- Squoosh study: http://127.0.0.1:5840/studies/squoosh/
- Diagram study: http://127.0.0.1:5840/studies/editable-diagram/
- Current Diagram interactive preview: http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/
- Squoosh upstream reproduction: `docs/studies/squoosh/reproduce-11/README.md`

### English use instructions

On Squoosh, start with the iteration 11 matched phone comparison and width table. **Current source and replay** opens its frozen report; **Reproduce iteration 11 from upstream** in the source section opens the single-patch build instructions. The older comparison selector and Before/After buttons still operate the explicitly labeled iterations 8 and 9. Iteration 10 rapid-download evidence and iteration 8/7 results retain their own version labels.

On Diagram, **Explore the diagram** opens refinement 3. Its **Excalidraw** menu offers **Download file** and **Open editor ↗**. Download the file, open it in the official editor, edit, and use **Save to file** for the next session. The public page also downloads the current native file, SVG, and the actual edited/reopened native proof. The historical refinement 2 native proof can be expanded separately.

### 繁體中文使用說明

Squoosh 頁首先呈現 iteration 11 的同條件手機前後圖與控制項寬度。由 **Current source and replay** 開啟該版完整報告，由重現入口取得公開 upstream 的單一 patch 建置步驟。下方既有選單與 Before／After 比較器仍對應清楚標示的 iteration 8／9；iteration 10 的快速下載，以及 8／7 的成果各自保留。

Diagram 頁的 **Explore the diagram** 開啟 refinement 3。預覽中的 **Excalidraw** 選單可先 **Download file**，再 **Open editor ↗** 前往官方編輯器；開啟下載檔、編輯後使用 **Save to file**，即可留到下一次繼續。公開頁也可直接下載目前原生檔、SVG，以及實際編輯後重新開啟的原生證據檔。refinement 2 的原有編輯證據保留在獨立展開區。

## Changes and version ownership

| Public entry | Current content | History retained |
| --- | --- | --- |
| Squoosh | Iteration 11 source/replay, matched 390 × 844 true-2× images, actual output and camera-preservation results; reproduce-11 cumulative patch | Iteration 10 rapid-download/recovery; 9 control layout; 8 feedback and continuity; 7 photograph workspace; original v0.6 study |
| Diagram | Refinement 3 preview/SVG/native, shared-services heading, official-editor handoff, actual Worker → PDF extractor and Google +80/−20 saved/reopened proof | Original 87 elements / 12 arrows, refinement 1 bindings, refinement 2 README typography and its separate native round trip |

Squoosh 11’s frozen table defines full/visible **width**, correcting the parent brief’s height wording. At 390 × 844 and independently doubled text, Download is 44/23 → 44/44 px and View is 44/10 → 44/44 px. The public page uses width consistently. Raw iteration evidence is unchanged. The 25/25 target samples, actual 48,004 / 3,862 / 17,648 byte outputs, and manual camera equality are attributed to the frozen iteration 11 report.

Diagram refinement 3’s current SVG was rendered directly in Chromium at 1000 × 1180 into the real `docs/assets/diagram-3/diagram.png` social image. Its native editor operation, 79 saved/reopened elements, and +80/−20 move are attributed to refinement 3. Scores and older operations retain their original version ownership; no new score is assigned here.

## Authorized files changed

- `docs/studies/squoosh/index.html`
- `docs/studies/squoosh/README.md`
- `docs/studies/editable-diagram/index.html`
- `docs/assets/diagram-3/diagram.png`
- This release-check directory.

The frozen Squoosh iteration 11, reproduce-11 package, Diagram refinement 3, and previous gear continuation were read as inputs and were not edited. Shared CSS/JavaScript, package files, dependencies, and existing 5840/5944 servers were left intact. No commit or publication was made.

## Verification

`verification.json` is the final report. It retains the first run’s unchanged Diagram, URL, and download results and substitutes the targeted Squoosh replay after the selector correction. `verification-first.json` and `targeted-refinement.json` preserve those distinct observations.

- Two public pages × 1440 × 900, 390 × 844, and 320 × 568 × normal and true 2× text: **12 logical states passed**.
- True 2× uses a snapshot of every current element’s computed font size, including `html`, then applies each original absolute pixel size × 2. Browser zoom and DPR remain unchanged. Root/body text grows 16 → 32 px.
- All 12 final states have **0 horizontal page overflow**, no visible text/control outside bounds, decoded images, and no page or console errors.
- **70 served-file or same-repository URL targets passed.** HTTP resources were fetched locally; repository/canonical links were mapped to their existing local targets before publication.
- The historical Squoosh selector and Before/After controls were operated at all three enlarged-text widths. Diagram’s historical evidence disclosure was opened.
- **Four actual downloads match their source bytes exactly**, recorded in `download-content-check.json`.
- Both JSON-LD blocks parse; the scoped `git diff --check` exits 0.
- Actual normal-size rendered images were inspected, including the current matched phone pair, width table, phone enlarged text, native proof, current SVG social rendering, and selector before/after. See `visual-inspection.json`.

| Actual public download | Bytes | Content |
| --- | ---: | --- |
| Current Diagram native | 77,682 | 79 elements |
| Current Diagram SVG | 19,336 | Current 1000 × 1180 SVG |
| Edited/reopened Diagram native | 85,054 | 79 elements; PDF extractor text |
| Squoosh upstream-to-11 patch | 114,812 | Exact reproduce-11 patch |

## Observed corrections

`observed-failures.md` records each issue and correction. The source snapshots were renamed `.html.txt` / `.md.txt` so the repository checker does not interpret evidence as live routes. The initial visible-bounds probe flagged the existing intentionally clipped screen-reader status region; its actual styles are retained in `screen-reader-boundary.json`. A real visual finding—the historical desktop selector’s clipped label at 2×—was corrected with intrinsic width and replayed at all three sizes. Two probe implementation errors (SVG innerText and an assumed source filename) were corrected with the browsers already closed.

The parent supplied the original full-repository gate output paths:

- `evidence/v08/atlas-iteration-18/repository-check.txt`
- `evidence/v08/kanso-iteration-16/repository-check.txt`

The later root gate exited 0 at `.artifacts/release-check-root17.txt`, as reported by the parent. This task did not rerun the full repository gate or inspect unrelated gate artifact contents.

## Evidence map

- `before/` and `after/`: exact public source snapshots with text-only extensions.
- `public-integration.patch`: reviewable public text changes against the before snapshots.
- `verification-first.json`, `targeted-refinement.json`, `verification.json`: actual browser observations.
- `screens/`: normal and independently doubled text screenshots and focused visual evidence.
- `downloads/`: actual browser downloads.
- `download-content-check.json`, `static-checks.json`, `scoped-diff-check.txt`: content and scoped static checks.
- `diagram-render.json`: precise current SVG rendering record.
- `input-reads.json`, `integration-decisions.md`, `observed-failures.md`: provenance and decisions.
- `timing.json`, `FREEZE.md`: completion boundary.

## Timing

- Start: 2026-12-05T06:11:53.656562+00:00
- First complete: 2026-12-05T06:27:04.704831+00:00
- Final freeze: 2026-12-05T06:29:21.937410+00:00
- Elapsed: 1048.281 seconds.

All owned browser instances closed and captured workers completed/drained before handoff.
