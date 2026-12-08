# Original failures preserved before implementation

Baseline: complete frozen Kanso308 source/dist and `kanso-fresh-next-edit.zip`; own server 26360, own Chrome 26370. No candidate source edits had occurred when these records were created.

- `before-qualified-keyboard.json`: Ctrl+Home sets/keeps the DOM and ProseMirror selection at position 3. After an ordinary mouse-wheel reading scroll to 970, pressing Ctrl+Home again leaves that caret at y=-756.609375. The screen remains at the end of the long note. The ordinary 65 ArrowUp/65 ArrowDown sequence and Ctrl+End succeed in this qualified desktop run.
- `before-320-chrome200-focus.png` and `before-matrix.json`: native Chrome zoom=200%, physical320×568, actual inner160×284/dpr2. The formatting controls extend to x258. Undo/redo/more require horizontal scrolling; the native scrollbar is visible. Opening More scrolls the reading surface sideways and clips the menu (`before-320-chrome200-more.png`). documentElement.scrollWidth=160 alone misses this nested overflow.
- In every baseline frame the original full title `河岸修繕工作坊｜十二月計畫` is rendered in the active-note header as `十二月計畫`, dropping the identifying prefix.

The initial `before-keyboard.json` used a collapsed native Range rectangle. Empty final paragraphs produce a zero rectangle although the painted caret is visible. Those records and screenshots remain intact; `02-empty-caret-measure.json` explains the difference and the qualified run reads `coordsAtPos` using the native DOM selection. The initial focus-only sequence also retained its first Home screenshot at the end. No score was created or changed in this implementation task.

Matrix: actual 1440×900,390×844,320×568; normal, fixed root16 with every computed text font doubled, root32 with doubled computed fonts and line1.5/letter.12em/word.16em/paragraph2em; native Chrome200 at all three physical sizes. Each mode records reading and focused paint, plus the 320 native zoom More menu. No toast wait is used as a layout remedy.

## Harness observations retained

- Candidate import completed and rendered the full original long note. The first import helper waited for the first exact title text, which matched a hidden tab duplicate. The waiting helper was stopped; no second import was sent. `06-import-wait-observation` records the fully imported UI. Subsequent helpers wait for the title textbox.
- The first `browser.close()` disconnected the CDP client and left owned Chrome running. An explicit browser-level `Browser.close` then exited the entire baseline Chrome with code0. This distinction is retained and all cold starts use the actual browser-level close.
- Reading build output from cursor74 returned transient connector errors. The same completed build was observed from cursor0 and fully drained to156046 bytes; it was not rerun.
- Offline preparation first targeted its scope control while still in the settings parent. The original history had already been read successfully. The timeout and settings frame are retained; using the visible 離線下載 entry exposed the real scope control.
- Offline package reached `14 篇 · 48.2 MB · 已下載`; a helper waiting for a standalone exact `已下載` string remained waiting. The original progress frame/status is retained. The helper was stopped, the combined visible completion status recorded, and the whole browser/server then closed.
- During final receipt saving, one oversized exec argument was rejected by connector input validation before execution. The already-drained logs were then saved through the file tool; no app action or export was repeated.
