# Reproduction and operation notes — cold review 135

These notes reproduce the frozen Phase 1 workflow. The original command/event stream is `evidence/v08/kanso-cold-135/driver-operations.jsonl`. It retains failed commands, tracebacks, subsequent corrections, original observations, and final deduction records. The report remains 92/100.

## Environment and boundaries

Repository: `/home/nvidia/ping/productive-ui`. WebCodex task: `e346948821a942f3b07712f6bee2f6dc`. Use WebCodex ll1 with `cwd: "."`. Its native browser-tool inventory was empty; the installed Playwright runtime was used.

Python: `/home/nvidia/ping/markword/.venv/bin/python`.

Chromium: `/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`.

Runtime distribution: `.artifacts/release-integration-133/dist-integrated-actual`.

Permitted neutral launcher: `.artifacts/kanso-cold-135-launcher.mjs`. It accepts the distribution directory, isolated data directory, and HTTP port; it imports the unchanged backend and starts with `seed:false`. The actual Kanso repository was used only by that launcher.

Before creating profiles or evidence, `df -P /` reported 76%, below the strict 80% guard. A used 24272/24273; B and the later fresh C used 24274/24275. Each pair was checked free before launch. Shared 19544 stayed alive throughout.

Example launch contract:

```sh
node .artifacts/kanso-cold-135-launcher.mjs .artifacts/release-integration-133/dist-integrated-actual .artifacts/kanso-cold-135/runtime-a 24272
```

Fresh imports used `runtime-b` and later `runtime-offline-import`, with distinct browser profiles. No repo/dependency copy or build was created.

## Native workload creation

1. On the empty screen, enter the main long title in “第一篇筆記標題” and select “開始書寫.”
2. Paste the entire authored main text into the native contenteditable “筆記內容” using clipboard permission and Ctrl+V. Source: `original-workload.json`.
3. Create the three project notebooks using “新增筆記本.” For “現場原始記錄,” open “上層筆記本” and choose the native option “港灣夜行研究.”
4. Move the main note to the project notebook using “移至…” and the native role=option notebook picker.
5. Create the remaining notes in their intended notebooks, using their complete titles/text. Create the rain note under Mara using the note’s native “新增子頁面” action.
6. Establish the six workload relationships using “建立知識關係,” “目標筆記,” the target option, “新增關係類型,” “關係標籤,” and “建立關係.”
7. Add the two main-note tags through “筆記標籤” and mark it favorite through the header note menu.
8. Open the image-index note, select “圖片,” and set the native “選擇圖片檔案” picker to each original PNG. The native insertion completes automatically.

The export’s native records are authoritative for IDs/fields. `native-note-ids.json` maps workload IDs to native note IDs. Preserve `original-workload.json` as the source fixture; the main title is 41 characters and the prose is 2,582 characters.

## Middle editing and history

The correct selection order was:

1. Focus the native body editor.
2. Walk its rendered text nodes to find the full original sentence.
3. Create the text range and apply it.
4. Assert the actual selected text equals the entire original sentence.
5. Insert the full replacement using `page.keyboard.insert_text`.
6. Compare the entire body against the expected whole-document replacement.
7. Click native “復原,” compare the full original body, click “重做,” compare the full revised body.
8. Ctrl+S, reload, and compare the entire revised body.

DOM selection is a harness mechanism for the native text-selection action; content was changed through the keyboard. The original failed focus-after-selection attempt is retained as H02.

The header menu is a native `summary[aria-label="筆記操作"]`, not a button. Open “版本歷史,” use “建立版本快照,” append the meaningful workload meeting paragraph, save, and create a second snapshot. Select the older manual snapshot, inspect “差異比對,” then use “還原此版本.” Compare the full restored body with the expected prior text. Do not delete automatic history records produced by failed or corrected attempts.

## Responsive text scaling

Use each viewport at normal text first: 1440×960, 390×844, 320×568, 390×480. Focus the title when checking the top-of-document state; an editor caret can otherwise restore a previous scroll position.

The accepted `text-scale-v3.js` is copied under `scripts/`. It removes the previous test stylesheet, waits 1,000 ms, records every element's native computed font size, applies a structural-selector stylesheet using baseline ×2, waits 1,000 ms, and records actual computed sizes and bounds. It does not modify product source or persist inline content styles.

Reapply this procedure after opening the menu, dialog, search dialog, search results, or a different note. Never use a currently doubled baseline as a new native baseline. Accepted metrics are the 14-, 15-, and 27-series. Earlier 12/13-series 200% artifacts are rejected because their native baseline had not settled; keep them with the harness history.

