# Reproduce Kanso 508

## Reconstruct the source

The baseline is complete frozen Kanso 504. Its [reproduction instructions](../kanso-search-504/REPRODUCE.md) and [public helper](../kanso-search-504/prepare-kanso504.mjs) provide the preceding layer.

From the repository root:

```sh
node docs/reviews/v08/kanso-collection-508/prepare-kanso508.mjs \
  /path/to/complete-kanso504-source /path/to/new-kanso508-source
```

The destination must be new. The helper copies regular source files, excludes dependencies, dist, Git metadata and Python/Vite caches, then applies the two public owners. The executed helper reconstructed all 573 files with complete byte equality to the frozen author source; 571 are unchanged from 504. See [SOURCE-MAP.json](SOURCE-MAP.json) and the [actual replay receipt](../../../../evidence/v08/kanso-collection-508/SOURCE-REPLAY.json).

Use the existing project dependency workflow and run `npm run build -- --outDir <owned dist>`. The selected author's normal TypeScript/Vite build exited 0.

Authorized workspace locators:

- Complete replay: `.artifacts/kanso-collection-508/public-replay`
- Frozen author source: `.artifacts/kanso-collection-508/source`
- Matching build: `.artifacts/kanso-collection-508/dist`
- Read-only installed dependencies used locally: `/home/nvidia/ping/kanso/node_modules`
- Existing native launcher: `docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs`

```sh
node docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  /path/to/kanso508-source /path/to/kanso508-dist /path/to/new-private-data <assigned-free-port>
```

The launcher also uses the next port. Keep its data, browser context, cache and output private and owned.

## Original native input and collection route

The original fixture is a private input at `evidence/v08/kanso-overview-472/input-complete-workspace.zip`. It contains 38 notes, 148 versions, 25 attachments and one capture draft with its media. Import through **設定** and the existing native file input into an empty destination.

The collection refined here is **筆記總覽**, route `?view=home`, owned by KnowledgeDesk. The compact **所有筆記** list is a separate existing view.

Use 1440×900, 390×844 and 320×568 for the matched conditions. The input titles, identity, body and order stay unchanged. Inspect the original and working note titles in the same list. Traverse all notes with native wheel input, open the last note, and return. The original workshop note locator is `248070a7-c870-4b91-ae22-f84eb4868485`; its full rendered body has 1,594 characters.

The existing collection filter with **十二月計畫** produces five original results. Open the original note and return to check query, order, scroll and focus. The 200% text observations apply only to the changed collection surface and retain the same original titles.

For complete native export, retain the browser context used for native import. Capture drafts reside in browser IndexedDB; a new ephemeral context has separate draft storage. The final author check used a new empty recipient, normal reload and export in that same context. Save through the native picker and compare complete native values with the original input. The [initial context omission](FIRST-FAILURES.md) remains recorded.

## Retained alternative

B's exact CSS is [directions/b-visual-direction-444.css](directions/b-visual-direction-444.css). Applying that single owner over complete 504 recreates the rendered alternate composition; it uses the original 504 KnowledgeDesk component. A's exact CSS and selected component are in the public source overlay. The [direction receipt](../../../../evidence/v08/kanso-collection-508/03-two-directions-summary.json) records both normal builds and observed frames.
