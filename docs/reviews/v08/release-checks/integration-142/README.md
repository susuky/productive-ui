# Training Atlas139 — integrated native offline backup

The reviewed frontend is integrated into the actual Training Atlas source and published at [app.training-atlas.workers.dev](https://app.training-atlas.workers.dev/). The actual project passed TypeScript checking and its production build. The public browser loaded the newly built JavaScript and existing stylesheet with HTTP 200 and no page errors.

## Delivered behavior

After the whole browser and isolated runtime close, a new offline browser can reopen the application, edit and save a complete note, change a set, attach an image, reload, and download a complete native `.atlas` file through the existing **Create Backup** control. The unchanged native restore UI imports that actual file into a fresh empty account.

The implementation retains one native source snapshot and merges current saved local records at export. Three ordinary note edits and syncs each generated **zero extra backup requests and zero download bytes**. An observed edit from another browser and a CSV source commit each refreshed the source snapshot once.

## Actual integration

| Item | Observed result |
|---|---|
| Source | Five frozen files from Atlas139, each matched against its actual preimage before integration |
| Frontend files | App sync handling, API source observations, the new offline backup helper, and existing backup controls |
| Shared domain file | Append the browser writer exports for the existing native format; existing implementation remains intact |
| TypeScript check | Exit 0, 16.774 seconds |
| Production build | Exit 0, 6.787 seconds |
| Public entry | `/assets/index-BGW4LlFD.js` |
| Public stylesheet | `/assets/index-Crqd3JdW.css` |
| Public browser | HTTP 200, current entries loaded, zero page errors, developer authentication disabled |
| Existing API service | Same process, configuration and environment; authenticated sync still requires sign-in |
| Publication | 2026-12-07T02:47:20.388926+00:00 public browser observation |

The actual source was neither staged nor committed. Previous served assets remain available. The five precise source changes and before/after snapshots are linked below.

## Complete native evidence

The frozen builder proof transfers **43 records**, including all **34 original records**, complete notes of **1,792 and 2,006 characters**, the original nine completed sets, planning relationships, four source-import frames and three images.

All record IDs, revisions, timestamps, ordering, relations and content survive the fresh native restore. The complete raw comparison retains **56 differences**: eight manifest fields, one header owner, 43 record owners, and four existing native-importer batch ID mappings. Both batch IDs and their two dependent import-row references are enumerated in the original report. Before restore, all four source-import frames in the offline export exactly match its cached native source.

The three original image files, offline binaries and restored binaries match byte-for-byte: **59,294**, **92,894** and **100,359 bytes**. The actual detached link's tombstone is preserved, alongside its retained media asset.

The existing backup screen was operated at 1440×960, 390×844, 320×568 and 390×480 with true doubled descendant text. All twelve before/processing/completed captures record zero font-size and finite-line-height mismatches, including newly mounted status messages.

## Evidence and replay

- [Frozen implementation, full native operations and original attempts](../../atlas-evolution-139/README.md)
- [Exact actual source patch](actual-source.patch)
- [Integration and build script](integrate-build.py)
- [Publication and actual public-browser script](deploy.py)
- [Actual integration, build and publication receipts](https://github.com/susuky/productive-ui/tree/main/evidence/v08/release-checks/integration-142)
- [Complete raw native files, per-field comparisons and source snapshot costs](https://github.com/susuky/productive-ui/tree/main/evidence/v08/atlas-evolution-139)
- [Independent review of the preceding input](../../atlas-cold-134/phase1-sealed.md)

Independent reviewer149 operates this exact integrated build with its own preregistered workload. Its judgment is recorded separately from the builder and integration checks.

## Retained execution attempts

The first integration launch stopped while opening a log in a directory that had not yet been created; the product script had not started. The first publication launch stopped at the Playwright import before any asset mutation. Both original outputs are retained. Creating the owned evidence directory and selecting the existing shared Python environment completed the same prepared integration and publication scripts. The integration worker and final publication worker both exited 0.