At 390×480/200%, the final native menu has a scroll container of clientHeight 356 and scrollHeight 830. Scroll the last control into view without activating it. The command reached a bounding box y≈370.94 to424.03; the fixed navigation overlaps its lower presentation. Screenshots 27 and28 preserve both states. The title/body controls and newly mounted menu controls measured exactly 2×.

## Native export and clean import

Open “設定,” then “匯出工作空間.” Register the download listener before clicking, and save the actual downloaded file. An early listener was attached late; the pending actual download was captured, without generating a synthetic archive.

For import, open a genuinely empty runtime/profile, capture its empty screen, open “設定” → “匯入檔案,” and choose the actual source ZIP through the native hidden input associated with the picker. Wait for native “已匯入10篇筆記” feedback. Open the main note and compare the full body. Open the image index and confirm both images are complete with natural dimensions720×440. Export the imported workspace natively.

Extract native ZIPs only into the owned evidence directory. Compare the complete raw manifests recursively, every archive entry byte-for-byte, every note field by preserved native note ID, original version/document binaries, and actual attachment bytes. Raw differences remain in the evidence even when native import legitimately allocates new physical attachment paths. Follow stable native attachment IDs to explain those path changes; do not erase them from the raw comparison.

A standalone rerun command is:

```sh
python3 docs/reviews/v08/kanso-cold-135/scripts/compare-native.py evidence/v08/kanso-cold-135/native-export-a.zip evidence/v08/kanso-cold-135/native-export-b.zip evidence/v08/kanso-cold-135/replayed-comparison-a-b.json --fixtures evidence/v08/kanso-cold-135
```

The same script can compare pre-offline→offline and offline→C. Original review outputs are retained separately; the script is a reproduction aid and performs no hashes or silent normalization.

## Cold offline sequence

1. In runtime A, open “設定” → “離線下載.”
2. Select “完整工作區” with the native select control. Click “下載.”
3. Wait for the visible completed state: ten notes,47.4MB,已下載. Retain screenshots19–22 and the observed cache-resource count.
4. Export `native-before-offline.zip`.
5. Close both entire persistent browser contexts. Stop both owned runtime processes. Read their remaining output to completion.
6. Check all originally owned PIDs are gone, ports24272–24275 closed, shared19544 alive. Evidence: `cold-shutdown-proof.json`.
7. Launch a new persistent browser process with the existing A profile. Set the context offline before navigating. Assert its initial page is about:blank. Evidence: `cold-browser-start.json`.
8. Navigate to A's origin with servers still stopped. Open the main note and compare its complete text. Open the image index; confirm both actual PNGs decoded.
9. Append the entire `offlineEdit` paragraph from the original workload, Ctrl+S, reload, and compare the full edited body. Retain all three full text files.
10. Export through the native workspace UI to `native-offline-output.zip`.
11. Close the entire offline browser and verify its nine PIDs disappeared.
12. Start fresh C, import that actual file natively, verify complete body/images, export C, and compare every field and binary again.
13. Close C browser/runtime and drain the runtime. Preserve final process/port proof.

The offline parent collection's two-row state is a product finding. Its notes remained in the archive/tree/search. Do not claim a four-row collection pass merely because the bytes survived.

## Artifact and command preservation

- Full authored workload and original PNG fixtures: evidence root.
- All five native ZIPs plus extracted directories: evidence root.
- Full before/edit/Undo/Redo/reload/history/offline text states: evidence root.
- All command code, exceptions, observations, and score records: `driver-operations.jsonl`.
- Full valid and rejected font measurements: evidence root.
- Original driver and scale scripts: `scripts/`.
- UI-operation cells extracted from the event stream: `scripts/recorded-ui-operations.jsonl`.
- Geometry and native-ID handoff for the four findings: `findings-handoff.md` and `finding-geometry.json`.

## Closure

A process431546de14cf476badf983970ecc0054, B process2daaeb43141642838562a162f71d54bc, and C process19a128cc94e742ef8f25975f54467aea were deliberately stopped and drained at exit -15. Their browsers were closed. The long-lived driver process8c02b65edc7d4e81b969a7843e02ab35 is closed after writing the final evidence and cleanup record, with its output drained and exit code retained.

Only owned profile/runtime/temp directories under `.artifacts/kanso-cold-135/` are removed. The raw native evidence, original workload, screenshots, report, and reproduction code remain. Shared19544 and unrelated processes are left untouched.
