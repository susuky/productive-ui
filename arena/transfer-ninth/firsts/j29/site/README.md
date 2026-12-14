# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Reviewing translations

Unfinished combines empty translations and drafts in catalog order. Use Status to include approved messages or narrow the list. Search matches the message key, English source or translation. On a phone, tap Review unfinished or choose a message in the list. The top-left arrow returns to the list.

Press Enter to start editing. Approve and Save draft advance through the current results and wrap to the first remaining match. Skip leaves the message unchanged. The browser remembers text in progress when you switch messages or reload. Cancel restores the stored translation. Save a draft or approve the text to include your changes in Save copy. Clear marks the message empty.

| Action | Shortcut |
| --- | --- |
| Approve and advance | Ctrl + Enter |
| Save draft and advance | Ctrl + S |
| Previous or next | Alt + ↑ or ↓ |
| Insert the first missing placeholder at the cursor | Alt + P |
| Search | Ctrl + K |
| Undo or redo a catalog edit | Ctrl + Z or Ctrl + Shift + Z |
| Show shortcuts outside text fields | ? |

On macOS use Command in place of Ctrl and Option in place of Alt. Within an edit, standard text undo takes priority. Change history for saved entries starts again when you open a catalog or reload the page.
