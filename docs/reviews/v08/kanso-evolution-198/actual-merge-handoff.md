# Read-only current Kanso merge handoff

The frozen 198 native candidate remains **1d /assets/index-BWtQ8J1p.js**. The current-actual merge is a separate source proposal captured at **2026-12-07T16:02:50.207917Z**, resolved at **16:08:10.124613Z**. Its current source includes concurrent localization changes. The actual tree remained byte-identical during these read-only preparations.

## Source agreement

| File | Current actual bytes | Resolved proposal bytes | Treatment |
|---|---:|---:|---|
| src/components/EditorRichContent.tsx | 28,279 | 28,246 | Preserve all current locale hooks and translated labels; remove only pageLink paragraph precedence. |
| src/components/SaveStatus.tsx | 3,924 | 3,948 | Preserve translated labels/details; add only the offline condition to the metadata-failure branch. |
| src/App.tsx | 269,916 | 269,947 | Preserve the complete current App with exactly eight enumerated candidate replacements. |
| src/lib/localNotes.ts | 2,355 | 2,380 | Current equals the captured baseline; final 1d bytes applied. |
| src/lib/offlineWorkspace.ts | 13,969 | 14,105 | Current equals the captured baseline; final 1d bytes applied. |
| public/sw.js | 13,976 | 14,641 | Current equals the captured baseline; final 1d bytes applied. |
| src/lib/localCapture.ts | Absent | 7,627 | New final 1d file. |
| src/lib/captureDraft.ts | 5,488 | 6,229 | Current equals the captured baseline; final 1d bytes applied. |

[Full current/baseline/candidate receipt](../../../../evidence/v08/kanso-evolution-198/actual-source-merge-proposal/verification.json) · [resolved full-source receipt](../../../../evidence/v08/kanso-evolution-198/actual-source-merge-resolved/verification.json) · [exact resolved/current patch](../../../../evidence/v08/kanso-evolution-198/actual-source-merge-resolved/resolved-vs-current.patch) · [resolved postimages](../../../../evidence/v08/kanso-evolution-198/actual-source-merge-resolved/source/).

## Two explicit conflict decisions

The full current App diff contains 2,092 lines and was read with the complete EditorRichContent and SaveStatus changes. The automatic merge had two conflict regions in App:

1. Keep the current `uiText("資料列欄位")` label and add `!localNote(active.id)` only to the default optional RecordProperties condition.
2. Remove the translated “連線後即可儲存附件。” prohibition because the new offline original-file capture path makes that message obsolete.

The resolver builds an independent expected App from the captured current bytes using eight exact replacements, and requires the complete resolved file to equal it. All current localization, LanguageSelector, locale formatting, template action and locale-aware unnamed-note defaults remain. The other two concurrently changed files are checked as one exact replacement each. Every remaining file is exactly the final 1d candidate on an unchanged current baseline.

The full conflicted proposal, current preimages, baseline preimages and first diff3 output stay retained. No conflicted output is installed.

## Root-owned thin build

[build-current-root-integration.py](build-current-root-integration.py) prepares the parent's requested current-source build:

- Source: `.artifacts/release-integration-202/kanso-source-current`
- Dist: `.artifacts/release-integration-202/kanso-dist-current`
- Full current source/preimages, exact eight postimages, patch and logs: `evidence/v08/release-checks/integration-202/kanso/current-source-build`

It captures the complete current src/public/shared plus build entries and the actual frontend-imported pure module closure, then overlays the resolved eight files. Current mutable source is frozen as complete bytes; unchanged worktree files share those frozen preimages. node_modules is a shared read-only dependency link. It records all concurrent source changes outside the eight files and any source changes during the build. TypeScript and Vite logs are distinct.

This helper performs no actual source/deploy action. The parent applies its exact scoped merge after reviewing the current-source build and its native verification. The frozen 198 proof and its entry retain their original attribution.
