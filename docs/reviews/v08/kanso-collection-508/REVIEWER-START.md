# Kanso 508 — neutral runtime entry

- Complete frozen source: `.artifacts/kanso-collection-508/source`
- Complete public replay: `.artifacts/kanso-collection-508/public-replay`
- Matching dist: `.artifacts/kanso-collection-508/dist`
- Installed dependencies used locally: `/home/nvidia/ping/kanso/node_modules` (read-only)
- Native launcher: `docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs`
- Original input: `evidence/v08/kanso-overview-472/input-complete-workspace.zip` (private input)

From the repository root, use the current Node installation:

```sh
node docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  /absolute/path/to/source /absolute/path/to/dist /absolute/path/to/new-owned-data <assigned-free-port>
```

The launcher also uses the next port. Use your own assigned display, browser context and data destination. Import the original ZIP into the empty application through **設定** and its existing file input. The original collection contains 38 notes.

The collection entry is **筆記總覽**, route `?view=home`. Normal note selection opens its existing editor. The original workshop note ID is `248070a7-c870-4b91-ae22-f84eb4868485`. Use the application's existing controls for navigation, search, editing, return and export.

Keep the same browser context when assessing imported capture drafts and export. These drafts use the application's browser-local IndexedDB. All original native input and output values stay private.
