# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Reviewing translations

Unfinished groups Empty and Draft in catalog order. Search matches a key, the English source or a saved translation within the selected status. Choose All to browse the entire catalog. On a phone, tap Review or a row, then use Catalog to return. File actions are under Files.

Approve moves to the next result and removes an approved entry from Unfinished. Save draft keeps a translation under review and advances. Previous and Next wrap within the current results. Switching entries or filters retains pending text in the current page. Cancel restores the saved translation. Clear commits an empty translation.

Insert a missing placeholder at the cursor by choosing its Insert button. Each occurrence is required for approval, in any order. Drafts can be saved while placeholders need work.

| Keyboard | Action |
| --- | --- |
| Ctrl + Enter | Approve and advance |
| Ctrl + S | Save draft and advance |
| Alt + Up or Down | Move between matching entries |
| Ctrl + K, then Enter | Search, then edit the first match |
| Esc | Cancel the current edit, or focus the list when unchanged |
| Up or Down, then Enter | Move through the focused list and edit |
| Ctrl + Z or Ctrl + Shift + Z | Undo or redo a saved change when the text is unchanged |

On Mac use Command for Ctrl and Option for Alt. While typing, the browser handles text undo. The Undo and Redo buttons always act on committed changes. Save draft or approve before reloading, switching catalogs or downloading a copy. Downloads use the saved catalog.
