# Native pending-export reproduction

## Exact preserved inputs

- Unchanged335 source/dist: `.artifacts/actual-refinement-344/baseline335/`.
- Closed original failure profile/runtime: `.artifacts/actual-refinement-344/private-preserved-pending-failure/{profile,runtime}`.
- Full native archive missing the local paragraph: `evidence/v08/actual-refinement-344/private/baseline-actual-pending-export.zip`.
- Full later synced control: `evidence/v08/actual-refinement-344/private/baseline-synced-complete.zip`.
- Exact344 after-fix pending export: `evidence/v08/actual-refinement-344/private/pending-after-exact.zip`.
- Full input and genuine text: `private/input/complete-input-344.zip`, `015-baseline-reproduction-input.json`, `021-pending-input.json`.

The closed profile is associated with origin http://127.0.0.1:26740. Copy both profile and runtime into a separately owned reproduction directory. Use that origin only when it has been assigned to the reproduction task and is free. Preserve the original copies.

## Native sequence

1. Start the unchanged335 candidate with the copied runtime and closed profile. The complete original workspace is already present.
2. Keep HTTP available but close the sync WebSocket. The recorded controlled condition used code1013 for new /sync connections.
3. Open note0a9dee78-39d4-4d02-b355-c6fec7a8f595 through the UI. Its visible final local paragraph begins「交接核對：佩如先把門檻高度記為待實測」.
4. Read the native button accessible name「已存本機・待同步」. Body innerText excludes this icon-only status.
5. Use 設定→匯出工作空間. In335, the paragraph is missing from workspace.json and the corresponding document binary. Existing profile still retains it.
6. Permit sync and reopen the same profile. The native control includes the paragraph, and the server creates a later automatic version.
7. Repeat steps1–5 on a separate identical failure-profile/runtime copy with344 source/dist. The pending export includes the paragraph in both JSON and the native document; all41 existing versions and11 attachments remain intact.

The first earlier attempt had already reached「已同步」and exported successfully. It remains recorded as020;024 is the actual pending omission.052/053 show the matching after-fix result.

## Complete cold-to-migration continuation

087→088→089→090 record all owned processes closed, offline before first navigation, normal service-worker opening, then a separate real no-store network failure withSW/cache bypass.091 is real offline input;092 is the full native difference from the online baseline.093/094 preserve the HTTP-online/sync-pending export.095/096 are the later synced control.

Import1 deliberately uses the48-version pending archive.097/104 prove native empty→full restore.099/100/101 record new handoff writing and an original-note edit.102/105 prove the second empty installation→full restore.106–109 record final full UI reading, histories, original downloads, draft, and unchanged native output.

All complete ZIPs and profiles remain private. The public result files include counts, actual statuses, actions and direct-byte outcomes.
