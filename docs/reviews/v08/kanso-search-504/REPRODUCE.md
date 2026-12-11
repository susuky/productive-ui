# Reproduce Kanso 504

## Source

The frozen baseline is complete Kanso 497. Its [reconstruction instructions](../kanso-list-497/REPRODUCE.md) and [helper](../kanso-list-497/prepare-kanso497.mjs) provide the preceding source layer.

From the repository root, apply this exact three-file overlay to a complete 497 source directory:

```sh
node docs/reviews/v08/kanso-search-504/prepare-kanso504.mjs \
  /path/to/complete-kanso497-source /path/to/new-kanso504-source
```

The destination must be new. The helper copies source files while excluding dependencies, build output, Git metadata and Python/Vite caches, then applies the three public owners. It does not copy native user state.

The executed reconstruction produced 573 files, all byte-equal to the final author source. See [SOURCE-MAP.json](SOURCE-MAP.json) and the [replay receipt](../../../../evidence/v08/kanso-search-504/SOURCE-REPLAY.json). The frozen author normal build ran `npm run build -- --outDir <owned dist>`; TypeScript and Vite both completed with exit 0.

Workspace locators for an authorized local replay:

- Complete source: `.artifacts/kanso-search-504/public-replay`
- Author source: `.artifacts/kanso-search-504/source`
- Matching built application: `.artifacts/kanso-search-504/dist`
- Existing native launcher: `docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs`

Run the existing launcher with source, dist, a new owned data directory and an assigned free port:

```sh
node docs/reviews/v08/release-checks/current-refinements-456/launch-kanso.mjs \
  /path/to/kanso504-source /path/to/kanso504-dist /path/to/new-private-data 30580
```

Use the current Node installation and the project's existing dependency workflow. In the executed local replay, the owned source directory uses the already installed dependencies through a read-only dependency link.

## Native input and views

The original native fixture is a private input at `evidence/v08/kanso-overview-472/input-complete-workspace.zip`. Import it through **設定** and the existing native file input into an empty destination. It contains 38 notes, 148 version records, 25 attachments and one capture draft. No archive download link is included in this publication.

Open the original workshop note through the normal application. Its note locator is `248070a7-c870-4b91-ae22-f84eb4868485`; its complete body is 1,594 characters. All notes are available through **所有筆記**.

For the matched search observations:

1. Use 1440×900, 390×844 and 320×568.
2. Open ordinary workspace search with its existing control or Ctrl+K.
3. Enter **雨天** and wait for the existing search-busy state to clear.
4. Observe the five results, their full titles, visible matched excerpt, notebook and date.
5. Use ArrowDown and Enter, return with browser Back, then scroll to and click the final result. Return and close search with Escape.

For the compact desktop list, open the original note and use **展開筆記清單**. A fresh 504 workspace defaults to 352px; existing saved width preferences remain in force. Traverse the full list using the normal wheel. The original row sizing is retained.

The [matched pairs](MATCHED-PAIRS.json), [benchmark](BENCHMARK.json), [final native actions](../../../../evidence/v08/kanso-search-504/15-final-native-search-actions.json) and [native preservation receipt](../../../../evidence/v08/kanso-search-504/16-complete-native-preservation.json) record the executed conditions.
