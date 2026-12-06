# Kanso refinement 42 — implementation and evidence

## Result

The final candidate is ready for integration review. Ordinary plain-text paste and copy preserve the complete 2,921-, 2,927-, and 2,928-character inputs, including the filename with two underscores, internal line breaks, leading blank lines, and three trailing line breaks. The same values survive reopening, a fresh browser context, native workspace export/import, and actual Ctrl+C → Ctrl+V into an external ordinary textarea.

The final source is `.artifacts/kanso-refinement-42/source-final-v2`; its frontend build is `.artifacts/kanso-refinement-42/dist-final-v2`. Apply `source-final-v2.patch` to the corresponding baseline. The patch changes four frontend files. Backend source and the actual Kanso repository were left to the root integration workflow.

The original cold-review verdict remains sealed in `docs/reviews/v08/daily-cold-41`. Its Kanso score remains 89.5/100. This implementation report assigns no replacement score.

## Deliverables and version selection

| Artifact | Status and purpose |
|---|---|
| `source-final-v2.patch` | Final four-file frontend patch; baseline dry-run exit 0 |
| `.artifacts/kanso-refinement-42/source-final-v2` | Final complete candidate source |
| `.artifacts/kanso-refinement-42/dist-final-v2` | Final tested frontend build |
| `start-review-runtime.py` and `LAUNCH.md` | Neutral launcher for an empty private workspace; `--dist` selects another frontend build |
| `.artifacts/kanso-refinement-42/source-final` / `dist-final` | Rejected first frozen candidate; retained with its trailing-newline failure |
| `.artifacts/kanso-refinement-42/source-native-v2` / `dist-native-v2` | Native insertion checkpoint before the literal-copy correction |
| `evidence/v08/kanso-refinement-42/evidence-manifest.json` | Complete evidence inventory |
| `.artifacts/kanso-refinement-42/ready/final-handoff.json` | Machine-readable readiness and handoff |

The baseline captured 1,224 tracked and nonignored untracked files from the actual Kanso working tree at 2026-12-06T04:51:40.345622+00:00. Existing expense work was included. The source comparison identifies exactly:

- `src/components/BlockEditor.tsx`
- `src/lib/editorClipboard.ts`
- `src/components/CanvasEditor.tsx`
- `src/components/canvas-focus.css`

The generated `tsconfig.tsbuildinfo` cache is omitted from the frozen source. The final build ran TypeScript and Vite successfully. Complete build logs include the existing large-chunk and module-directive notices.

Root subsequently reported concurrent actual-source changes and prepared an exact integration that preserves them. `dist-integrated-actual` is the frontend build supplied by root for the next review. The tests in this report ran the frozen candidate above.

## Why the original paste failed

The cold review used the real clipboard, with only `text/plain`, and actual Ctrl+V. The filename:

```text
市場入口_2026-12-12_雨棚下的對話
```

became text with the underscores removed and the date italicized. The original 2,921-character input became 2,919 characters. BlockNote 0.57.0 defaults plain-text paste to Markdown interpretation.

Changing only the default handler flags retained the underscores but introduced 19 extra paragraph separators: 2,921 → 2,940 characters. It also collapsed the deliberately added outer blank lines. These first results and their full input/output strings remain in the evidence directory.

The first HTML-based literal handler appeared correct through `innerText`, reopen, and fresh-context reads. Full native inspection found a missing final hard break. A ProseMirror caret-only trailing `br` made the DOM string appear to contain the missing newline. That candidate remains frozen and rejected.

### Final insertion behavior

The final plain-text handler creates native paragraph nodes with BlockNote's `blockToNode`, then inserts a ProseMirror `Slice` with `replaceSelection`. Double-newline boundaries become paragraph boundaries; remaining line breaks become native hard breaks. Leading and trailing line breaks remain authored content.

Files and formulas run through their existing handlers first. Native HTML, ordinary HTML, explicit Markdown, VS Code data, and code-block selection retain their existing routes. The default handler gives actual HTML priority over inferred Markdown.

The handler uses no invisible filler characters. Native content and editable DOM text are compared directly to the original input. Raw `innerText` and full editor HTML are retained separately, including the caret-only trailing `br`.

### Final copy behavior

The existing BlockNote copy handler first creates `blocknote/html` and `text/html`. The new listener replaces `text/plain` for selections made of text and hard breaks with the native selected characters. Non-text content keeps its existing clipboard handling. Explicit Markdown export remains unchanged.

Before this change, copying any of the three complete input documents produced 2,941 characters: Markdown escapes were added and the outer blank lines were folded away. After the change, the real external textarea receives exactly 2,921, 2,927, or 2,928 characters.

For the same 3,449-character edited document, both `text/html` and `blocknote/html` are byte-for-byte equal between the old and new copy handlers. The external paste event contains all three MIME types. The raw comparison is `copy-native-html-before-after.json`.

## Complete text and selection results

