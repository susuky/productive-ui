# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Review translations

The Unfinished view groups empty entries and drafts in catalog order. Search keys, English sources or saved translations. Choose All to include approved entries. On a phone, tap Review or any row. Use List to return and Files to open or download a catalog.

In Unfinished, Draft and Empty, approval and Save draft advance to the next matching entry. At the end, review continues from the first remaining entry. Use the arrows to move without saving. Insert a missing placeholder at the cursor, or select a word to replace it. Approval checks the name and occurrence count of each placeholder. Drafts can keep an unresolved placeholder.

Press Enter on a selected row to edit. Alt + ↑ or ↓ moves between entries. Ctrl + Enter approves and Ctrl + S saves a draft. Use Command on a Mac. Escape returns to the list. The keyboard button shows all shortcuts.

List navigation and refreshing the same tab preserve text in progress. Cancel drops the current unsaved edit. Clear saves an empty translation. Undo and Redo in the toolbar act on saved changes during the current session. Text fields have their own native typing history. Save draft or approve edits before closing the tab or changing catalogs. Both downloads use the entire saved catalog regardless of search or status.
