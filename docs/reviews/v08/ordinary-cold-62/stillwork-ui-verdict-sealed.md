# Stillwork — independent UI verdict (sealed)

**91/100 · Daily adoption: Yes · World class: Conditional · First-look attraction: 7/10**

I would use this for a single-person local customer-message and writing routine. Complete multilingual prose, precise middle editing, Undo, reply saving, document writing, search, offline continuation and native transfer all worked. I found no blocking product failure in the tested task. The local writing utility is highly composed; a world-class client workspace still needs better conversation-to-document continuity and narrow-screen customer identity.

| Dimension | Score |
|---|---:|
| First-look attraction and identity | 11/15 |
| Hierarchy and reading clarity | 18/20 |
| Main work and task continuity | 22/25 |
| Saving, recovery and native portability | 20/20 |
| Responsive, keyboard and text enlargement | 20/20 |
| **Total** | **91/100** |

## Deductions and reproduction

- **−4:** Open a fresh 1440 × 1000 profile. The clear but very large empty form feels less distinctive and compelling than the populated reading workspace. This is a visual/product judgment. Image: stillwork-01-first-desktop.jpg.
- **−2:** Open the authored long-name conversation at 320 px, then double computed text sizes. The persistent customer header truncates to the first few Chinese characters; the edit form retains the full name. Images: stillwork-22-narrow-detail.jpg and stillwork-23-narrow-text2x-reply.jpg.
- **−3:** Create a conversation and its work document. I reused the subject manually and switched sections to recover the related work. Document actions expose export/import without a direct client association. Exported notes contain id/title/body/time, with no ticket relationship. Images: stillwork-24-desktop-document.jpg and stillwork-39-document-actions.jpg.

## Real task and exact content

The external-original.json was authored before UI entry. Long name, four-paragraph Chinese/English/Japanese brief, three-paragraph work note, full reply and offline handover were entered through actual UI controls.

Keyboard Home/arrows/Shift selected the exact middle sentence at offsets 188–223. Normal input replaced it; Ctrl+Z restored the complete original. The final edit, Undo and preserved surrounding text matched exactly. Screenshots 06–08 and stillwork-middle-edit-complete.json retain the complete sequence. The full reply was saved, the conversation became Waiting, and Archive/Undo restored it. Searching “Lucía” found the note; “Wisława” found the conversation.

## Cold reopen and native transfer

The source browser was completely closed and relaunched with its context already offline. Its full document reopened. At 390 × 480 with actual 2× text, I appended the complete authored handover, saved and reloaded offline. The entire expected body matched.

Export workspace downloaded the native JSON. A second empty profile imported it through the actual file chooser and confirmation. That browser was closed completely, reopened offline and re-exported. All 54 recursive comparison rows match except the newly generated export timestamp:

| Field | Source | Restored |
|---|---|---|
| $.exportedAt | 2026-12-06T09:54:06.622Z | 2026-12-06T09:54:39.020Z |

Ticket ID 1, note ID 1, noteOrder [1], selectedNote 1, all seven activity IDs and recordId relationships, complete reply strings, drafts and all prose remain intact. Original-to-imported UI comparisons also pass. Complete files: stillwork-native-source.json, stillwork-native-import-reopened.json, stillwork-native-all-fields-comparison.json, stillwork-import-ui-original-comparison.json.

## Viewports and enlargement

I personally inspected 1440 × 1000, 320 × 800 and 390 × 480 images. The single-pane mobile flow and Reply shortcut worked. A temporary stylesheet fixed the HTML root, doubled computed font sizes for the body and every descendant, and doubled every numeric line height. All measured font and numeric-line comparisons passed. Conversation states measured 160 elements with five nonnumeric line heights; document states measured 161 elements with none. Newly rendered states were remeasured. I used Reply, Preview/Edit, appended full prose and saved while enlarged.

## Execution errors and seal

Harness errors retained in commands/results logs include a stylesheet newline escape, selecting a hidden heading, clicking an editor while the mobile list was active, and treating a desktop summary as a button. They were corrected through visible UI inspection and receive no product deduction.

This score is frozen before reading skill files, implementation source, README, other reviews or competitor repositories. Evidence is in evidence/v08/ordinary-cold-62/. Later document research must not rewrite this verdict.
