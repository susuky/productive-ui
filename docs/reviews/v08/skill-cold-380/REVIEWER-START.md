# Cue Desk — independent review entry

## Product task

「我沒有設計背景。我在小劇場排演時用這個提示單。請把它做成演出當天能一眼找到目前場次、下一個提示與未完成準備的工具。排演臨時改順序、寫長備註、回頭找舊版本、換電腦接續草稿都要順。手機也要好用。第一眼要有專業舞台工作工具的美感，介面文字簡潔，已有入口的次要功能不要另占整列。請自行做設計決定與迭代。」

## Run the frozen product

From /home/nvidia/ping/productive-ui:

    python3 -m http.server 27240 --bind 127.0.0.1 --directory docs/reviews/v08/skill-cold-380

Open http://127.0.0.1:27240/after/dist/ in a fresh browser profile. No build or dependency installation is needed for the product.

Use **資料** to select the complete native JSON file and confirm the import.

- after/native/original-native.json: complete original workspace, 6 shows / 20 tasks / 2 drafts.
- after/native/final-native.json: complete continued workspace, 7 shows / 25 tasks / 4 drafts.
- after/source/: complete accepted source.
- after/dist/: standalone static product, including local font and license.
- after/skill/: complete 60-file design Skill used during this work.
- before/source/: full original product. Open /before/source/ with the same original native data for a matched comparison.
- before/materials/: full original seed, earlier material, final upstream native and neutral entry.

## Independent work session

Record your own success conditions before reading implementation notes or evidence. Start with the original native file. Use the current show, next cue, preparation filter, full instructions and working history. Try a late order change, a long correction, Undo/Redo, version retrieval, an interrupted draft and a transfer to another empty profile. Continue the supplied final native file to inspect work created during rehearsal and handover.

Use 1440 × 900, 390 × 844 and 320 × 568 views. Include enlarged text, native browser zoom, keyboard and touch. For offline continuation, install the product online once, fully close browser and server, then disable network before the next navigation.

REPLAY.md contains executable replay commands and a raw evidence map. The entry intentionally contains no author quality score or reviewer conclusion.
