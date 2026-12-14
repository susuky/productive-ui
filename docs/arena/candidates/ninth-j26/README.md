# Gallery Desk 1.0

Serve this directory with `python3 -m http.server 8080 --bind 127.0.0.1`. The catalog editor runs at http://127.0.0.1:8080/ and the separate visitor guide is at http://127.0.0.1:8080/guide/.

Open a gallery-catalog/1 JSON file from catalogs/. The first visit starts with Traditional Chinese. The editor autosaves the working catalog to the current browser. Download a catalog before switching projects to keep a portable copy. An empty translation is unstarted. A draft is under review. Approval requires the same named substitutions as the source, in any order.

The language pack has a locale and a strings object keyed by message ID. It contains approved translations and uses the English text for every unapproved entry. Load it with the visitor guide’s Language pack button. The guide substitutes the visitor’s name, current stop, tour length and gallery floor. The kiosk controls for staff are always in English.

This original 2026 local release includes the source of both applications, a fictional museum tour, and the Traditional Chinese and French working catalogs. They are provided under the included MIT license.

## Reviewing unfinished translations

Review starts with drafts and empty entries that match the current search and status filter. It follows catalog order and keeps the same numbered list for the entire pass. An approved entry stays reachable through Previous. At the end, Review remaining starts another pass through the unresolved entries.

Use Alt+R outside text fields to start. Approve with Ctrl+Enter or save a draft with Ctrl+S. On Mac use Command in place of Ctrl. Both advance one message. Enter inserts a line break. Alt+Left and Alt+Right go back or skip. Escape closes the editor. You can also use the on-screen buttons and tap placeholders in the source to insert them at the caret.

Skipped edits remain in the open review until saved or discarded. Use Save draft before closing or reloading to keep work on this device. Use the curved arrows for committed changes, including Clear, or use native text undo while typing. Each catalog import and reload starts a new undo history. To edit just one message, including an approved one, open its row.
