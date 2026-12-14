# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Reviewing unfinished translations

Choose **Review unfinished** or press **R** from the catalog. The review follows the current search and status filter, in catalog order, skipping approved entries. Use **Edit** on an individual row to work on a single item, including an approved one.

| Action | Keyboard |
| --- | --- |
| Approve and continue | Ctrl + Enter |
| Save a draft and continue | Ctrl + S |
| Skip to the next unfinished entry | Ctrl + ↓ |
| Return to the previous unfinished entry | Ctrl + ↑ |
| Undo or redo a saved change | Ctrl + Z or Ctrl + Shift + Z |
| Cancel the current edit and return to the catalog | Esc |

On macOS use Command in place of Ctrl. Text editing keeps its own undo while you have unsaved changes. **Cancel** leaves the current entry unchanged. **Clear** saves it as empty. Placeholder buttons insert the exact token at the cursor. An approval must include every placeholder as many times as the source does.

Skipped items, drafts and cleared entries stay unfinished. Choose **Review remaining** at the end of a pass to revisit them. To review all outstanding translations, clear Search and select All or Unfinished. **Files** on small screens holds Open catalog, Save copy and Language pack.