| Case | Expected characters | Native/DOM result | External textarea |
|---|---:|---|---|
| Original multilingual document | 2,921 | Exact | Exact |
| Leading/trailing blank lines and an extra separator | 2,927 | Exact | Exact |
| Additional empty paragraph | 2,928 | Exact | Exact |
| Paste complete document inside an existing paragraph | 6,007 final editable characters | Exact; existing block IDs retained | Separate complete-copy and range tests below |
| Replace selected text with the complete blank-line variant | 3,449 final editable characters | Exact; existing block IDs retained | Exact |
| Copy a selected range inside a paragraph | 9 | Exact selected range | Exact |
| Copy a range spanning two paragraphs | 99 | Exact selected range | Exact |

The three complete document cases were repeated on the final candidate with trusted browser paste events. Each event had exactly `text/plain`. Reopen, fresh context, native import, and external copy checks all passed. The full strings appear in:

- `inputs/candidate-original.txt`
- `inputs/candidate-blank.txt`
- `inputs/candidate-empty-paragraph.txt`
- `candidate-cases.json`
- `candidate-author-native-comparison.json`
- `candidate-import-results.json`
- `copy-final-results.json`

The nonempty insertion and replacement used real keyboard positioning and selection. Complete before/after editable HTML, selected text, input, expected final text, block IDs, paste MIME data, and links are preserved in `v2-middle-full-comparison.json` and `v2-replacement-full-comparison.json`.

A first selection probe used contenteditable `fill` and reached the wrong caret position. Both that result and the second setup failure remain saved. The keyboard-only replay records every caret position and passes. Subsequent native insertion/replacement tests used the actual existing documents.

The native main document also contains a non-text page-link block. The initial generic text-flattening comparison inserted two separators for that block and reported a false mismatch. The corrected comparison separates native inline text from the non-text object while retaining the entire object's before/after fields. `baseline-identity-control.json` shows exact inline text, unchanged page-link data, and all original block IDs retained.

## Adjacent clipboard paths

| Path | Actual input mechanism | Observed result |
|---|---|---|
| Plain text | Real `navigator.clipboard.writeText`, trusted Ctrl+V | Literal characters and hard breaks preserved |
| Rich HTML | Real ClipboardItem with `text/plain` and `text/html` | Heading, bold text, link, and literal underscores retained |
| Formula | Real text clipboard, trusted Ctrl+V | Native inline-math object; valid single-backslash TeX renders with zero KaTeX errors |
| Image file | Real image ClipboardItem; trusted paste reports `Files` and `text/html` | Native image attachment retained |
| Explicit Markdown | Chromium rejected the requested OS clipboard MIME; failure retained; then explicit `text/markdown` ClipboardEvent | Existing Markdown interpretation preserved; event is recorded as untrusted |

Baseline HTML paste used the inferred Markdown/plain route: its heading and bold/link markup were lost, and its filename lost two underscores. The final route preserves the supplied HTML structure. Before and after full editor strings and native blocks are in `adjacent-native-comparison.json` and the final candidate equivalent.

The initial formula fixture contained doubled backslashes. It is preserved. A separate valid TeX fixture, `$\frac{1}{2} + \alpha = 0.5$`, is captured in `valid-formula-result.json` and was reopened after native import with zero KaTeX errors.

The supplied PNG was 28,851 bytes. Chromium's real clipboard file was a 36,369-byte PNG with identical 320×640 pixels. Kanso's native attachment matches the actual clipboard file byte for byte before and after import. `clipboard-image-transport.json` records this transport-format difference; both PNG files are retained.

## Native export/import: every field and raw representation

The final UI download/import/re-download covers:

- 24 notes.
- 32 saved versions.
- 1 image attachment.
- 10 canvas elements.
- 82 entries in each ZIP.
- 4,177 native field comparisons, with all before/after values saved.

The archives are:

- `native/candidate-before-import.zip`
- `native/candidate-after-import.zip`
- `native/candidate-after-ui.zip`

The two native workspaces differ at exactly three field paths:

| Path | Before | After |
|---|---|---|
| `/exported_at` | `2026-12-06T05:36:42.940Z` | `2026-12-06T05:44:43.217Z` |
| `/sourceOrigins/0` | `http://127.0.0.1:21562` | `http://127.0.0.1:21564` |
| `/attachments/0/path` | `e3f49285-0653-4754-ad4d-973ce71a5f9b.png` | `7f2c9227-e239-402d-b7f8-64acf2400c2f.png` |

The attachment's logical ID, owning note ID, name, MIME type, size, creation time, and bytes remain equal. The exported image Markdown file changes its relative path to match the new backing filename.

Of the 82 entries per archive, 79 same-name entries have identical raw bytes. The renamed attachment has identical bytes. The remaining two same-name entries are `workspace.json` and the image Markdown file described above. The union of entry names contains 83 names because the attachment is relocated.

All note IDs, authored block IDs, graph relation values, canvas content, and document/version binaries remain equal across the native roundtrip. The later UI opening/copying/re-export changes only `exported_at`. Complete details are in:

- `candidate-native-field-comparison.json`
- `candidate-native-comparison-summary.json`
- `candidate-attachment-roundtrip-comparison.json`
- `candidate-native-markdown-raw-differences.json`
- `candidate-after-ui-full-comparison.json`

