# Training Atlas — integrated candidate 312

This candidate combines the seven visual/workout files frozen in [301](../actual-refinement-301/README.md) with the four restoration files frozen in [308](../actual-refinement-308/ATLAS-HANDOFF.md). [The source inventory](source-freeze.json) identifies all eleven files; [the patch](source-changes.patch) is against the common 294 source. The final build is complete-public: type check 0, build 0.

The complete owned source is `.artifacts/actual-integration-312/atlas-source/` and the built interface is `.artifacts/actual-integration-312/atlas-dist/`. Formal Training Atlas and Kanso repositories stayed read-only.

## Integrated native replay

The application imported the complete original 108-record workspace through its actual file chooser and confirmation action. The restored status reports 108/108 records, 3/3 original attachments and 1/1 unfinished draft before displaying completion. The original business values and all original media match.

The exported header explicitly adds an empty `trainingDrafts: []` collection where that field was absent in the original. [The raw field-shape observation](../../../../evidence/v08/actual-integration-312/native-empty-draft-field-shape.json) and [full comparison](../../../../evidence/v08/actual-integration-312/initial-native-original-comparison.json) retain that difference. The original plan-form draft is present and unchanged after the owner remap.

The final runtime was then operated in the already-used profile:

- All three inherited public assets returned HTTP 200, their intended content types and their exact original content.
- Today opened the actual pending workout.
- The desktop set ledger rendered with the original data.
- At 320×568 with computed text enlargement, the More menu opened the entire original 1,433-character note.
- A planned weight was changed from 62.5 to 65 kg, saved through the actual Save action and read back after reload.
- A native complete backup was downloaded and read from Chrome's completed file path.

After the entire Chrome process and owned server exited, a new Chrome default context was launched offline before its first navigation. The app loaded from its service worker with HTTP 200 and retained the 65 kg value. The original online flag was false before navigation and true after; a unique no-store request with service-worker bypass failed while the server was stopped. The native cold backup has the same 108 records, complete plan draft and all original media as the saved online backup, with zero business or header differences.

All three original files were then downloaded through their actual inventory actions while the backend remained stopped. Their bytes match the original inputs; the downloaded PNGs opened in Chrome at 1200×800. The final Chrome exited with code 0 and all owned ports refused connections.

## Evidence

- [Qualified runtime and native download](../../../../evidence/v08/actual-integration-312/qualified-native-runtime.json)
- [Whole-process cold navigation](../../../../evidence/v08/actual-integration-312/qualified-cold-offline.json)
- [Complete online/cold comparison](../../../../evidence/v08/actual-integration-312/qualified-cold-native-comparison.json)
- [Original files and final resource closure](../../../../evidence/v08/actual-integration-312/final-native-cleanup.json)
- [Full operations and initial attempts](../../../../evidence/v08/actual-integration-312/operations.jsonl)
- [Final build results](../../../../evidence/v08/actual-integration-312/build-complete-public-results.json)
- [Matched visual pairs from 301](../actual-refinement-301/index.html)
- [Restoration interruption, continuation and two empty transfers from 308](../actual-refinement-308/ATLAS-HANDOFF.md)

The first integration build omitted the inherited icon, install manifest and reminders worker from its owned public directory. That dist and [the initial observation](../../../../evidence/v08/actual-integration-312/first-build-public-assets.json) remain preserved. Copying the original public directory and rebuilding produced the qualified runtime used for the final HTTP, UI and cold checks.

## Independent review

[Start a new-context review](REVIEWER-START.md) from the complete original input and this frozen combined source. The implementation report assigns no rating. Original independent verdicts for earlier candidates remain unchanged.
