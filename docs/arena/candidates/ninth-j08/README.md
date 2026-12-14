# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Reviewing translations

Unfinished combines empty translations and drafts. Search narrows the selected status by key, English text or saved translation. Open a row on a phone or edit the selected item alongside the list on a larger screen.

Approve & next and Save draft advance within the filtered results, wrapping to the first remaining match. Use the arrows to skip an entry. A missing substitution can be inserted at the cursor with its + button. Drafts can keep incomplete substitutions. Clear marks an entry empty, and Cancel discards pending typing on the current entry.

Use Ctrl+Enter to approve, Ctrl+S to save a draft and Alt+Up or Alt+Down to move. Escape returns to the list. Use / from the list to search and Enter to edit. Ctrl+Z and Ctrl+Shift+Z work on saved changes outside text fields. Use Command for Ctrl on Mac.

Pending edits, position and Undo history stay in the current tab through reload. Save a draft or approve to update the working catalog. Save copy downloads the whole saved catalog, including drafts, regardless of filters. On a phone, open Files for catalog and language pack actions.
