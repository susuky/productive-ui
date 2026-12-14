# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Review translations

The Unfinished filter shows drafts and empty entries in catalog order. Search within the selected status by message ID, English source or translation. On a phone, tap Catalog to see the list and filters. The three-dot menu contains the file actions and visitor guide link.

- Use the arrows to move between matches without committing a change. Unsaved edits remain available on this device after switching entries or reloading. Select the unsaved edit count to return to them. Cancel edits restores the stored translation.
- Save draft and Approve both advance to the next match, wrapping around at the end. Clear marks the current entry empty. Undo and Redo apply to individual catalog changes in the current session.
- To fill a substitution, put the cursor where it belongs and tap its name below the translation. Approval checks each name and its number of occurrences. Drafts can keep missing or extra substitutions for further work.
- Save drafts or approve edits before exporting or changing catalogs. Save copy exports the full stored catalog. Language pack uses the stored approval status for every entry.

Press Enter to edit a selected row. Ctrl+Enter approves, Ctrl+S saves a draft, and Ctrl+Up or Ctrl+Down moves through matches. Alt+1 through Alt+9 insert substitutions in order of first appearance. Ctrl+K searches, Esc returns to the list, and Up and Down select a row. Ctrl+Z undoes a change and Ctrl+Shift+Z redoes it. Use Command instead of Ctrl on a Mac.
