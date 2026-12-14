# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Review translations

Unfinished shows drafts and empty entries in catalog order. Use the status selector to return to All or a single status. Search matches a saved key, English source or translation. Open any entry by its row. Previous and Next move through the results without changing saved values. The List button on phones and Escape on the keyboard keep pending text for this tab. Cancel discards pending typing in the current entry. Clear saves an empty entry.

Use Ctrl+Enter to approve or Ctrl+S to save a draft. Both move to the next matching entry and wrap to the first match. Use Alt+Up or Alt+Down to move without saving. Search with Ctrl+F, then Enter to focus the result. Click a highlighted placeholder to insert it at the cursor. Undo and Redo in the toolbar apply to saved changes. While typing, Ctrl+Z edits text. Use Command in place of Ctrl on Mac.

Save copy and Language pack include the whole saved catalog regardless of the search and status selection. On phones these actions are under Catalog.
