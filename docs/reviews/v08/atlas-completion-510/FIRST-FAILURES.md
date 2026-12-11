# Atlas 510 — first failures

## Product observation: ATLAS507-01 on frozen Atlas 506

After successfully completing today's original active workout, Back to Today retained the Recent log scope. The completed record was absent until the person selected Today. This was reproduced through the native 3/5 → 4/5 → 5/5 → Finish path. The baseline receipt records one extra scope action and preserved native data.

The 510 correction belongs to the existing completion-success callback. It selects Today only for a current-day workout whose return path is overview. The original review 507 remains associated with Atlas 506.

## Driver: unbounded animation promise wait

The first baseline attempt used `Promise.allSettled` over animation `finished` promises. After native Finish, this wait did not return. The original five-set checkpoint was already written privately.

The same owned X161 browser window was reloaded. The pending evaluation then reported `Execution context was destroyed, most likely because of a navigation.` This was the driver's interrupted wait. A readonly native read confirmed the session had completed. The next module resumed from that saved state and performed Back to Today, a normal Today reload and opening the record. Log and Finish were each performed once.

The driver was changed to the previously used bounded observation of finite animations' running state. The product's animation source and native data were preserved. Both final comparison frames show the post-return, normally reloaded Today page. The baseline's earlier recovery reload is retained in the operating history.

The exact first driver modules, error and native observations remain private under the task's artifact directory. The public [recovery receipt](../../../../evidence/v08/atlas-completion-510/FIRST-DRIVER-RECOVERY.json) records the bounded facts.

## Successful final checks

Normal typecheck and build exit 0. The original media dependency is present in the first 510 build. Complete source replay, native completion, ordinary unfinished return and the historical-date method boundary all complete as reported. No product retry or extra UI was added for the driver issue.
