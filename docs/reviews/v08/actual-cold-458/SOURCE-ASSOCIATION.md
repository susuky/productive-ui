# Source and evidence association — actual-cold-458

## Sealed review and execution

The reviewed product is **Kanso candidate 443**. The first visual response remains **8.3/10**; the complete product judgment remains **8.7/10**, daily use **yes**, world-class UI/UX **no**. `FIRST-RESPONSE.md/json` were sealed before operation, and `PRODUCT.md` / `SCORES.json` were sealed before source association. The two concrete deduction locations were appended after sealing without changing the judgment.

All project-relative paths below resolve under `/home/nvidia/ping/productive-ui`, task `056ca5514515425fb34635736cad9159`, project `local/productive-ui`. One owned controller used X458. It launched the author at port 30180 and recipient at port 30182, with their preview ports 30181 and 30183. Each runtime had separate state and browser context. The formal applications were untouched.

## Source and build actually run

| Item | Exact location |
|---|---|
| Neutral entry | `docs/reviews/v08/ordinary-refinement-443/REVIEWER-START.md` |
| Source used by both runtimes | `.artifacts/ordinary-refinement-443/visual-v4-a/source` |
| Build used by both runtimes | `.artifacts/ordinary-refinement-443/visual-v4-a/dist` |
| Original complete native input | `.artifacts/ordinary-refinement-443/handoff/natives/76-v4-native-complete.zip` |
| Generic launcher retained for replay | `docs/reviews/v08/actual-cold-458/launch-kanso.mjs` |
| Existing native comparator retained | `docs/reviews/v08/actual-cold-458/compare-native.py` |
| Original baseline for overlay rebuild | `.artifacts/novice-builder-433/kanso-deliverable.tar.gz` |

The review made no application source changes and did not rebuild the candidate. Both runtimes used the source/build paths above directly. Runtime association is recorded in `evidence/v08/actual-cold-458/60-source-runtime-association.json`.

The exact source/build trees were packaged after the product verdict into `evidence/v08/actual-cold-458/kanso443-source-build.tar.gz`: **50,153,476 bytes**, **1,409 entries**, containing `source/` and `dist/`. The `source/node_modules` symlink is omitted; `source/package-lock.json` is included. This archive stays available for local replay and is explicitly excluded from the public stage. Its filename listing and package metadata are retained in `61-source-build-contents.txt` and `61-source-build-package.json`.

For a fresh replay, extract that archive, install the source's locked dependencies, then invoke `launch-kanso.mjs SOURCE DIST NEW_STATE PORT` with a newly allocated free port pair and state directory. Import `natives/00-input-complete.zip` through Settings. The original launches used the source/build paths above with `.artifacts/actual-cold-458/data-author` at 30180 and `.artifacts/actual-cold-458/data-recipient` at 30182. Those state directories are private and closed.

## Public source scope

The public source change is the **existing 443 eleven-file overlay**, applied at its relative paths to frozen 433 source with its locked dependencies and ordinary `npm run build`. Review 458 adds no duplicate baseline. The exact overlay inputs are mapped in `PUBLIC-SOURCE-OVERLAY.txt`:

| Relative source path | Bytes |
|---|---:|
| `src/App.tsx` | 280054 |
| `src/compact-note-header.css` | 1943 |
| `src/main.tsx` | 815 |
| `src/styles.css` | 80785 |
| `src/visual-direction-444.css` | 11934 |
| `src/components/ActiveSuggestionMenu.tsx` | 877 |
| `src/components/BlockEditor.tsx` | 105481 |
| `src/components/NoteSurface.tsx` | 21454 |
| `src/components/SaveStatus.tsx` | 4945 |
| `src/components/capture-attachment.css` | 1335 |
| `src/lib/editorParity.ts` | 16729 |

The overlay list was read from `.artifacts/ordinary-refinement-443/handoff/source-overlay` after the verdict. Its contents were not used to form the visual/product judgment. The publisher should use the already designated 443 source scope for these files; `PUBLIC-INCLUDE.txt` is the exact additional review 458 report/evidence scope.

## Initial visual evidence

The first exposure consisted only of the current native PNG frames below, each viewed as a native MCP image. No before frames or other reviewers/author results were read.

