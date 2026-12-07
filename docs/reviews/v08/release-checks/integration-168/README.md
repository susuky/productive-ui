# Kanso integration 168 — native unfinished-work transfer

**The five-file Kanso 165 change is integrated into the current actual frontend and deployed. The exact integrated build preserves a complete unfinished capture, its notebook destination and a 14,259-byte attachment through native ZIP export, fresh-profile import and native re-export.**

Deployment was observed at **2026-12-07 07:52:51 UTC**. The public address is [kanso.learning-shelf.workers.dev](https://kanso.learning-shelf.workers.dev/). [Independent cold169](../../kanso-cold-169/phase1-sealed.md) seals 90/100 for this exact build, with first impression 17/18, daily adoption No and sustained world-class No; the prior [83.86/100 cold159 verdict](../../kanso-cold-159/phase1-report.md) remains attached to its original build.

## Exact integration

[Integration script](integrate-build.py) · [Five-file patch](actual-source.patch) · [Complete integration record](../../../../../evidence/v08/release-checks/integration-168/actual-source-integration.json)

The only actual source writes were:

- src/App.tsx
- src/lib/captureDraft.ts
- src/lib/offlineWorkspace.ts
- src/styles.css
- src/components/NotebookSelect.tsx

Each current actual file matched its complete preserved preimage before the change. The five replacements match the reviewed 165 postimages.

Current concurrent changes in AgentPanel.tsx, MarkdownEditor.tsx, NoteExportMenu.tsx and agentMarkdown.ts remain intact. The CourseExportDialog JSX correction already existed in current actual source and was left unchanged.

TypeScript completed with exit 0 in **1.507 seconds**; the production build completed with exit 0 in **4.13 seconds**. All **279** observed frontend/configuration inputs remained stable during the build. Existing public files were shared rather than copied into another full checkout.

[Build checks](../../../../../evidence/v08/release-checks/integration-168/actual-checks.json) · [Input observation](../../../../../evidence/v08/release-checks/integration-168/source-during-build.json)

Frozen build: `.artifacts/release-integration-168/dist-integrated-actual`.

## Native operation on the integrated build

The complete original cold159 workload was restored through Settings → Import files into an owned isolated runtime and profile. All four saved notes were opened natively, including their complete text and two original images. Their full text lengths were 8,661 / 854 / 521 / 391 characters.

The existing Quick capture interface then received the complete 204-character reminder, Personal inbox destination and room-layout.png through its actual attachment picker. Closing, reloading and reopening retained the full draft and attachment.

Native Export workspace produced a **101,516-byte ZIP**. A new empty runtime/profile imported that actual ZIP. The integration observer reopened every original note and image, opened Quick capture, and downloaded a fresh **101,517-byte ZIP**.

| Complete transfer component | Observed result |
| --- | --- |
| Four notes, four notebooks, nine versions | Every field and array position preserved |
| Thirteen document/version binary payloads | Full bytes equal |
| Two original note images | Full bytes equal to each other and the original fixtures |
| Capture text, notebook, record key/prefix/timestamp and attachment metadata | Entire captureDrafts value equal |
| Pending capture attachment | 14,259 bytes; source, fresh ZIP and original PNG all equal |

The full workspace differences contain only the existing export timestamp, source origin and two attachment storage paths. Complete native ZIP metadata, entry order, every differing value and the added capture record remain in the evidence.

[All comparisons](../../../../../evidence/v08/release-checks/integration-168/native-comparisons/summary.json) · [Full source/fresh differences](../../../../../evidence/v08/release-checks/integration-168/native-comparisons/actual-draft-to-fresh-complete-comparison.json) · [Complete pending-attachment bytes and metadata](../../../../../evidence/v08/release-checks/integration-168/capture-attachment-complete-bytes.json)

[Source native ZIP](../../../../../evidence/v08/release-checks/integration-168/native-source/final-online-draft.zip) · [Fresh native ZIP](../../../../../evidence/v08/release-checks/integration-168/native-fresh/fresh-native-reexport.zip)

## Actual short-phone composition

The integrated build was operated at 390×480 and 320×480 with actual 2× descendant fonts and numerical line heights. Root remained 16px with zoom 1. Both frames had zero uncovered descendants, zero multiplier mismatches, zero root horizontal overflow and no page errors.

The destination control is **222.984375 px** wide at 390px and **152.984375 px** at 320px. Its full accessible name retains Personal inbox. The attachment action occupies the existing header. The full pending PNG remains listed above the existing destination/Save footer.

[Complete phone observations](../../../../../evidence/v08/release-checks/integration-168/actual-capture-views.json)

![Integrated capture with its attachment at 390×480 and actual 2× text](../../../../../evidence/v08/release-checks/integration-168/actual-capture-390x480-text2.png)

![Integrated capture at 320×480 and actual 2× text](../../../../../evidence/v08/release-checks/integration-168/actual-capture-320x480-text2.png)

The [165 implementation record](../../kanso-evolution-165/implementation-report.md) retains the original 20.96875px destination, same-fixture before/after comparisons, all four actual native short-screen Save/Reload cycles, and the whole-Chrome/runtime-stopped offline transfer.

## Retained harness correction

The first integrated run completed the source import, full-note inspection, pending attachment, reload and native export. Its fresh runtime then collided with the source runtime's preview port: the launcher uses the main port plus one for preview. The original EADDRINUSE and failed locator remain in the logs.

The completed source ZIP was retained. A different empty runtime/profile at port 24368 restored that same file and completed the fresh comparison. Source mutations were not repeated.

[Original run](../../../../../evidence/v08/release-checks/integration-168/native-attachment-process.log) · [Successful fresh continuation](../../../../../evidence/v08/release-checks/integration-168/native-attachment-fresh-process.log) · [Original executed observer](verify-native-capture-with-attachment.py) · [Fresh continuation](verify-native-attachment-fresh.py) · [Archive comparison code](compare-native.py)

The original observer output paths under `.artifacts/release-integration-168/` now link to the retained native-source/native-fresh evidence directories. Disposable owned runtime/profile directories were removed after preserving the native files.

## Static publication

[Deployment script](deploy.py) · [Complete deployment receipt](../../../../../evidence/v08/release-checks/integration-168/deployment/deployment.json)

The existing container received the compiled frontend assets, followed by the index and service worker. Old assets remain available. The actual upstream entry matches index-BYX-kRhS.js / index-CtS7nYOw.css; **766 served assets** and the **16,343-byte service worker** matched the full built bytes.

The existing container ID, backend PID, start time, environment and mounts remained equal. No actual database/configuration changes, backend restart, or actual-source git staging/commit occurred.

The public browser check returned HTTP 200 with the existing Kanso sign-in page and zero page errors. The app entry and assets were verified at the existing upstream; the public response remains its authentication gateway.

[Public browser observation](../../../../../evidence/v08/release-checks/integration-168/deployment/public-browser.json) · [Native verification](../../../../../evidence/v08/release-checks/integration-168/actual-native-verification.json) · [Owned-runtime cleanup](../../../../../evidence/v08/release-checks/integration-168/root-native-cleanup.json)

## Installed Skill lesson

The existing whole-workspace transfer guidance now explicitly includes unfinished capture text, its destination and attached files, and finishes the existing queued draft write before collecting a transfer. [Small reference patch](skill-transfer.patch) comes from the observed Kanso 159 omission and the original/native/fresh evidence above. Existing length-limit, input-history and feedback guidance already covers the other current findings and remains unchanged.
