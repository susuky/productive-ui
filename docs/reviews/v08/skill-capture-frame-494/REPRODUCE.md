# Reproduce Skill 494

From the repository root, materialize a new independent complete package:

~~~sh
node docs/reviews/v08/skill-capture-frame-494/prepare-skill494.mjs /path/to/new-skill494
~~~

The helper copies the exact 68-file frozen 489 package, applies the two adjacent source-line changes in `scripts/capture-design.mjs`, preserves each file mode and compares complete file bodies. It reports one changed file and 67 unchanged files. The source scroll restoration call remains exact.

For the actual presentation comparison, open the same scrolled Atlas 492 Data view and call each version's existing capture helper against that live page. Retain both outputs. Compare `screen.png` dimensions with the recorded `capture.json` viewport and inspect the source/offline presentation at that viewport and scroll position. The recorded full-page before capture belongs to frozen 489; the viewport capture belongs to 494.

The authorized shipping operation uses the same materializer with `--ship` and its default destination. It checks the existing 68 shipping files against frozen 489 before synchronizing the exact 494 package. This operation assigns no new source-adoption verdict.

## Recorded operated comparison

The original observed page was Atlas 492 Data and settings / Import and backup at 390 × 568, document height 1,185 and scroll (0, 220). The before PNG was 375 × 1,185 and the 494 PNG was 390 × 568. Both retained source scroll. The initial offline comparison reported 12 and 16 differences respectively, which remain in the [original receipt](../../../../evidence/v08/skill-capture-frame-494/CAPTURE-FRAME.json).
