# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Reviewing a catalog

The editor opens the first unfinished entry in catalog order. The list combines drafts and empty translations. Choose All, Draft, Empty or Approved to change the scope. Search matches message keys, English text and translations in that scope. On a phone, tap the project name to browse or return to the editor. The three dots open catalog actions.

Approve & next and Save draft both move to the next matching entry, wrapping at the end. Use the arrows to skip or revisit an entry without changing its status. Select a highlighted placeholder in the English text to insert it at the caret. Each occurrence must be present exactly once for approval, in any order. Incomplete translations can be saved as drafts.

Pending edits, the current entry, search and status are remembered on this device separately from the catalog. Cancel discards the pending edit on the selected entry. Clear saves the entry as empty. Undo and Redo apply to saved changes in the current session. Save a draft or approve before downloading a copy to include your edits. Opening another catalog resets the list, pending edits and undo history.

| Keyboard | Action |
| --- | --- |
| Ctrl + Enter | Approve and continue |
| Ctrl + S | Save draft and continue |
| Alt + Up / Down | Previous / next matching entry |
| Ctrl + K | Search |
| Up / Down, then Enter in the list | Choose and edit a translation |
| Escape | Cancel the current edit or return to the list |
| Ctrl + Z / Ctrl + Shift + Z | Undo / redo a saved change when there is no pending text edit |
| Ctrl + / | Show keyboard shortcuts |

Use Command in place of Ctrl on macOS.
