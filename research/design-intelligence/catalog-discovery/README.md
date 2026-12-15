# Find a tool by the work

Development and browser observations, 16 December 2026 in Taipei. The Work lists 24 projects, including 20 browser tools and four case studies. This change improves finding and opening those existing products.

## Observed problem

The original catalog matched every whitespace-separated query token. Ordinary requests such as `edit subtitles`, `make a client quote` and `track table tennis scores` returned no project. Chinese requests without spaces, including `背單字`, `桌球計分` and `咖啡紀錄`, also missed their existing tools. These six misses were recorded before editing the search. Ten other positive requests already worked, and the unrelated `astronomy software` correctly returned no result.

The three mobile filters occupied 106 CSS px with search. At 320 × 480, the first card ended at y=549.73, placing part of the task below the viewport. The original geometry and queries remain in [baseline.json](baseline.json).

## Design inputs

[Raycast's extension store](https://manual.raycast.com/extensions) supports discovery by extension, command, keyword and category. [Vercel's templates marketplace](https://vercel.com/blog/introducing-the-vercel-templates-marketplace) combines search with filters. These first-party descriptions suggest indexing a person's intended action as well as the product name. They do not establish that our particular changes improve first-use discovery.

The catalog now carries action vocabulary for its real tasks. Queries are Unicode-normalized and segmented into words, including Chinese; ordinary English joining words do not exclude a result. The remaining terms must still match, and the existing task, interface and access filters still intersect. This is a small local catalog search, with no model or new service.

On phones the existing three filters share a native disclosure next to search. The count identifies an applied filter. Desktop retains all three controls on one row. Escape and outside click close the phone disclosure. The first card uses a shorter preview on a short phone. Files remains in the existing card detail line.

## Actual browser replay

[Replay source](../../../scripts/work-products/work-discovery-test.mjs) · [Recorded observations](observations.json)

Chromium was operated at 1440 × 900, 390 × 640 and 320 × 480; phone actions used touch. The initial replay's 16 positive requests found the expected entries at each size, and the unrelated query remained empty. The test selected intersecting filters, reloaded, used Back and Forward, resized the page across the desktop boundary, reset an empty result, and opened Recall's actual Import CSV entry.

| Viewport | Original search/filter height | Current height | Original first-card bottom | Current first-card bottom |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 64 | 64 | 653.92 | 653.92 |
| 390 × 640 | 106 | 56 | 579.02 | 529.02 |
| 320 × 480 | 106 | 56 | 549.73 | 461.13 |

The final captures wait for visible preview images to finish loading: [desktop](desktop.jpg), [390 px](phone.jpg), [short phone](short-phone.jpg), [open filters](filters.jpg). Earlier geometry captures did not wait for lazy images and are not used as the final visual evidence.

The rendered audit and axe returned no findings for the three ordinary views and the two open phone filter views. Both 200% text enlargement modes had no horizontal overflow. Existing Files menu replay also passed at 390 × 844, 320 × 568, 390 × 640 and 320 × 480.

## Corrections retained

An early `display: contents` arrangement preserved functional filtering but stacked the desktop controls. A rendered inspection caught it; the nested grid now keeps all four controls on one row and the replay checks their actual positions. A first short-phone candidate still ended below the screen at y=499.73; the shorter preview brought the complete card into view. A resize assertion initially ran before the media-query event; it now waits for the actual disclosure state.

The first rendered audit found 54 small-text findings in existing card actions and the footer. These labels are now 14 px; a later phone audit found the inherited 12 px installation link and that was corrected too. The [first audit](first-audit.json) is retained. The final five audit files are preserved alongside this report.

These observations describe product behavior under the listed inputs. Independent first-use review and public release verification are separate records. No skill-generation advantage or search-engine ranking improvement is inferred from this catalog test.

## Independent first-use follow-up

The [first independent reader](../../publication/joint-release/fairshare-settlement/independent-review/README.md) found that natural context words still excluded useful results: `手機分帳工具`, `手機 分帳`, `分帳工具`, `背單字工具`, `mobile bill splitter` and `剪字幕`. The catalog now includes those task and device terms only for tools that support them. A [second independent reader](../release-review/work-and-fairshare.md) confirmed those routes and found three more Taiwanese phrases: `聚餐分錢`, `均攤` and `AA制`. These now resolve to Fairshare; the original misses remain in the reviews.

The final browser replay covers **25 positive requests and one unrelated request at all three sizes**, along with intersecting filters, history, reset and opening the actual tool. [Final observations](final-observations.json) preserve each input and result. The independent reader separately repeated the three new phrases, the earlier Fairshare and Recall requests, and empty-result recovery. No additional row, network request or model call was added.
