# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Reviewing translations

Search or select a status to narrow the catalog. Review unfinished steps through matching drafts and empty entries in catalog order. The list wraps while work remains. Skip keeps your unsaved text in this tab. Save draft, Approve and Clear commit to the device and advance. Revert discards the unsaved change on this entry. Open a single catalog row for a one-off edit.

| Keyboard | Action |
| --- | --- |
| / | Focus search |
| Ctrl + Enter | Start review or approve and advance |
| Ctrl + Shift + Enter | Save draft and advance |
| Alt + Down / Up | Skip or go back in the unfinished list |
| Escape | Return to the catalog |
| Ctrl + Z / Ctrl + Shift + Z | Undo / redo typing in the field, or undo / redo saved changes outside it |

On Mac use Command in place of Ctrl. Use the undo and redo arrows for committed changes while editing. Catalog history lasts until a reload or a new import. The preview uses example visitor details. Save copy and Language pack include the entire saved catalog regardless of filters. On phones both downloads and Open catalog are under Files.
