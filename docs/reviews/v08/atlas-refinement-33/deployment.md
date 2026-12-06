# Atlas refinement 33 — root integration and deployment

The browser bundle and the existing backend restore contract must be deployed together. The candidate was tested against an isolated backend and a new synthetic account. Root owns actual integration and service operations.

## Exact change set

| Path | Change |
| --- | --- |
| `apps/web/src/components/FirstDaySetup.tsx` | Single primary first-use action and existing secondary entries |
| `apps/web/src/components/FirstDaySetup.css` | Selected olive/charcoal composition and compact phone support band |
| `apps/web/src/components/TodayOverview.tsx` | Empty-account composition selected before the ordinary metric layout |
| `apps/web/src/pages/Nutrition.tsx` | Compact photo entry; daily secondary controls in existing date options |
| `apps/web/src/pages/Nutrition.css` | Compact phone date/metrics layout and full-size options icon |
| `apps/web/src/pages/Training.css` | Save positioned immediately after sparse working content |
| `apps/web/src/components/SetLogger.tsx` | Persisted-set Undo by native ID; read tombstone, call restore capability, refresh; retry retained on failure |
| `packages/storage/repository.ts` | Optional `restoreSet` capability, implemented in IndexedRepository through existing `writeOperation` and outbox |
| `packages/domain/validate.ts` | Existing explicit restore action accepts `sets` and `memories` |
| `apps/api/src/api-contracts.ts` | Existing HTTP/sync restore-kind condition accepts `sets` and `memories` |
| `tests/set-restore.test.ts` | Existing-outbox/real-sync/fresh-snapshot proof; ordinary tombstone put conflict; local write rollback and retry |

[Exact patch](source.patch), [before/after path preconditions](changed-paths.json). The ten existing files directly matched the observed actual source when the packet was assembled; the test path was new. Recheck before applying and preserve subsequent concurrent edits. Apply these hunks to the current actual tree and build from that integrated tree so that concurrent work outside this patch is also present in deployed assets. The frozen candidate remains the review reference.

No migration, schema version change, table change, new endpoint, new dependency or data rewrite is needed. `DomainService` is unchanged: an ordinary `put` against a tombstone still receives `delete-vs-update`; an explicit restore uses the existing revision check and transaction. Native mobile bridge code is unchanged. Persisted-set Undo is displayed when the current repository exposes `restoreSet`; the browser IndexedDB repository implements it.

## Observed actual serving arrangement

Read-only process and cgroup inspection found:

| Unit | Observed PID | Listener | Database | Browser assets |
| --- | --- | --- | --- | --- |
| `training-atlas-api-main.service` | 1608473 | 127.0.0.1:3001 | `/home/nvidia/ping/training-atlas/.state/verification.sqlite` | Default `apps/web/dist` |
| `training-atlas-api-preview.service` | 1629854 | 127.0.0.1:3015 | `/home/nvidia/ping/training-atlas/.state/uiux-pro-max.sqlite` | `.state/instances/preview/web` |

Both run Node 24.15.0 with `--experimental-transform-types` and `scripts/local-server.ts`. The existing main unit has `CanReload=no`, `KillSignal=15`, `TimeoutStopUSec=1min 30s`, and `Restart=on-failure`. Evidence: [runtime properties](../../../../evidence/v08/atlas-refinement-33/actual-api-deployment-readonly.json), [unit properties](../../../../evidence/v08/atlas-refinement-33/actual-api-service-properties.txt).

The domain validator and operation contract are static module imports. Editing those files does not change the already-running API process. The existing local-server shutdown handler clears its intervals, closes event streams, closes the HTTP server, closes the application and database, then exits. The normal service restart therefore uses the application's existing graceful shutdown path. No service-unit edit or daemon reload is required for this patch.

## Minimal coordinated sequence for root

1. Integrate the exact source patch while preserving the dirty tree and current work. Run the focused contract test against the integrated source and build its frontend.
2. Apply the two backend contract changes before making the new Undo UI available. Existing clients continue to use ordinary put/delete and memory restore.
3. Use the existing user service to gracefully restart **the main API**. Preserve its current environment and database path. Preview and coach worker services are separate and need no operation for this browser/API change.
4. Publish the integrated browser build through the existing frontend deployment path.
5. Preserve the main instance’s existing OAuth-only configuration (`LOCAL_DEV_AUTH_ENABLED=false`, no `DEV_AUTH_SECRET`, existing `api-main.env`). Run an isolated runtime of those exact integrated sources with its own database and synthetic account. Author the fixture through the UI, confirm delete → Undo → save → applied sync, then sign in through another fresh context and compare complete native exports. Verify the real main service’s restart, deployed assets and existing authentication boundary without changing production authentication or impersonating a user.

The concrete existing service command, for execution by root after source integration, is:

```sh
XDG_RUNTIME_DIR=/run/user/1000 DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus systemctl --user restart training-atlas-api-main.service
```

The builder did not execute this command or mutate either actual API service. Its first read-only `systemctl --user show` lacked the user-bus environment; the subsequent read used the environment shown above and succeeded.

## Verification commands and evidence

The private backend ran:

```sh
node --experimental-transform-types --test tests/set-restore.test.ts tests/memory-lifecycle.test.ts
```

Result: 10 passed, 0 failed. This includes the original memory lifecycle suite and two new tests of the existing native path. [Final test log](../../../../evidence/v08/atlas-refinement-33/restore-contract-tests-03.log).

The browser build ran `npm run build -- --outDir .../dist-candidate` successfully. The frontend TypeScript check passed with the existing project configuration scoped to all browser sources. The starting private source omits unrelated upstream modules/test helpers, so the whole-tree typecheck's identical baseline errors are recorded separately in the evidence directory.

The full live UI proof on a newly authored account is [native-full-comparison.json](../../../../evidence/v08/atlas-refinement-33/native-full-comparison.json). Its real `restore` operation and `applied` receipt are [verified-restore-sync-accepted.json](../../../../evidence/v08/atlas-refinement-33/verified-restore-sync-accepted.json). Eight full native rows retain every data value, ID, owner, creation time and relationship; only the restored set's revision and update time change.

## Private runtime handover

- Frontend review build: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/dist-frozen`.
- Backend used for proof: `/home/nvidia/ping/productive-ui/.artifacts/atlas-refinement-33/backend-candidate`.
- Preserved private runtime database: `.artifacts/atlas-refinement-33/verified-runtime/atlas.sqlite`; its process is stopped and port 19211 is released.
- Private credentials: `.artifacts/atlas-refinement-33/verified-runtime/local-development-access.json`.
- Launcher: `.artifacts/atlas-refinement-33/start-candidate-restore.py`.
- ll1 task: `c1bb546817af429da7abc9ab9c516e8a`; candidate server process: `385a8e7e41d74c5bb16dd021669b58f9`.
- The rejected ordinary-put runtime remains in `.artifacts/atlas-refinement-33/candidate-runtime`; its frozen browser build is `dist-failed-put`.
- Original reference frontend `/tmp/atlas-v08/dist-iteration30-merged` is unchanged.