Earlier failed documents remain in the test workspace and archives alongside the final cases. Their contents were retained as evidence.

### Changes while editing referenced documents

During the actual middle insertion/replacement tests, editing the source note caused the existing backend to rebuild a derived wiki relation row. The original baseline reproduces this behavior with the same initial note object and the same complete clipboard inputs.

| Run | Previous derived relation ID | New derived relation ID |
|---|---|---|
| Original baseline | `6ffcdcdf-70de-4bc4-9751-7e4f6d46e1f8` | `d763244b-ed6f-4762-8af4-53c93456f35b` |
| Candidate | `6ffcdcdf-70de-4bc4-9751-7e4f6d46e1f8` | `8272fbc9-84d9-415f-b2ff-72086c86e837` |

The derived row's `created_at` also changes. Source, target, source block, target block, type, origin, label, and evidence remain equal. Authored note and block IDs remain present, and the page-link object is unchanged. The final native import preserves the resulting relation row exactly.

The baseline's `refreshLinks` removes wiki-origin rows before rebuilding them. This behavior and the full ID/time differences are recorded in `baseline-identity-control.json` and `baseline-index-source-excerpt.txt`. Backend changes are outside the final frontend patch.

The referenced child note's edited text also updates its canvas preview. The ten canvas element IDs and nonempty connection endpoints remain equal. Preview text, some preview text dimensions/positions, element ordering metadata, versions, and seeds update. One empty `boundElements` representation changes from null to an empty array. Every original-to-candidate difference is retained in `candidate-canvas-original-differences.json`. The complete final canvas is identical across export/import.

## Mobile discoverability and keyboard behavior

The existing toolbar now provides a visible “繪圖” label and a zoom percentage on narrow screens. The percentage opens zoom in/out, 100%, and fit-all commands. The same row contains the existing reading and source actions.

The phone's sticky-note and graph actions sit at the top of the existing More menu. The toolbar adds no secondary row. Desktop retains its existing controls.

The first implementation allowed More and Zoom to remain open together. At 2× text, More intercepted a click on 100%. That first screenshot and complete pointer-interception trace are retained. The final toolbar uses mutually exclusive native details menus; Escape closes the active menu and returns focus to its summary.

| Verification | Result |
|---|---|
| 320×640 phone | Drawing label and zoom visible; creation entries reachable |
| 390×480 short phone | Same toolbar and commands usable |
| 100% → zoom in → zoom out | 100% → 110% → 100% |
| Enter / Escape on Zoom and More | Menu closes and summary regains focus |
| More → Zoom | Exactly one menu open |
| True 2× font size and numeric line height, both phone sizes | Complete measurements; zero font-size mismatches and zero numeric-line-height mismatches |
| 2× short-phone toolbar | Width 390 / scroll width 390 |
| 2× narrow-phone toolbar | Width 320 / scroll width 356; controls remain reachable by focus and horizontal scrolling |

The measurement files retain original, requested, and actual values for each element. Key evidence is `v3-mobile-operation-results.json`, `v3-short-two-times-measurements.json`, and `v3-narrow-two-times-measurements.json`. Screenshots include `v3-phone-canvas.png`, `v3-narrow-two-times-zoom.png`, and `v3-short-two-times-more.png`. These canvas source files are unchanged in the final candidate.

## Preserved failures and retries

The evidence includes the baseline underscore loss; the flags-only 2,940-character result; the initially hidden drawing label; the overlapping menus; the HTML-handler trailing-newline loss; the native-only copy-to-Markdown behavior; the first caret setup errors; the first native-text flattening error; and Chromium's explicit-Markdown clipboard rejection.

Actor traces also retain script-file creation failures caused by process limits, one incorrect accessible-name lookup, and a test-runner datetime-name collision. The first actor was cleanly closed, and the second actor resumed from persisted workspace data. `raw-actor-errors.json`, both complete actor logs, and `actions.jsonl` preserve these attempts. Product observations and harness failures remain identified by their actual effects.

## Runtime and cleanup

The neutral launcher accepts `--workspace`, `--port`, `--preview`, and optional `--dist`. It uses the frozen source and an empty private workspace. Root can pass `.artifacts/kanso-refinement-42/dist-integrated-actual` for the integrated frontend review.

All eight owned service runs and both browser actors exited with code 0. Their output was drained and saved. Ports 21560–21565 were closed after cleanup. `cleanup.json` and `processes.json` contain the full process IDs, exit states, port observations, and raw log paths.

The original review files and scores remain unchanged. The next product judgment belongs to the independent reviewer of the final integrated build.

## Matched screenshot pairs for the case catalogue

Two existing pairs at 320 × 640 and 390 × 480 show the same original canvas in a fit-all view with drawing tools collapsed. See [matched-screenshots.md](matched-screenshots.md) and `evidence/v08/kanso-refinement-42/matched-screenshot-pairs.json` for the exact files and provenance. The after frames come from the earlier candidate's final Canvas revision; both Canvas files are byte-for-byte equal to final-v2. The after header has a 3-device badge, which is recorded as an ambient difference. No additional screenshots were taken for the catalogue.
