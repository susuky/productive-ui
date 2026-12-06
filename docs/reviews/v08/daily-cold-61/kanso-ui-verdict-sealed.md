# Kanso — sealed independent UI verdict

**88/100 · Daily adoption: Yes · World class: No**

## Decision and rubric

I would use Kanso for daily writing and a few related research notes. Its document surface, full middle editing, search, offline continuation and exact native round trip are convincing. The remaining costs are navigation hierarchy, tag authoring affordance and crowded long-title navigation with enlarged text.

| Dimension | Score | Basis |
|---|---:|---|
| Visual composition and reading comfort | 17/20 | Calm green/white palette and strong document focus. Long notebook names, tabs and global tools compete in the chrome. |
| First-use clarity and hierarchy | 17/20 | New note is obvious; tasks, graph, whiteboard and material remain prominent around the simple writing task. |
| Daily create, revise, retrieve, organize | 18/20 | Full text, Undo, search and real related-note navigation work; multi-tag editing has a weak comma-list affordance. |
| Long content, narrow screens, enlarged text | 16/20 | Complete prose reflows and stays editable. Tags clip at 320 with 2× text; desktop notebook/tab labels become heavily abbreviated, and title metadata occupies substantial short-screen space. |
| Saving, continuity, native portability | 20/20 | Offline continuation and separate empty-runtime import survived entire browser restart; native fields matched except expected wrapper values. |
| **Total** | **88/100** | |

The verdict precedes reading productive-ui, product implementation, prior reviews or competitors. Only the permitted launchers and execution instructions were read. First impressions are preserved in first-impressions-sealed.md. No target score or threshold was supplied.

## My complete task

I authored Chinese/English/Japanese community-book-exchange notes before opening the apps, preserved in author-original-complete.json. Initial body lengths: 1,519, 1,341 and 936 characters. Complete text entered through native clipboard paste. I created a notebook, moved all three notes into it and assigned all intended tags.

In the first note's middle I changed Wednesday 09:00/six baskets to 14:00/four baskets, performed native Undo, reapplied the revision and reopened it. Search for 三十秒 returned related notes with useful snippets. A real inline 資料頁 link targets note two; after import and browser restart Ctrl-click opened the correct imported note on the new origin.

I used Settings → Offline download → Full workspace. With the browser offline I reloaded the note, appended the complete continuation, then returned online. Final first-note body: 1,602 characters. No storage or database injection was used.

## Concrete deductions and images

1. **Broad navigation**: the normal desktop sidebar permanently exposes tasks, graph, whiteboard and material alongside writing/navigation. This is a hierarchy judgment about scanning effort. Images: kanso-15-desktop-1440.png, kanso-31-normal-tab-breadcrumb.png.
2. **Tag affordance**: open the note's tag-edit action. The single string field says 加入標籤; a complete comma-separated list is the successful multi-tag path. Final tags were all verified. Images/data: kanso-25-import-reopened.png/json.
3. **Clipped context at 2× text**: inspect the fixed desktop rail and tabs with long note/notebook titles, then the tag line at 320. Labels are strongly clipped. Images: kanso-27-desktop-strict-text2x.png, kanso-28-narrow-strict-text2x.png, final kanso-38/39 views.
4. **Short-screen metadata cost**: at 390×480 and 2× text, the initial title/tag area occupies much of the view. Middle editing remains successful. Images: kanso-29-short-strict-text2x.png and kanso-41-final-text2x-mid-edit-undo.png.

## Verified text enlargement

HTML root fixed; every body descendant's computed font size and numeric line height doubled using a temporary stylesheet, with native appearance preserved. Normal line heights are recorded unchanged. No page zoom.

Final stable measures: desktop1,059; narrow1,083; short1,083 elements, with identical before/after counts and zero mismatches. Files: kanso-38-desktop-final-text2x-measure.json, kanso-39-narrow-final-text2x-measure.json, kanso-40-short-final-text2x-measure.json, final-text-enlargement-audit.json. Native middle edit/Undo returned the full expected body under that stylesheet: kanso-final-text2x-middle-edit-undo-complete.json.

Earlier measurement attempts remain intact. Eight editor containers required structural selectors and stable computed reads; the early measurements are execution evidence, not the final proof.

## Native round trip

Source native UI export: kanso-native-source-final.zip.
Destination: truly empty runtime/profile on ports22363/22364.
Both entire Chrome processes were closed and reopened. All three full titles, bodies, tags and links were then read through the UI in source/import environments; all exact expected values matched.

Imported native UI re-export: kanso-native-import-reopened.zip.
Recursive comparison of every workspace.json field after ID sorting yielded exactly:
- exported_at changed to the new export time.
- sourceOrigins changed from port22361 to22363.

All note IDs, notebook IDs, content blocks, internal link target, tags, flags, timestamps, positions and other workspace fields matched. Complete evidence: kanso-complete-ui-after-browser-restart.json; kanso-native-source-workspace.json; kanso-native-import-reopened-workspace.json; kanso-native-roundtrip-full-field-diff.json.

## Evidence and environment

Chrome159, supplied Python, independent source/import workspaces and profiles. Source ports22361/22362; import22363/22364. Allowed frozen launcher with .artifacts/kanso-refinement-59/dist-integrated-actual. Server launcher source and chosen frontend distribution are separate packaging components.

commands.jsonl/results.jsonl preserve every attempted action and exception. Generic contenteditable fill initially entered one paragraph; real clipboard paste entered the complete original. Incorrect/hidden locators, an already-closed export dialog and typography measurement attempts are recorded as execution errors. Product/skill/source files were not changed.

Sealed at: 2026-12-06T10:18:51.935Z
