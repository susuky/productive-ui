# Integration 427 closed

The one managed controller completed with exit code **0** and its output was fully drained. No managed process was created after it.

- Task: `d3b941ffb40640759f2d91536667ca28`
- Process: `891e23d98dc1454bab45955f05d9747e`
- Controller PID: 3121286
- Final observation: 2026-12-09 23:51:09 UTC
- Final output cursor / total bytes: **268647 / 268647**
- Remaining output: **false**
- Input pipe closed by the normal stdin EOF operation after the controller's final command.

The browser context closed. Application runtimes release424, release419, receiver427 and capture427, plus Xvfb, all exited 0. Earlier comparison runtimes were already closed normally. There are no active owned child processes. Ports 29000–29011 return ECONNREFUSED, and the owned browser and Xvfb PIDs no longer exist.

Cleanup removed only closed owned rebuildables: the extracted baseline build, two superseded candidate builds and the closed browser profile. The complete working source/build, source preimages, runtime data, native exports, evidence and reports remain. Root partition usage was 76% after cleanup.

## Receipts

- evidence/v08/actual-refinement-427/controller-close.json
- evidence/v08/actual-refinement-427/runtime-close.json
- evidence/v08/actual-refinement-427/cleanup.json
- evidence/v08/actual-refinement-427/release-manifest.json
- evidence/v08/actual-refinement-427/source-build-freeze.json
- evidence/v08/actual-refinement-427/complete-native-preservation.json

The neutral review entry is REVIEWER-START.md. Source and build archives and both final complete native workspaces are frozen at the paths named there. The receiver export location correction is recorded in native-export-location-correction.json; the accidental Documents file was removed by moving that new export into the owned evidence path.
