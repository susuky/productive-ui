# Candidate 309 — reviewer entry

## Scope

This entry identifies the candidate runtime and the complete original input files. Read this entry and the raw inputs, write and seal your own rubric, then operate the UI. Keep scores and first impressions independent.

Before sealing your verdict, leave implementation notes, prior reviews, author explanations, source maps, patches, result reports, test output summaries, and galleries unread. The source tree includes historical documentation copied as part of the complete runtime snapshot; it is not a review entry point.

## Runtime roots

Use a new persistent review task, a new browser profile, and the ports assigned to your review. Serve these directories read-only:

- Root A: `/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-309/source/276/docs`
- Root B: `/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-309/source/277/docs`

The completed builder run used candidate ports 26202 and 26203, and Chrome CDP port 26204. All are closed at handoff. For those ports, the commands are:

```sh
python3 -m http.server 26202 --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-309/source/276/docs
python3 -m http.server 26203 --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-309/source/277/docs
```

Use the ports assigned to the fresh review when running independently. Start each local server with `python3 -m http.server PORT --bind 127.0.0.1 --directory ROOT`. Replace PORT and ROOT with your owned port and one of the roots above.

| Product | Root | Route | Full original input |
|---|---|---|---|
| Stillwork | A | `/demo/?scene=inbox&mode=after` | `reviewer-inputs/stillwork-workspace.json` |
| Borrowed | A | `/studies/borrowed-workshop/candidate-v2/` | `reviewer-inputs/borrowed-all.json` |
| Morrow Press | B | `/studies/morrow-press/` | `reviewer-inputs/morrow-workspace.json` |
| MANRI | B | `/studies/plain-brief-photography/#studio` | `reviewer-inputs/manri-tracking.json` |
| Frame | B | `/studies/frame-studio/` | `reviewer-inputs/frame-all.json` |
| Bookshop | B | `/studies/plain-brief-bookshop/refinement-18/` | `reviewer-inputs/bookshop-all.json` |

All six input paths are relative to this entry's directory. Read each complete JSON. Original text, drafts, history, and embedded original media are in these files.

## Data entry points

- Stillwork: Transfer → Import workspace.
- Borrowed: 資料 → 還原資料.
- Morrow: Workspace → Import workspace.
- MANRI: 移轉 → 匯入.
- Frame: 資料與移轉 → 匯入.
- Bookshop: 資料與移轉 → 匯入並取代.

Use UI controls to import, create work, correct it, undo, view originals, and download customer documents or full workspaces.

## Browser procedures

Use an independently spawned `/usr/bin/google-chrome` and its default CDP context for native downloads. Set `Browser.setDownloadBehavior`, retain the real download events, require a `completed.filePath`, and read that file. Keep complete native outputs.

Measure 1440×1000, 390×844, and 320×568. Keep the two text-only enlargement methods and native Chrome zoom separate. For native Chrome 200%, open `chrome://settings/appearance` and set the built-in zoom control to `2`. At a 1440×1000 physical viewport, the page should report 720×500 CSS pixels, DPR 2, and visual viewport scale 1. Restore the setting to `1` afterward.

For a whole-process cold offline test, close the owned Chrome process and all owned servers. Reopen the same profile with offline applied before the first product navigation. Retain the actual `navigator.onLine` value. Try an uncached unique URL with no-store, browser cache disabled, and Service Worker bypassed.

For transfer tests, start from an empty profile, import each complete workspace, perform a new complete business workflow with media and related state, export it natively, and restore the final complete files in another empty profile. Compare complete values, complete long text, and original bytes directly.

This runtime uses localhost and local files. No external account or provider login is part of the candidate.

Close and drain every resource owned by the review when finished.