- `evidence/v08/ordinary-refinement-443/final-pairs/after-overview-1440.png`
- `evidence/v08/ordinary-refinement-443/final-pairs/after-overview-390.png`
- `evidence/v08/ordinary-refinement-443/final-pairs/after-overview-320.png`
- `evidence/v08/ordinary-refinement-443/final-pairs/after-reading-1440.png`
- `evidence/v08/ordinary-refinement-443/final-pairs/after-reading-390.png`
- `evidence/v08/ordinary-refinement-443/final-pairs/after-reading-320.png`
- `evidence/v08/ordinary-refinement-443/final-pairs/after-structured-1440.png`
- `evidence/v08/ordinary-refinement-443/final-pairs/after-structured-390.png`
- `evidence/v08/ordinary-refinement-443/final-pairs/after-structured-320.png`

These supplied current frames are associated with candidate 443 by the neutral entry. The operational evidence under `evidence/v08/actual-cold-458` comes from review 458's own two runtimes using the explicit source/build above.

## Ordinary work and complete native branches

The existing original document is `248070a7-c870-4b91-ae22-f84eb4868485`; the unchanged structured working copy used for the final density location is `f589a00e-d457-414f-b1b9-778178e55090`.

The independently authored note is **雨天工作坊｜轉場與輪值交接 458**, ID `fe7bfc12-0979-4e62-93d4-4c2f1472760d`. The ordinary edit progressed from 677 to 929 characters, then to 1,073 rendered author characters and 1,165 recipient characters after continued work. Whole observed values, native block state and reload observations are retained.

| Native branch under evidence root | Bytes | Notes | Versions | Attachments | Complete pending capture |
|---|---:|---:|---:|---:|---:|
| `natives/00-input-complete.zip` | 912626 | 38 | 148 | 25 | 1, with 1 file |
| `natives/01-author-full.zip` | 940494 | 39 | 153 | 25 | 1, with 1 file |
| `natives/02-recipient-imported.zip` | 940505 | 39 | 153 | 25 | 1, with 1 file |
| `natives/03-recipient-continued.zip` | 945551 | 39 | 154 | 25 | 1, with 1 file |

The existing comparator reports **38 unchanged original note records**, **148 original version payloads preserved byte for byte**, **25 original attachment files plus the pending capture's file preserved byte for byte**, and the original complete pending draft record unchanged. Final additions are one new note, two aliases and six versions. The recipient continuation changes only that new note's content and update timestamps and adds one version. Import relocates attachment storage paths and source origin/export metadata. Reports 39, 47, 56, 57, 58 and 59 preserve the full comparisons.

## Evidence sequence

| Frames / receipts | Association |
|---|---|
| 01–11 | Empty author, complete input import, original unsuccessful picker attempts and recovery |
| 12–27 | Substantive writing, whole correction, Undo/Redo, native headings/tasks, moving and reload |
| 28–31 | Actual Chrome 200% zoom, new writing at zoom, active 320px typing and caret/width observations |
| 32–39 | Body-content search return, author whole values, same native Save dialog, completed export and comparison |
| 40–47 | Separate empty recipient, import, whole-value equality and immediate recipient checkpoint export |
| 48–55 | Recipient continuation, reload, original pending capture, final native Save and settled capture screenshot |
| 56–59 | Complete original/author/recipient native comparisons |
| 60–61 | Post-verdict runtime/source/build association and local archive |
| 62–63 | Post-verdict read-only location of the sealed 320px density deduction |
| actions.ndjson / failures.ndjson | Action sequence and retained first failures |
| controller-close.json | Owned process, display and port closure |

The exact public paths are in `PUBLIC-INCLUDE.txt`. Private runtime state, authentication-bearing browser state and raw runtime logs stay excluded by `PRIVATE-EXCLUSIONS.txt`. The sole copied comparator traceback is the credential-free export-write timing failure, retained as `37-comparator-before-write-complete.log`.

## Closure

Controller `37f7a3da3d5447f997a6f6475ba69c0a` closed at **2026-12-10T07:18:53.450Z** and was fully drained: **completed, exit 0, has_more=false, final cursor 177617**. The closure receipt records browser disconnected, X458 socket absent, all owned process groups stopped and all ports 30180–30199 closed. The first comparator child's original exit 1 is retained in the same receipt; its completed retry exited0. No controller was restarted after closure. Remaining report/manifest writes used the file API.
