# Replay notes · cold review 345

The complete replayable input is `evidence/v08/novice-product-cold-345/actions.jsonl`: each entry has its timestamp, stable action id and exact asynchronous JavaScript. `results.jsonl` retains every result and first failure. All original prose, file bytes and native inputs are saved; reproducing a fixture does not require reconstructing it from this narrative.

## Environment

- Node: `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`
- Chrome: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`
- Playwright: existing project installation, imported by `controller.mjs`
- Server: Python standard library, copied `candidate/server.py`
- Product servers: 26760 (normal), 26761 (restore one), 26762 (restore two)
- Review controller: 26769
- Allowed review range: 26760–26779

For an independent rerun, copy the reviewer driver and fixtures into a new authorized reviewer directory, point the driver's DOC/EV/PRIV constants at that new copy, and allocate its own permitted ports. This preserves the original frozen evidence. The candidate application files remain unchanged.

## Launch and interaction contract

The normal seed is `candidate/final-native-work.json`. The copied launcher takes the selected port, own data directory and optional seed:

```sh
sh /home/nvidia/ping/productive-ui/docs/reviews/v08/novice-product-cold-345/candidate/start.sh 26760 /home/nvidia/ping/productive-ui/.artifacts/novice-product-cold-345/runtime
```

The actual review used only own runtime directories. Launch `controller.mjs` with the supplied Node executable. It exposes browser contexts through `launch(name, viewport, mobile, offline)` and accepts one JSON object per stdin line:

```json
{"id":"example","code":"const p=await launch('desktop',{width:1440,height:1000});await p.goto('http://127.0.0.1:26760/');return await capture(p,'example');"}
```

Actions use DOM roles/labels, normal form fill/select/tap/click, file-input upload and download events. Reads of native state and original bytes are verification. No application internal mutation handler is invoked to replace UI work.

Run action entries in order and observe each result before proceeding. The log also includes evidence-reading/report-writing entries; those are inspection and publication, not product actions. Browser/server lifecycle transitions described below are outside ordinary click entries.

## Lifecycle

1. Start the copied product with the final native seed and a new own runtime. Launch independent desktop and phone persistent profiles. Record first view before intake.
2. Follow the logged intake/draft/edit/payment actions. The full fixture is `inputs/new-work.json`. Original binary/text files are in `inputs/`.
3. Keep the first failed `redo-complete-rolls-and-final-payment` result. Its next-stage click was immediate. The subsequent logged captures preserve both profiles, and the next successful progression uses a short pause after each completed stage.
4. Open the actual downloaded HTML in the independent recipient context. Download each original through its link and compare bytes with the input.
5. Follow keyboard, touch, normal 320 px and text200 actions. Each text200 case reloads a normal baseline before setting condition A or B. Use the saved per-element measurements for exact ratios.
6. The bundled minimal Chrome extension calls `chrome.tabs.setZoom`. The exact native-zoom action and measurement are logged; no CSS zoom is used.
7. Export both profiles, close all contexts, exit the controller, stop the server, and verify the 20-port/process zero state. Retain the same profile directories.
8. Restart the controller alone. Launch the same persistent profiles with `offline:true` before first navigation. Navigate to the usual URL while the product server remains stopped. Record service-worker response, actual API failures and normal offline entry. Export the native workspace before changing anything and compare it with the pre-shutdown export.
9. After the offline checks and pending phone intake commit, restart the original server and allow ordinary synchronization.
10. Stop that server. For restore one, create a new empty server data directory and a previously nonexistent profile. Start `server.py` directly with `--bind 127.0.0.1 --port 26761 --source <candidate/final-source> --data <new-own-directory>`, with no seed argument. Capture/export the empty workspace, then use the UI import control with `restore1-input.json`. Capture the first resulting export.
11. Complete the logged between-restores intake, payments, all progress stages and delivery. Exact append text is in `inputs/between-restores-work.json`. Open its actual customer HTML and download all four originals.
12. Close restore-one browser/server. Repeat the genuinely empty procedure at 26762 with another new data directory/profile and `restore2-input.json`, using the phone touch context.
13. Close the final context and controller, stop the final server, drain their output, and verify all 20 ports and owned processes empty.

## Native comparison

The exports contain `format`, `version`, `state` and `files`. The logged comparisons use Node's `isDeepStrictEqual` on the complete native objects, separately report every state field, compare file order and metadata, and decode each original payload for `Buffer.equals`. Both restore comparisons passed on their first attempt. The original input and output JSON files are preserved in full.

The native objects contain generated IDs and timestamps created through UI work. A fresh replay generates its own values; its own before/after exports should be equal. The supplied evidence allows exact comparison of the original recorded run.

## Freeze

`score-frozen.json` and `review.md` are the independent product assessment. Any later Skill adoption analysis belongs in a separate file and does not revise the frozen score.
