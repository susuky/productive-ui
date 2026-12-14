# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Review unfinished translations

Search and filter the catalog, then press R or choose **Review unfinished**. The review starts with the matching drafts and empty entries in catalog order. Approve, Save draft, Clear and Skip each advance to the next unreviewed entry. Previous returns to an earlier unfinished entry. Select an entry in the desktop review list to jump to it. At the end, review any remaining work or return to the catalog.

Click or tap a placeholder in the English source to insert it at the cursor. Approval requires each placeholder exactly as often as it appears in English. Drafts can be incomplete. During review, unsubmitted text stays with its entry in this tab, including across reloads. Discard edit restores the saved value. Single-entry Cancel restores the value from when the editor opened.

Use Ctrl+Enter to approve, Ctrl+S to save a draft, Alt+Down to skip, Alt+Up for previous and Escape to return. Use Command in place of Ctrl on Mac. Undo and Redo in the toolbar reverse committed changes. Inside a text field the native Undo and Redo keys edit the current text. Session history resets when opening a catalog or reloading.

Save copy and Language pack always include the entire saved catalog, regardless of search or filters. On a phone, find them under Files.
