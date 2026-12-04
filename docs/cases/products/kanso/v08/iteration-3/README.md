# Kanso — third refinement

The first independent full acceptance review rated the live product 74/100. Its original report remains under docs/reviews/v08/acceptance-1. This iteration addresses its visible long-title wrap, clipped desktop tags and thin canvas excerpts.

## Delivered result

- The same featured title uses 607 px rather than 479 px, reducing its height from 99 to 50 px without reducing its 36.72 px type.
- The same populated tag field grows from 140 to 651 px and no longer clips its value.
- Canvas cards use the actual document blocks, preserve paragraph boundaries and use a 180-character excerpt. New cards use a 320 px width with 20/16 px title/body type and actual measured height for placement. Existing card positions, IDs, links and chosen type sizes are retained.
- The initial 240-character prototype produced 12.84 px body text on a 320 px phone. The final 180-character version keeps 14.4 px body text and 18 px title type at that size. At 390 px and desktop, new cards retain 16/20 px type. The prototype evidence is preserved in flows-expanded-240.

## Evidence and reproduction

comparison.json and before/after images use the same synthetic backend, clock, locale and source notes. Before captures were taken before opening the changed renderer. The final after capture uses AFTER_ONLY=1 to preserve that original baseline. comparison-expanded-240.json retains the first rendered pass.

The final active-workspace replay completed all nine groups with no page errors: search/reading, database pane, phone metadata, offline/reconnect, actual failed-save retry, 45-section immediate departure/reload, five continuous viewport changes, canvas insertion/source/drawing controls, and short-screen draft recovery. See flows/results.json. Run from the Kanso repository with KANSO_DIST_DIR=/tmp/kanso-v08/dist-iteration3 and KANSO_EVIDENCE_DIR pointing to the desired evidence directory.

TypeScript/Vite build passed. The normal Docker Compose build/up deployed this source to the actual app. deployment.json records the healthy service and 12 successful referenced asset requests.

implementation.patch is incremental to the recorded third-iteration baseline and contains only three scoped source files. Earlier actual app refinements and their evidence remain in iteration-2. Source card excerpt fetching uses the existing notes API. No test-only product hooks or new data migrations were added.
