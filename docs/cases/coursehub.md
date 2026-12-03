# Course Hub: reach the lesson sooner

Course Hub now gives the current learning task a clear primary action and brings the catalogue closer to it. At 390 × 844, the first course begins at 488.47 px instead of 631.19 px, and three complete entries fit above the fold instead of two. The existing course icons, search, categories, notes, learning workspace and agent entry remain part of the product. [Matched measurements](products/coursehub/comparison.json)

[Compare the desktop and phone views](https://susuky.github.io/productive-ui/cases/?case=coursehub).

## The task and the existing strengths

A learner opens Course Hub to resume a task or choose a course. The original page already made both activities possible: a daily goal led the page, recognizable course icons supported scanning, and search covered course content and notes. The improvement needed to preserve those routes while reducing the amount of interface above the catalogue.

The initial header gave several utility actions the same strong blue treatment as the learning action. On a phone, the goal's source and an additional workspace entry occupied another row, and categories wrapped into two rows. Each piece worked individually; together they pushed the first course far down the screen.

## What changed

The header uses quieter utility actions, the course catalogue keeps its familiar cards, and categories share a compact horizontal row with sorting. The goal's lesson source sits beside the primary action. The workspace remains available through the existing Today entry.

The final long-title fixture gives the source link a full 44 px target on a phone. Its text yields to the 48 px primary button and truncates within the available width. Course cards keep their original 84 px phone height and 88 px desktop height. [Applied changes](products/coursehub/change.patch)

| Matched fixture | Before | After |
| --- | ---: | ---: |
| Phone first course, top position | 631.19 px | 488.47 px |
| Phone complete courses above the fold | 2 | 3 |
| Phone goal height | 305.80 px | 220.50 px |
| Desktop first course, top position | 585.55 px | 505.94 px |
| Phone source link height | 20.14 px | 44 px |

These figures use the final original fixture and the same initial scroll. All four measured views fit the viewport without horizontal overflow. [Comparison data](products/coursehub/comparison.json)

## What the next review caught

A long saved lesson title overlapped the primary button in an intermediate version. The source was a grid item whose text could keep its intrinsic width. The repair gives the item and link an explicit available width, permits shrinking, and applies ellipsis to the title. The 320, 390 and 1440 px checks now show no overlap. At 320 px, the source starts 16 px after the primary button. [Long-title checks](products/coursehub/long-source-results.json)

Opening the actual courses also exposed missing published CSS and JavaScript routes. The server now serves the published reader assets and downloads, including the unchanged self-contained offline HTML. A second failure occurred while the catalogue index was warming: startup delayed reading. Index warming now runs in the background, and the first search waits for the index while reading routes remain responsive. [Server patch and regression tests](products/coursehub/change.patch)

## Verified behavior

The catalogue checks exercised category filtering, search, sorting with cancellation, and opening notes in both styles at desktop and phone sizes. The final application then passed four complete course-entry flows: System Design and DSA at 1440 and 390 px, including chapter navigation, exact-topic search, bookmarks and notes after reload, and unit/chapter switching. Those flows reported no HTTP or JavaScript errors. [Workflow results](products/coursehub/workflow-results.json)

Two server regressions passed: published assets and downloads through GET, HEAD and Range requests; and a deliberately slow initial index with reading requests and a waiting search. The final origin also returned successful homepage, course, MCP initialize, ping and tool-list responses. [Test output](products/coursehub/server-regressions.txt) · [Service results](products/coursehub/service-results.json)

The final live origin also completed the complete global-search task: Ctrl+K, search for “遞迴”, inspect 26 cross-course matches, and open DSA chapter 1. The search request returned HTTP 200 in 286.628 ms; the reader loaded with zero HTTP or page errors. A separate MCP search/read request returned a matching lesson. [Live search observations](products/coursehub/production-search.json)

## Capture and source availability

The public screenshots use one original learning goal, a fixed long source title and nine original catalogue labels. Both versions use the actual app layout and controls. Before loads the saved original stylesheet successfully; after uses the final stylesheet. The separate workflow checks run through the full application and its real course routes. [Fixture](products/coursehub/fixtures.json)

Base revision: `9e15f980e5a9b58b927a3cec1943a3061a8afd8f`. Final task revision: `f97d082d0b598ca2f9bfe80de4dd8ab200b526eb`. The saved before stylesheet came from the existing working copy; its pre-existing changes were retained in both captures. The public patch isolates this task's additions.

The source application is maintained in the owner's checkout. This case publishes the four-file UI/server patch, original fixture, paired screenshots and observed test results. The patch contains the relevant CSS, routing and startup changes plus two focused regressions. [Source details](products/coursehub/source.json) · [Independent visual review](products/coursehub/independent-review.md)
