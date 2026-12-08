# Interaction notes before final scoring

## Completed evidence through run 04

- Kanso: Created the named note from the visible primary action, entered a paragraph and two checklist items with the native toolbar. The first item was checked. A complete browser/server shutdown after run 02 and restart in run 03 retained the note and content.
- Kanso: Ctrl+K focused the visible 搜尋與指令 combobox. Searching 逆光 returned two clearly titled notes with highlighted body snippets and notebook labels. Keyboard and search entry were directly discoverable from the initial UI.
- Kanso: The run 03 attempt to revise the opening paragraph used a center click on the entire contenteditable, Ctrl+Home, Shift+End, then text insertion. It appended the sentence at the bottom instead of replacing the first paragraph. This remains an observed selection outcome, with cause unresolved. Run 05 will record the actual selection after each key from a directly clicked existing paragraph, then correct via a real triple-click. This is not yet a scored product defect.
- Atlas: Continue workout immediately opened the appropriate existing session with directly editable weight/reps/RPE, a native Log button on each new set, previous sets, notes and finish action. New sets appended one row prefilled from the preceding set. A draft row survived a full browser/server shutdown from run 03 to run 04 without direct backing-store injection.
- Atlas: Added set 2 at 80 × 5 / RPE 7 and set 3 at 82.5 × 5 / RPE 7, then changed set 3 to 80. The native log operations proceeded. A screenshot taken immediately after logging showed a pending intermediate state; its subsequent DOM snapshot already showed three recorded sets and Saved locally. These represent different instants during the normal UI transition.
- Atlas: Run 04 exited 1 because the script tried to click a Save changes button while it was removed during the automatic save transition. The raw Playwright error identifies a detached element followed by timeout. This is an automation targeting/timing failure; no data loss has been observed. Run 05 will read the cold-reopened field values before making further edits.

Raw files remain in evidence/v08/actual-cold-244 with the corresponding 01–04 names. No final visual or task score has been assigned. The repository's product source and other reviews remain unread.
