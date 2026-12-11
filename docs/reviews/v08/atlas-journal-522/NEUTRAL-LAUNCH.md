# Native execution mechanics

## Candidate

- Complete source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-journal-522/source`
- Production dist: `/home/nvidia/ping/productive-ui/.artifacts/atlas-journal-522/dist`
- Source map: `docs/reviews/v08/atlas-journal-522/SOURCE-MAP.json`
- Runtime launcher: `/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-settings-473/launch-atlas.py`
- Node: `/home/nvidia/.nvm/versions/node/v24.22.1/bin/node`
- Chrome: `/usr/bin/google-chrome`

Run the launcher with `--dist`, `--backend-root`, `--state NEW_OWNED_ABSOLUTE_DIRECTORY` and `--port OWNED_PORT`. Set `NODE_BINARY` to the Node path above. Read the runtime's private access file from that owned state directory. Use a fresh verified-free display, ports, browser profile and empty recipient.

## Native workspaces

For the original active workspace, use:

`/home/nvidia/ping/productive-ui/evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas`

For a completed copy of that workspace, use:

`/home/nvidia/ping/productive-ui/.artifacts/final-acceptance-cold-521/atlas-final.atlas`

Both archives contain 409 records, seven media items and 11 drafts. The completed archive is 710,921 bytes. Its Friday session dated 2026-12-10 contains five completed sets. Choose the workspace stated in the review task and restore it into an empty recipient.

At sign-in, choose English from the locale select, enter a reviewer-owned username and the runtime's access code, then sign in. Follow `Bring your history`. Open the existing backup restore disclosure, select the archive through its native file input, accept the confirmation and activate `Confirm or resume restore` once. Observe the completed restore status.

## Product navigation

Today and Workouts are primary navigation links. Journal is available through the sidebar's `Review` disclosure. The adjacent `Plans` text is a separate link. Open Review, then Journal.

Journal has a `Journal view` select. Choose Day, use the period/date control to choose the source date, then close the existing Filters panel. A workout card can be opened with its arrow or with keyboard Enter. The workout's contextual return control is named `Back to journal`.

Use the existing mobile More destination when navigating at narrow widths. Keep source dates and the runtime's actual current date unchanged.

## Native export

Open `Data and settings`, then `Download current backup`. The headful browser opens the operating-system Save dialog. Inspect its actual geometry, enter an absolute reviewer-owned filename and activate Save. Observe `Complete backup saved.` before reading the file. Keep archives, authentication files, full notes, raw record data and private owner mappings outside public evidence.

## Existing container format

A native archive begins with UTF-8 `TRAINING-ATLAS-BACKUP\n`, then a four-byte little-endian manifest length and the JSON manifest. Remaining chunks contain an existing 32-byte chunk ID, four-byte little-endian payload length and the payload. Use the manifest's existing chunk references only for entry lookup.

The records entry is NDJSON with `type` and `value`. Header values contain the owner ID and drafts. An empty-recipient restore maps record `userId`, header `ownerId`, plan-draft owner fields/key prefixes and session-note owner fields/key prefixes. Preserve all other complete values in comparisons. Compare full media metadata and raw bytes.

## Runtime ownership

Keep each runtime, profile and state directory under its reviewer-owned scope. Record the process groups started by the controller. Close the browser contexts, stop only those owned groups, verify the owned ports/display are gone and drain the same controller before handing off.
