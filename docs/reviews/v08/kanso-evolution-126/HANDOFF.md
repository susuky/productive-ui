# Kanso evolution126 — frozen integration handoff

**Frozen:** 2026-12-07 00:40:26 UTC. **Build:** build08, exit 0 (`tsc -b` + Vite). The candidate source is closed to further edits.

## Precise inputs

- Source manifest: `evidence/v08/kanso-evolution-126/source-manifest.json`.
- Original frontend preimages: `evidence/v08/kanso-evolution-126/preimages/`.
- Exact frozen source: `evidence/v08/kanso-evolution-126/source/`.
- Unified patch: `evidence/v08/kanso-evolution-126/source.patch`.
- Frozen self-contained dist: `.artifacts/kanso-evolution-126/dist-frozen` (67,250,698 bytes).
- Build log: `evidence/v08/kanso-evolution-126/build-08.log`.
- Actual/preimage audit at freeze: `evidence/v08/kanso-evolution-126/actual-preimage-audit.json`.

Every existing affected actual frontend file matched its original preimage at freeze. All newly added candidate source paths were absent from the actual app. The agent performed no actual-project write, Git mutation, backend/config/environment/database edit or service restart. Root owns integration.

## Twelve frontend files

| Path | Change | Purpose |
| --- | --- | --- |
| `src/App.tsx` | Modified | Stable mobile menu, native first-note title/create/focus, offline ZIP action, portable display preference, product OCR feedback |
| `src/components/BlockEditor.tsx` | Modified | Direct contextual/slash native relation creation, native offline block projection |
| `src/components/EditorActions.tsx` | Modified | Localized direct upload; preserved URL/search and advanced media adjustments |
| `src/components/GraphLinkForm.tsx` | Modified | Compact existing source selector and initial target focus for the direct dialog |
| `src/components/KnowledgeDesk.tsx` | Modified | Actual first-note title draft and native submit behavior |
| `src/components/NoteTabs.tsx` | Modified | Notebook context in the top identity, complete accessible note identities retained |
| `src/components/WorkspaceNavigation.tsx` | Modified | Measured variable-height tree rows for complete long titles |
| `src/lib/offlineLibrary.ts` | Modified | Full-workspace download includes the existing native ZIP |
| `src/lib/offlineWorkspace.ts` | Added | Automatic native snapshot refresh and current offline note/draft projection into the native archive |
| `src/lib/offlineArchive.mjs` | Added | Existing native portable-note serialization for the browser export |
| `src/main.tsx` | Modified | Load the final writing surface stylesheet |
| `src/writing-desk.css` | Added | Manuscript hierarchy, intrinsic full titles, direct forms, settings 2× layout and first-note entry |

Integrate exactly these frontend files against the provided preimages, preserving any later concurrent actual source edits. The candidate-only `vite.config.ts` sets `resolve.preserveSymlinks=true` to build the thin symlink checkout; **do not integrate it**. No dependency, package, backend, database or configuration change accompanies the patch. Existing dependencies are reused.

## Key native proofs

Input is the complete six-version original `evidence/v08/kanso-cold-118/pre-cold-workspace.zip`.

- Matched original imports: four exact document binaries, six exact version binaries, both original 5,661-byte attachments; all fields enumerated before classifying native path/origin/time changes.
- Same actual middle edit on baseline/candidate: complete Undo, Redo, Save and Reload equality.
- Normal full-workspace download creates the native cache without prior manual export; an ordinary online save automatically refreshes it.
- Cold process proof: every owned browser and both runtimes stopped, all four owned ports closed, new browser context offline at `about:blank` before first navigation.
- Current offline body edit survives Undo/Redo/Save/Reload and produces the actual 87,304-byte `cold-offline-current-native.zip`.
- Fresh original importer restores all four complete bodies, four exact document binaries, eight exact version binaries, two exact attachment byte sequences and `Lin — Field Notes / 田野手記`.
- Separate media/relation/OCR native transfer restores five exact document binaries, eight exact version binaries and four exact attachment byte sequences.

Core comparison files: `cached-native-to-current-offline.json`, `offline-output-to-fresh-native-import.json`, `features-output-to-fresh-native-import.json`, `native-document-version-bytes.json`, `fresh-offline-import-body-comparison.json`, `fresh-display-preference-native.json`.

## Validation phase labels and merge boundary

The full 16-case matched responsive matrix is **build02**. Later focused follow-ups cover build03 title/navigation geometry, build06 first-note focus, build07/08 relation dialog/target focus, final first views, URL insertion, theme controls and build08 cold native export/import. The earlier matrix is not relabelled as a final-source rerun. Root font stays 16px and zoom 1; stylesheet 2× measurements preserve every element's own baseline and separately record unknown/normal line heights.

Offline export uses the most recently completed full native snapshot plus current local Yjs, note metadata/new-note/child-link drafts, HTML draft, personal-task draft and display name. The online refresh debounce is 1,800ms. The operated fixture had a cache/live comparison differing only by export time immediately before shutdown. Pending course drafts are not merged; cached course/agent native records are retained. The full implementation/validation scope is explicit in `REPORT.md`.

## Review images

- `frozen-first-note-1440.png`, `frozen-first-note-390.png`.
- `frozen-first-view-populated-1440.png`, `frozen-first-view-populated-390.png`.
- `image-direct-chooser-1440.png`, `image-direct-chooser-390.png`.
- `frozen-relation-direct-1440.png`, `frozen-relation-390x480-2x-actions.png`.
- `candidate-settings-short-2x.png`.
- `cold-offline-complete-native-export.png`, `fresh-imported-display-name.png`.
- `frozen-dark-editor-1440.png`.

All paths above are relative to `evidence/v08/kanso-evolution-126` unless explicitly prefixed. `evidence-index.json` lists every retained evidence file; `FAILURES.md` preserves the real candidate failures and separates harness assumptions. The independent cold118 score and its final 2× list-overlap correction remain unchanged. There is no replacement implementation grade.

## Post-freeze integration boundary

Root subsequently announced integration of these exact twelve frozen frontend files under integration-133. The actual/preimage audit records the 00:40:26 UTC freeze boundary; actual-project changes made by root after that boundary are the authorized integration, not unexplained drift. This agent has made no source changes after freeze.

Portable-file differences are fully recorded in `native-portable-file-differences.json`: native fresh import remaps attachment physical filenames and updates their relative Markdown references. Logical attachment bytes, document/version binaries and the enumerated native relationships remain exact. The current offline ZIP changes only its edited document, edited Markdown and native manifest entries.
