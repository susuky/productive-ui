# Six product workspaces

This directory contains the source snapshots and complete native workspaces for six products.

## Source roots

Repository root: `/home/nvidia/ping/productive-ui`.

Serve each source root directly with a local static HTTP server. Use the ports allocated to your review.

| Group | Source root |
| --- | --- |
| A | `/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-284/source/276/docs` |
| B | `/home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-284/source/277/docs` |

For example, run each command in its own terminal, replacing `PORT_A` and `PORT_B` with your assigned numbers:

```sh
python3 -m http.server PORT_A --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-284/source/276/docs
```

```sh
python3 -m http.server PORT_B --bind 127.0.0.1 --directory /home/nvidia/ping/productive-ui/docs/reviews/v08/ordinary-refinement-284/source/277/docs
```

## Products and complete inputs

Open each route on the server for its group. Start with a separate browser profile and import the corresponding native file through the product UI.

| Product | Group | Route | Native input |
| --- | --- | --- | --- |
| Stillwork | A | `/demo/?scene=inbox&mode=after` | [stillwork-workspace.json](reviewer-inputs/stillwork-workspace.json) |
| Borrowed | A | `/studies/borrowed-workshop/candidate-v2/` | [borrowed-all.json](reviewer-inputs/borrowed-all.json) |
| Morrow Press | B | `/studies/morrow-press/` | [morrow-workspace.json](reviewer-inputs/morrow-workspace.json) |
| MANRI | B | `/studies/plain-brief-photography/#studio` | [manri-tracking.json](reviewer-inputs/manri-tracking.json) |
| Frame Studio | B | `/studies/frame-studio/` | [frame-all.json](reviewer-inputs/frame-all.json) |
| 頁邊 Bookshop | B | `/studies/plain-brief-bookshop/refinement-18/` | [bookshop-all.json](reviewer-inputs/bookshop-all.json) |

The files include the complete records, long text, original media and pending work. Use each full file as supplied.

## Native import locations

| Product | Import action |
| --- | --- |
| Stillwork | Transfer → Import workspace → choose the file → confirm import |
| Borrowed | 資料 → 匯入 → choose the file → confirm |
| Morrow Press | Workspace menu → Import → choose the file → confirm |
| MANRI | Studio → 移轉 → 匯入詢問追蹤 → choose the file → confirm |
| Frame Studio | 資料與設定 → 匯入 → choose the file → confirm |
| 頁邊 Bookshop | 資料與移轉 → choose the backup file → 匯入並取代 → 完成 |

Use the original media through each product's open/download actions. Keep pending work while exploring ordinary daily journeys. The source trees are complete static applications; they require no account or build step.
