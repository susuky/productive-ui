# Replaying ordinary evolution 183

Run from /home/nvidia/ping/productive-ui with /home/nvidia/ping/markword/.venv/bin/python. Use only the assigned ports 24386–24389 and an isolated profile under .artifacts/ordinary-evolution-183. Keep the source and evidence from 51/14/180 immutable.

## Complete native data and media acceptance

driver.py is the JSONL Playwright worker. It starts no server or browser until a command requests one. Commands are recorded with full arguments in events.jsonl. qualified-native.py is the final complete workload, using native field clicks, keyboard input, uploads, Save, downloads and import UI. It calls:

1. native-first-save.py — complete original long texts, original uploads, whole-field Undo/Redo, exactly one Save and reload.
2. native-full-workload.py — original secondary records, conversations and links, saved/pending replies, catalog, reservation, pending cart and pending book draft, plus all original images.
3. native-fresh-import.py — blank-profile import, full reexport, original image downloads, 80 ms keyboard Undo/Redo, one Save/reload and restoration of the saved/pending source snapshot.
4. native-cold.py — close all owned contexts and server, assert owned ports closed and browser inventory empty, start new about:blank Chromium already offline, navigate, export, edit, Save/reload, then a new blank-profile import/reexport.

Before invoking qualified-native.py on a fresh driver, load compare-native.py, visual-native.py, and the close_owned/listening/owned_chromium helper definitions from native-cold.py. The original session loaded those helpers during the initial complete cold run. Supply the fixture variables s=f["stillwork"] and b=f["bookshop"]. Run in a new evidence subdirectory to preserve all retained runs. The final run used profiles qualified-native, qualified-fresh-import and qualified-final-restore.

The three read-only media files are those listed in ordinary-cold-180/fixtures.json. Original file selection order and lastModified values are part of the direct comparison. No storage injection or test-only product mutation is used.

## Exact abrupt-failure reproduction

replay-unhandled180.py and its matching .mjs reproduce the original failure on Bookshop14. replay-final-abrupt.py and its matching .mjs use the same complete original180 command corpus on Bookshop15. The wrapper sends the first 13 actual commands from ordinary-cold-180/commands.jsonl to the Node worker. The deliberately retained original download helper waits on an unhandled download promise. The original hidden MANRI17 download action times out, Node emits its uncaught error, and the wrapper terminates the entire owned process group.

After termination it records ports and df, launches a new Chromium at about:blank, sets offline before any application navigation, exports the entire book workspace before opening the editor, then reads and screenshots the pending description. The exact final run had no other owned browser/server alive. The final full comparison is raw/bk-exact-abrupt-final-full-comparison.json.

baseline-exact records a useful failed reproduction: using the later corrected download helper and a manual process-group kill did not lose the baseline pending draft. The unhandled original sequence did. candidate1-abrupt is retained as preliminary evidence; another owned native test was live during that early run, so it is not the final all-owned-off proof.

## Visual and keyboard replay

visual-native.py captures normal and actual computed 2× font/finite-line-height frames at 1440×1000, 390×844 and 320×640. Root remains 16px and zoom remains 1. The final Bookshop frame helper scrolls its form body with a native wheel action before capture. The final keyboard trace uses native Tab from the title through every field and cover control to Save.

Source before/after snapshots, raw comparisons, complete commands, preserved failed runs, and the final patch are indexed by source-manifest.json and README.md. Full snapshots live under evidence, so their inherited relative asset URLs do not enter the maintained docs static check.
