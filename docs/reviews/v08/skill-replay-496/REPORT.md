# Skill 496 — exact offline presentation replay

Status: frozen and operated. All 68 complete source files match the expected package; one helper changes and 67 files remain identical to 494. The actual offline presentation is verified.

Candidate 496 changes one capture helper over frozen 494. On the same independently reloaded Atlas 492 Data page, the actual offline replay now verifies with zero differences at the existing 0.001 CSS px geometry criterion. The source viewport, source scroll and output PNG remain aligned. [Actual replay](../../../../evidence/v08/skill-replay-496/ACTUAL-REPLAY.json).

| Recorded condition | Frozen 494 | Candidate 496 |
| --- | --- | --- |
| Source viewport | 390 × 568 | 390 × 568 |
| Source client width | 375 px | 375 px |
| Source document height | 1,189 px | 1,189 px |
| Source scroll before and after | (0, 220) | (0, 220) |
| PNG dimensions | 390 × 568 | 390 × 568 |
| Geometry differences | 11 | 0 |
| Offline observation | false | true |
| Presentation verification | different | verified |
| Resource failures / warnings | 0 / 0 | 0 / 0 |

Each side was independently reloaded, with actual fonts and finite animation settled before capture. The output comparison covers viewport, complete form values, element bounds, scroll, focus, selection, native top layer and backdrop styles. The replay criterion remains 0.001 CSS px.

## Two changes in the existing helper

Identity and translation-only ancestor matrices preserve a box's dimensions. The collector now retains DOMRect precision for those cases while preserving the existing scale, rotation and zoom checks. The verifier also applies the observed Chromium file-page offline transition after load, then waits for the actual offline state. [Exact patch](PREPARED.json).

The package contains 68 files and 799,148 bytes. Only scripts/capture-design.mjs changes; the other 67 files retain their complete bytes from 494. The viewport PNG correction in 494 and current official Stitch fields in 489 remain present. [Source map](SOURCE-MAP.json) · [Complete source comparison](../../../../evidence/v08/skill-replay-496/SOURCE-CHECK.json).

## Preserved first results

The first 496 attempt eliminated geometry differences while still reporting offline false. Two subsequent offline-wait attempts timed out. Those original receipts remain public alongside the final result. The original sequential 489→494 capture also retains its own 12/16 differences and frame result. [First failures](FIRST-FAILURES.md).

Independent review 491 assessed frozen 489 and selected installation, primary use, sole standing and removal of the nine overlapping entries while retaining official dependencies. Its first response remains unchanged. Candidate 496 has this actual replay result and its exact source comparison; no new independent adoption or numerical verdict is assigned. [Original source review](../skill-cold-491/REVIEW.md).

[Reproduce](REPRODUCE.md) · [Exact public scope](PUBLIC-MANIFEST.json).

The normal [shipping project check](../../../../evidence/v08/skill-replay-496/PROJECT-CHECK.json) exited 0; its [first log — bounded summary](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/current-refinements-456/70-bounded-evidence.json) retains existing archived-snapshot link warnings.

## Independent source review 498

The [fresh source review](../final-skill-cold-498/REVIEW.md) assessed this exact frozen 496 candidate and chose installation, primary use, sole standing design instructions and removal of all nine overlapping standing groups, retaining official engines, services and materials. Its [first response](../final-skill-cold-498/FIRST-RESPONSE.md) originally chose No for sole standing and remove-nine; that response remains unchanged.

The [exact reading scope](../../../../evidence/v08/final-skill-cold-498/READ-SCOPE.json) contains 44 complete candidate files: SKILL.md, all 35 references and eight implementations. Partial reads are zero and 24 files remain unread. The reviewer performed zero runtime actions and zero helper commands. The executed capture and source-byte evidence above retains its original author-run provenance. No numeric Skill grade was assigned.
