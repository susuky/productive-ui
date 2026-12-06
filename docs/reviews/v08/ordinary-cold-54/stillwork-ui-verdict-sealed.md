# Stillwork — sealed independent UI verdict

Sealed: 2026-12-06. Reviewer: ordinary-cold-54. Product: `http://127.0.0.1:19544/studies/stillwork/refinement-36/demo/`. No Productive UI skill, existing review, score, or implementation report was read before this verdict.

## Decision

**Daily adoption: Yes. World-class finished product: No.**

I would use this for a personal archive of conversations and working documents. Writing, finding, editing, undoing, exporting and recovering my material all worked. It feels calm, dependable and easy to return to. The remaining distance to a world-class experience is mainly visible in enlarged text layouts and a rather anonymous visual identity. Normal desktop and phone use is substantially more polished than the enlarged desktop navigation.

## Scores from an ordinary user

| Dimension | Score / 10 | Observed reason |
|---|---:|---|
| First-look appeal | 7.5 | Muted green, thin rules and generous space feel calm. The first form has a very large empty area and a faint message boundary. |
| Information hierarchy | 8.5 | The list, selected conversation and reading surface are immediately distinguishable. My full long title remains available. |
| First use | 8.5 | A useful new conversation form appears immediately. Subject, name, email, message and Save are easy to understand. |
| Reading and editing | 8.5 | Comfortable reading width, preserved paragraphs, a growing document editor and a functional middle selection/Undo. Conversation editing in a small modal is less comfortable for long text. |
| Daily speed | 8.5 | Body search works, Reply jumps to the composer, document save status is visible, and mobile uses a single pane. |
| Mobile and enlarged text | 6.5 | 320 px and 390 × 480 normal layouts work well. At true 200% text, desktop navigation clips and the search field reveals only “Se”; the long contact name occupies 172 px of narrow-screen header height. |
| Content fidelity | 10 | Complete original text, paragraph breaks, accented characters, Japanese, emoji, title, replies and IDs survived the tested native round trip exactly. |
| Error recovery | 9 | Native text Undo, document Undo, archive Undo, full browser reopen and offline editing all worked. |
| Brand recognition | 6.5 | The green palette and italic S are pleasant but the application still feels like a generic quiet work tool. |
| Finish and detail | 8 | Good focus visibility, useful saved states and sticky modal actions. Enlarged fixed-width navigation and the cramped conversation editor remain visible rough edges. |

Unweighted mean: **8.2 / 10**.

## First encounter

The first screenshot was taken in a new persistent profile at 1440 × 1000. My first intended action, sealed before execution, was to enter a subject. I then entered the complete original title and message from `.artifacts/ordinary-cold-54/authored-originals.json`, followed by my name and email.

The original contains a 60-character multilingual title and 1,148 Unicode characters of normal working prose, including multiple paragraphs, a numbered passage, currency, punctuation, accents, Japanese and emoji. The authored file is the exact comparison source; no shortened input or normalized substitute was used.

Evidence: `stillwork-first-impression-sealed.md`, `stillwork-01-first.jpg/json`, `stillwork-02-authored-form.jpg/json`, `stillwork-03-saved.jpg/json`.

## Completed journey and results

1. Created and saved a conversation with the full authored text; saved the complete authored reply.
2. Opened Edit conversation, selected the prewritten middle passage through the native textarea selection, inserted the replacement using keyboard input, used Control+Z and compared the complete value. Undo restored every character. Reapplied the replacement and saved.
3. Archived the conversation and used the actual Undo action. The conversation and reply returned.
4. Searched for the body-only term `coöperate`; the conversation appeared. An unrelated query showed a clear empty result.
5. Created a document with the original full title and prose. Replaced the middle passage and used the editor’s Undo action; the complete original returned.
6. Exported through Export workspace. Closed the entire owned browser and reopened the persistent profile. Re-exported. Every workspace field matched exactly.
7. Closed the browser again, reopened with networking disabled before navigation, loaded the document, edited the middle passage, saved and exported while `navigator.onLine` was false.
8. Opened another genuinely empty persistent profile. Used Import backup and its file picker to import the native download, then the visible Import workspace action.
9. Closed the entire imported-profile browser, reopened it and exported again through the UI. Compared the complete native structure recursively, including all fields, IDs, arrays and record relationships.
10. Exercised 320 × 812, 390 × 480 and 1440 × 1000 layouts. Doubled computed font sizes and line heights, without CSS zoom or transform. At 390 × 480 I selected, edited, undid and saved the complete conversation in the enlarged modal.

The native source and imported files contain tickets, notes, note drafts, note order, selected note and activity. Ticket ID 1, note ID 1, reply placement and every activity record ID / recordId / timestamp survived exactly. The sole native-file difference is `/exportedAt`, which records the new export operation. Workspace equality is true.

## Evidence that materially supports the result

| Claim | Evidence |
|---|---|
| Full middle selection and original-text Undo | `stillwork-07-middle-selected.jpg`, `stillwork-middle-edit-full.json` |
| Saved reply and archive recovery | `stillwork-04-reply-saved.jpg/json`, `stillwork-10-archived.jpg/json`, `stillwork-11-undo.jpg/json` |
| Body and empty search | `stillwork-12-body-search.jpg/json`, `stillwork-13-empty-search.jpg/json` |
| Document save and Undo | `stillwork-16-document-saved.jpg/json`, `stillwork-document-undo-full.json` |
| Full browser restart exactness | `stillwork-native-source.json`, `stillwork-native-reopened.json`, `stillwork-browser-reopen-all-fields.json` |
| Useful offline restart and save | `stillwork-19-offline-full-reopen.jpg/json`, `stillwork-20-offline-edit-saved.jpg/json`, `stillwork-offline-save-result.json` |
| Empty profile import and restart | `stillwork-21-import-empty.jpg/json`, `stillwork-23-imported.jpg/json`, `stillwork-24-import-browser-reopened.jpg/json` |
| All native field / ID / relationship comparison | `stillwork-native-offline-source.json`, `stillwork-native-import-reopened.json`, `stillwork-native-all-field-differences.json` |
| Normal narrow and short-phone reading | `stillwork-27-narrow-list-clean.jpg`, `stillwork-29-short-conversation.jpg`, `stillwork-36-short-document-edit.jpg` |
| Real enlarged text and editing | `stillwork-31-short-edit-text2x.jpg`, `stillwork-32-short-text2x-middle.jpg`, `stillwork-text2x-edit-all-content.json`, `stillwork-text2x-computed-evidence.json` |
| Enlarged layout weaknesses | `stillwork-34-narrow-detail-text2x.jpg`, `stillwork-38-desktop-actual-text2x.jpg`, `stillwork-37-short-document-edit-text2x.jpg` |

All evidence paths in this table are relative to `evidence/v08/ordinary-cold-54/`. Screenshots cited for visual judgments were personally viewed.

## Concrete remaining improvements

- At 200% text, let the desktop navigation labels wrap or adapt the sidebar width. “Conversations” and the brand overrun their fixed area; the search control becomes too narrow to identify at a glance.
- In the 320 px detail header, give a long contact name a compact, readable treatment while preserving a way to see the full name. “Zhi-Ning Lin” breaks into several short lines and makes the header disproportionately tall.
- Give long conversation editing more space. At 390 × 480 the default modal reaches the message near the bottom of its scroll region, while the full document editor is notably easier to work in.
- Develop one more distinctive visual decision around the brand or the conversation/document relationship. The current palette is tasteful, but I would remember the utility more readily than the identity.

No product files were modified. Review artifacts and browser data were written only inside the reviewer-owned paths.
