# Reproduce Kanso 512

## Source reconstruction

Start from complete frozen Kanso 508. Its [reproduction instructions](../kanso-collection-508/REPRODUCE.md) describe the preceding public chain.

From the repository root:

```sh
node docs/reviews/v08/kanso-wrap-512/prepare-kanso512.mjs \
  /path/to/complete-kanso508-source /path/to/new-kanso512-source
```

The destination must be new. The helper copies the complete 573-file source, excludes dependencies, dist, Git metadata and Python/Vite caches, and applies the two exact public owners. The executed reconstruction matched all 573 final source files byte for byte. See [SOURCE-MAP.json](SOURCE-MAP.json) and the [replay receipt](../../../../evidence/v08/kanso-wrap-512/SOURCE-REPLAY.json).

Use the existing dependency workflow and run `npm run build -- --outDir <owned dist>`. The final normal TypeScript/Vite build exited 0.

Authorized workspace locators:

- Frozen source: `.artifacts/kanso-wrap-512/source`
- Complete reconstructed source: `.artifacts/kanso-wrap-512/public-replay`
- Matching final build: `.artifacts/kanso-wrap-512/dist`
- Existing read-only dependencies: `/home/nvidia/ping/kanso/node_modules`
- Node used: `/home/nvidia/.nvm/versions/node/v24.22.1/bin/node`
- Launcher: `docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs`

```sh
node docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  /path/to/kanso512-source /path/to/kanso512-dist /path/to/new-private-data <assigned-free-port>
```

The launcher also uses the next port. Keep data, cache, exports and browser storage in owned private paths.

## Native input and routes

The original fixture is a private input at `evidence/v08/kanso-overview-472/input-complete-workspace.zip`. Import it into an empty destination through **設定** and the existing native file input. It contains 38 notes, 148 versions, 25 attachments and one capture draft with its media.

Use the same browser context through import, normal reload and native export so that browser-local draft storage stays present. The final author export used the native Save picker. Full archives and raw comparisons remain private.

- Collection: `?view=home`
- Original writing note: `?note=248070a7-c870-4b91-ae22-f84eb4868485`, full rendered body 1,594 characters.
- Existing language selection: `?view=home&locale=zh-TW` or `?view=home&locale=en`.
- Native search: open the existing search palette, enter **雨天** and use its existing result opening controls.

## Matched conditions

Observe the collection at 1024×768 with sidebar expanded, all notebooks/types, empty collection query and scroll at the top. Keep the original 38 full titles and their order. Character-range line boxes identify whether the first prefix's existing delimiter is alone on a line.

Normal retained states are 1440×900, 390×844 and 320×568. The changed 1024 surface also has two 200% text observations using the shipping Skill's existing `text-enlargement.mjs`: root plus descendants, and descendants with a fixed root. Font readiness and a bounded geometry-stability observation precede screenshots.

For native search, use 320×568, original query **雨天**, and the same five results in each app language. Compare date labels with the current app locale while preserving the underlying timestamp, timezone, result strings, highlights and order.

The native collection return sequence's shared 52→0 scroll observation is recorded in [FIRST-FAILURES.md](FIRST-FAILURES.md). Focus restoration and unchanged original values are recorded separately.

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) is the exact publication scope. It includes the four existing508 primary images used as comparison dependencies.
