# Native execution mechanics

## Candidate locations

- Source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-summary-520/source`
- Dist: `/home/nvidia/ping/productive-ui/.artifacts/atlas-summary-520/dist`
- Public source map: `docs/reviews/v08/atlas-summary-520/SOURCE-MAP.json`
- Runtime launcher: `/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-settings-473/launch-atlas.py`
- Node: `/home/nvidia/.nvm/versions/node/v24.22.1/bin/node`
- Browser: `/usr/bin/google-chrome`

Run the launcher with `--dist`, `--backend-root`, `--state NEW_OWNED_ABSOLUTE_DIRECTORY`, and `--port OWNED_PORT`. Set `NODE_BINARY` to the node path above. The launcher writes a private access file in its state directory. Each runtime/profile/recipient belongs to its reviewer. Keep authentication files private.

## Import through the product

Use the original native archive at `/home/nvidia/ping/productive-ui/evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas` for an original active workspace. It contains 409 records, seven media items, and 11 local drafts. Use a newly created empty recipient.

At sign-in, choose English from the locale select, enter a reviewer-owned username and that runtime's access code. Sign in. The empty account presents `Bring your history`; follow it. Open the existing backup restore disclosure, choose the `.atlas` file with its native file input, accept the confirmation dialog, and activate `Confirm or resume restore` once. The restore status reports completion and its record/media/draft counts.

The original workspace's current Friday workout has three completed sets and two planned sets. Continue it through Today. Existing Log controls, Finish workout, Back to Today, Workouts, and the recent-workout link operate through the product.

For an already completed version of that same workspace, `/home/nvidia/ping/productive-ui/.artifacts/atlas-meaning-518/private/after-after.atlas` is an existing native export. It contains Bench Press 45 × 6 at RPE 8.5 and Dumbbell Incline Row 18 kg/hand × 9 at RPE 8, followed by Finish. Choose the archive that matches the review's stated starting state.

## Export through the product

Open `Data and settings`, then `Download current backup`. The headful browser opens the operating-system Save dialog. Inspect the actual window and its geometry, enter an absolute reviewer-owned path in the filename field, and activate Save. Wait for `Complete backup saved.` in the product, then read the saved file. Keep native archives and raw record data private.

## Native container format

A native archive starts with UTF-8 `TRAINING-ATLAS-BACKUP\n`, a four-byte little-endian manifest length, then its JSON manifest. Remaining chunks contain an existing 32-byte chunk ID, four-byte little-endian payload length, and the payload. Manifest entry chunk references identify the payload parts. Those IDs serve only to look up the archive's existing container entries.

The records entry is NDJSON with `type` and `value`. Header values hold `ownerId` and native drafts. Restoring into an empty recipient maps record `userId`, header `ownerId`, the plan draft owner field/key prefix, and session-note draft owner field/key prefix. Compare every other value directly. Compare complete media entry metadata and raw media byte sequences. Do not print credentials, full notes, record dumps, or owner UUIDs into public evidence.

## Runtime ownership

Use a fresh verified-free display, ports, state directory, and browser profile. Record owned process groups as they are started. Close browser contexts, stop only those owned process groups, verify those ports and the display have closed, and drain the existing controller output before handing the runtime slot back.
