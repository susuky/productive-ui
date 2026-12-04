# Concise replay

Run from /home/nvidia/ping/productive-ui with installed Playwright, /usr/bin/google-chrome and Python Pillow. Serve the exact URLs in docs/reviews/v08/acceptance-5-runtime.json. Historical Atlas replay requires iteration8 and the original2/12 synthetic workout; Kanso requires the supplied iteration8 fixture. Label later live builds with their actual revisions.

The launcher copies completed replay scripts into a new timestamped directory under acceptance-5/replays/ and redirects their output there, preserving frozen evidence. It was assembled from the completed scripts at finalization; no additional product run was performed.

```bash
node docs/reviews/v08/acceptance-5/replay.cjs queue
node docs/reviews/v08/acceptance-5/replay.cjs mend
node docs/reviews/v08/acceptance-5/replay.cjs atlas
node docs/reviews/v08/acceptance-5/replay.cjs kanso
node docs/reviews/v08/acceptance-5/replay.cjs squoosh
node docs/reviews/v08/acceptance-5/replay.cjs showcase
node docs/reviews/v08/acceptance-5/replay.cjs homepage
```

Run one family at a time. Queue uses the unchanged A–M fixtures. MEND uses fresh isolated contexts with entered-work data. Atlas/Kanso operate only supplied synthetic data. Squoosh requires before5842/after5843 and decodes both actual downloads. Showcase covers Margin/Afterimage save and recovery. Homepage corresponds to local refinement5.

Exact original captures and logs remain in phase-a/, mend/, atlas/, kanso/, squoosh/ and public/. Each product verdict identifies settled screenshots and corrected selector/loading observations. The separate text-enlargement.cjs records its CSS text-stress method.
