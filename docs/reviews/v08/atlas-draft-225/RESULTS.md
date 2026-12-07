# Training Atlas: publish restoration completion after local work is durable

**Delivered to the actual Training Atlas frontend.** The restored record list, pending plan draft, and original attachments now finish before the first completed status appears. The actual public entry loads module `index-BLCx6WUc.js`.

## Observed failure and correction

The previous frontend published the server's completed state before awaiting its local synchronization and the native draft/original-media restoration. Leaving the panel at that first visible completion could unmount it before the remaining local work finished.

The change keeps those intermediate completed server responses displayed as running. The final completion remains after synchronization and the existing local restore operation. It changes three state assignments in `apps/web/src/components/BackupBundles.tsx`.

## Matched real-operation results

The input is the complete native 91-record, three-original-image Atlas archive. The original pending plan includes its full name, notes, two exercises, weights, units, and advanced values.

| Condition and operation | Before | Candidate |
|---|---|---|
| Normal restore, wait for the final detailed 91-record message | 34 checks pass | 34 checks pass |
| Hold the actual synchronization response while observing the earliest completion | Generic Completed appears with local records, draft, and original chunks still absent | Completion stays pending |
| Leave at the first completed status, then let the unchanged response finish | Records arrive; the pending draft and local original chunks remain absent | First completion occurs after records, the full draft, and original chunks are ready |
| Close the whole owned Chrome and server; start a new Chrome offline before navigation | Draft empty; all three originals report unavailable | Full original draft; all three original images open and download exactly |
| Full native export, import into an empty owned environment, continue editing and saving | Settled normal path passes | Settled normal path passes |

The held response contains the actual native records and is released unchanged. Its observed hold durations were 443.14 ms before and 290.84 ms after. These are scheduling observations; the comparison is whether completion is shown while the response is pending.

The normal replay preserves complete record/header values and all three complete original files; exercises full draft Undo/Redo, offline editing, pending and committed exports, empty-environment restoration, and subsequent saves. The final committed export has 94 records, with all 91 unrelated original records preserved and two recorded plan versions.

## Evidence

- [Before normal replay](../../../../evidence/v08/atlas-draft-225/before-normal-2/report.json)
- [Candidate normal replay](../../../../evidence/v08/atlas-draft-225/candidate-normal-2/report.json)
- [Before earliest-completion failure](../../../../evidence/v08/atlas-draft-225/before-causal-2/report.json)
- [Candidate earliest-completion result](../../../../evidence/v08/atlas-draft-225/candidate-causal-2/report.json)
- [Normal-observation qualification](../../../../evidence/v08/atlas-draft-225/completion-observation-qualification.json)
- [Actual source patch](actual-source.patch)
- [Deployment receipt](../../../../evidence/v08/atlas-draft-225/deployment/deployment.json)
- [Public browser result](../../../../evidence/v08/atlas-draft-225/deployment/public-browser.json)

## Retained attempts and scope

The first normal harness attempt used an ambiguous Technique notes locator; its output remains preserved. The qualified replay uses the actual named editor. The first timing observer watched the final detailed completion and therefore missed the earlier generic status; that unsuccessful causal attempt remains separate. The successful causal replay observes both actual completion messages.

The initial thin typecheck lacked read-only backend imports. The qualified private build includes those existing source dependencies and passes typecheck and Vite build. Original incomplete build logs remain preserved.

The actual deployment preserves 1,237 other captured files, keeps older built assets available, and changes the frontend source/static output. The backend process, configuration, database, and actual project's Git state are unchanged.

The sealed cold215 Atlas score remains 93/100 on its original input. This implementation record reports direct before/after operations; a later independent review evaluates the new frontend separately.
