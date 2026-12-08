# Svelte source variants 237

## Result

The candidate supports two real Svelte DOM alternatives in the current component, then writes the accepted markup to source. The ordinary four-order page retains its search, selected order and unfinished note through both comparisons, two source applications and two complete Chrome restarts.

Root integrated the exact tested four-file candidate after inspecting the matched desktop and final 320-wide screenshots. Root executed the replay. `native-2` passed all eight steps with zero page errors, zero console errors and zero compiler warnings in all seven product builds. The first run is preserved.

## Integration scope

Apply `evidence/v08/svelte-variants-237/source.patch`, or copy the four corresponding files from `evidence/v08/svelte-variants-237/overlay/`.

| Canonical path | Change |
| --- | --- |
| skills/productive-ui/scripts/svelte-source.mjs | New 128-line helper. Resolves the project's Svelte compiler, finds one literal-id container in the modern AST, compiles complete alternatives, and prepares exact install/accept/cancel edits. |
| skills/productive-ui/scripts/select-design.mjs | Optional preview event from the existing picker. Original, Pick again and Cancel restore the original branch; Close after a successful Accept retains the accepted preview until reload. |
| skills/productive-ui/scripts/live-source.mjs | Passes the optional preview event to the existing picker. The literal source writer is unchanged. |
| skills/productive-ui/references/live-design.md | Documents the Svelte workflow and cleanup. |

The patch does not include SKILL.md or the newly integrated schedule route. This agent made no canonical, staging or commit changes.

## How it works

The selected outer container stays mounted. Its children become temporary Svelte if branches driven by a writable store in the same component scope. The alternative markup refers to the original search result, selection handlers and bound note object.

Every candidate is compiled as a complete component before the install edit is returned. The temporary comparison component is compiled too. Accept uses the existing exact-region writer to retain the selected child markup and remove the injected imports, store, listener and branch scaffold. Unrelated source changes remain: the replay changes the document title while the first comparison is open and verifies that the accepted source keeps that change exactly.

Original and the two alternatives use the same application state. The product's normal localStorage draft flow preserves that state during the initial rebuild and browser reopening.

## Ordinary product and evidence

The fixture has four orders, keyed each blocks, paid/unpaid if branches, long CJK customer names, selection, a search field and a note form with Save and Restore. The first comparison switches an actual table structure to a summary list plus selected-order article. The second comparison targets a different container and switches an actual inline textarea structure to an editor wrapper.

The replay starts with a native search for `林`, selects `S-1046` and types an unfinished multiline note. It then checks:

1. The full persisted draft, displayed note, selected id and visible order ids remain equal across compact, summary and Original.
2. Search, empty results, paid/unpaid rendering and order selection still operate inside the temporary comparison.
3. Accept produces the expected complete source bytes, keeps the concurrent title edit and removes temporary Svelte code.
4. Closing the picker and rebuilding leaves no preview adapter in the product bundle.
5. A completely closed and newly launched Chrome process reads the accepted source and the persisted unfinished note.
6. The second container comparison preserves a newly edited note across textarea removal and remount.
7. The second Accept and another complete Chrome restart retain both source decisions.
8. Native Save, subsequent edit, Restore, reload, search and order selection still work.

The two Chrome restarts reuse the product's persistent profile while the local HTTP server remains running. Final cleanup closes Chrome and the server and removes the owned profile.

## Runs

| Run | Result | Record |
| --- | --- | --- |
| native-1 | Step 01 passed. Step 02 hit Playwright strict mode because its wait locator correctly matched two table rows. Both complete markup candidates and the comparison had already compiled. | evidence/v08/svelte-variants-237/native-1/result.json |
| native-2 | 8/8 passed. The wait uses `.first()`; exact row counts and DOM assertions remain. | evidence/v08/svelte-variants-237/native-2/result.json |

Root preserved `evidence/v08/svelte-variants-237/replay-native-1.mjs` and the original failure result. The candidate helper and product fixture did not change between those runs.

The first file-write orchestration attempt failed on a nested JavaScript template literal before any file operation. The quoting was corrected and the files were then created.

## Screens to inspect

All paths below are under `evidence/v08/svelte-variants-237/native-2/screens/`.

| State | Before | Accepted first round |
| --- | --- | --- |
| 1280 wide; query, selection and unfinished note held constant | before-draft.jpg | round1-accepted-desktop.jpg |
| 390 wide; same state | before-390.jpg | round1-accepted-390.jpg |
| 320 wide; same state | before-320.jpg | round1-accepted-320.jpg |

The original four-order page is `before-desktop.jpg`. Real alternatives with the picker are `round1-compact.jpg`, `round1-summary.jpg`, `round2-inline.jpg` and `round2-expanded.jpg`. The second accepted source is shown by `final-desktop.jpg`, `final-390.jpg` and `final-320.jpg`.

Candidate and accepted component sources, exact edit proposals and accepted decisions are retained in `native-2/source/`, `round1-proposal.json`, `round2-proposal.json` and the two accept JSON files.

## Replay

The private package file is `.artifacts/svelte-variants-237/runtime/package.json`, with Svelte 5.60.2 and esbuild 0.28.2. Root installed 21 packages in that private directory. The project dependency file remains unchanged. Playwright comes from the existing repository dependency.

The current runner is `evidence/v08/svelte-variants-237/replay.mjs`. Use a fresh run name:

~~~sh
node evidence/v08/svelte-variants-237/replay.mjs native-3
~~~

The runner creates a new evidence directory, copies the ordinary fixture into the private runtime, serves it on an ephemeral loopback port and launches headless Chrome at:

~~~text
/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome
~~~

It records failures before cleaning an unaccepted scaffold and closing its owned resources. Existing run evidence is retained.

## Sources used

- [Svelte compiler](https://svelte.dev/docs/svelte/svelte-compiler): modern AST, literal attributes, source positions and full-source compilation.
- [Svelte stores](https://svelte.dev/docs/svelte/svelte-store): writable store and component subscription.
- Existing Productive UI `live-source.mjs` and `select-design.mjs` for source application and the native picker.
