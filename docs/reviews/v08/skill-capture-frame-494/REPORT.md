# Skill 494 — source viewport capture

Status: frozen and operated. The 68-file source comparison, exact shipping synchronization and normal project check passed. The source PNG matches its recorded viewport and preserves source scroll.

The capture helper now takes `screen.png` at the current source viewport. Its recorded viewport, source scroll position and offline presentation already describe that view. Frozen 489 requested a full-page PNG, which could include document content beyond the recorded frame. Candidate 494 changes `fullPage: true` to `fullPage: false` and replaces the adjacent obsolete comment. The existing scroll restoration call is unchanged. [Exact patch](PREPARED-PATCH.json) · [First finding](FIRST-FAILURES.md).

The complete package has 68 files and 798,720 bytes. Only `scripts/capture-design.mjs` changes; the other 67 files retain their full original bytes from 489. The current official Stitch fields from 489, acquired-launcher mode repair from 481 and earlier documented mechanisms remain in this source.

The source materializer writes [SOURCE-MAP.json](SOURCE-MAP.json) and the [complete byte comparison](../../../../evidence/v08/skill-capture-frame-494/SOURCE-CHECK.json). The same Atlas 492 Data page was captured at a 390 × 568 viewport with document height 1,185 and scroll (0, 220). Frozen 489 produced a 375 × 1,185 full-page PNG; 494 produced 390 × 568. Both versions preserved source scroll. Offline verification reported different for both captures: 12 recorded differences before and 16 after, with zero failed resources and zero warnings. The complete initial result remains in [CAPTURE-FRAME.json](../../../../evidence/v08/skill-capture-frame-494/CAPTURE-FRAME.json); its framing result passed.

The original 491 assessment remains attached to frozen 489. Earlier source decisions retain their original candidates, including the [482 decision on 486](../kanso-cold-482/SKILL.md). This targeted correction has no newly assigned independent adoption or numerical verdict.

[Reproduce](REPRODUCE.md) · [Exact public scope](PUBLIC-MANIFEST.json).


The normal [project check](../../../../evidence/v08/skill-capture-frame-494/PROJECT-CHECK.json) exited 0. Its [first log — bounded summary](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/current-refinements-456/70-bounded-evidence.json) retains the existing archived-snapshot link warnings.
