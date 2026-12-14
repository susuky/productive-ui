# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Review unfinished translations

Use **Review unfinished** to visit drafts and empty entries in catalog order. The count follows the current search and status filter. To edit one entry, including an approved translation, use **Edit** on its row. On a phone, **Files** contains Open catalog, Save copy and Language pack.

**Approve & next** saves a valid translation and advances. **Save draft** keeps work in progress, including incomplete placeholders, and advances. **Skip** leaves the catalog untouched. The back arrow revisits previous unfinished entries. **Clear** marks the entry empty. Undo and Redo in the review apply to changes made in that pass. The catalog toolbar works across passes until the catalog is opened again or the page is reloaded.

| Keyboard | Action |
| --- | --- |
| R outside a text field or menu | Start reviewing the current results |
| Ctrl + Enter | Approve |
| Ctrl + S | Save draft in the editor |
| Alt + Right / Left | Skip / previous unfinished |
| Ctrl + Z / Ctrl + Shift + Z | Undo / redo a saved change |
| Esc | Close the editor |

Use Command in place of Ctrl on a Mac. Enter adds a new line in the translation. During typing, native text undo takes precedence. Each placeholder needs to appear the same number of times as in the English source. Use an Insert button to add a missing placeholder at the cursor.

At the end of a pass, **Review remaining** revisits matching drafts and empty entries. Save a catalog copy for future editing. Download a language pack for visitors and load it from the separate guide.
