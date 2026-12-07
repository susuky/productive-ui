# Ordinary apps — frozen handoff 156

Implementation and corrected native validation are complete. The deliverable is the frozen successor source plus the full evidence pack. Root can integrate the intended canonical locations and hand these sources to the independent reviewer162.

## Exact source and evidence locations

- Repo: /home/nvidia/ping/productive-ui
- Stillwork successor: docs/studies/stillwork/refinement-49/demo
- Bookshop successor: docs/studies/plain-brief-bookshop/refinement-12
- MANRI successor: docs/studies/plain-brief-photography/refinement-15
- Review documents: docs/reviews/v08/ordinary-evolution-156
- Full evidence: evidence/v08/ordinary-evolution-156
- Manifest: evidence/v08/ordinary-evolution-156/source-manifest.json
- Patch: evidence/v08/ordinary-evolution-156/source-changes.patch
- Exact preimages/postimages: evidence/v08/ordinary-evolution-156/preimages and postimages
- Corrected result index: evidence/v08/ordinary-evolution-156/final-authoritative-results.json
- Full file inventory: evidence/v08/ordinary-evolution-156/evidence-inventory.tsv
- Neutral replay: reviewer-setup.md

The source set has 16 files, 13 changed and 3 unchanged support files. The patch contains 601 lines. Nine JavaScript syntax checks exited 0. The final corrected native cycle uses the frozen manifest. The approved composition is preserved in the matched captures.

## Integration path details

The successors are thin copies that reuse existing dependencies. Copying them to a different depth requires the following path changes in the integrated copy; preserve the frozen successor and postimage evidence.

| Source | Existing successor references | If integrated to its original canonical location |
| --- | --- | --- |
| Stillwork index.html and sw.js | ../../../../demo/demo.css, finish.css?v=35, v08.css?v=35, experience.css?v=75, stillwork-mark.svg | Change those dependencies to local filenames under docs/demo |
| Stillwork sw.js | ../../../../assets/fonts/manrope-latin.woff2 | Use ../assets/fonts/manrope-latin.woff2 under docs/demo |
| Bookshop index.html and sw.js | ../refinement-3/catalog.js, styles.css, refinement.css, display.woff2 | These paths already work at the refinement-12 depth |
| MANRI index.html, credits.html, app.js, sw.js | ../assets/* and ../style.css?v=refinement6b | Remove that leading ../ when integrating into docs/studies/plain-brief-photography |

Keep the native local-storage schema and complete existing exports. The successor service-worker caches are stillwork-refinement-49-v1, yebian-refinement-12-v1, and manri-refinement-15-v1; integrate the asset URL changes into the matching service-worker list.

## Evidence to use

The official Book chain is book-authoritative-original → book-authoritative-warm → book-authoritative-cold → authoritative-fresh-book. It starts by importing the exact original151 native export through the UI. Use book-authoritative-* keyboard files, with actual clicks and full expected insertion.

Stillwork final transfer uses authoritative-cold-still and authoritative-fresh-still. Its cold edit is recorded in cold-final-still-saved-insertion.json; the final body is 4,343 characters and all original drafts/conversations remain identical.

MANRI final transfer uses authoritative-cold-photo and authoritative-fresh-photo. The fresh import consumes authoritative-cold-photo-native-attachment.json decoded from the actual 11,112 B EML. Final TXT is 4,175 B and the actual JSON attachment is 3,460 B, with complete byte equality across transfer.

The earlier two Book warm first-insertion conclusions and the original Book cart/reservation helper conclusions are invalid. Their full files are retained. No old helper success count appears in final-authoritative-results.json. Validation.md names every superseded chain and first failure.

## Observed lesson for an existing reference

The minimal native reproduction shows that repeated sibling status textContent assignments during prose input can split native textarea Undo into last-character units even while the editor node stays mounted. Deduplicate those writes and defer prose-only summary feedback to interaction boundaries; keep completed selections and actions responsive. Verify the actual active editor, the full expected insertion, and the first insertion after an explicit Save before interpreting Undo/Redo.

This lesson is recorded here for root's concise existing-reference update after its verification.

## Cleanup and remaining work

The final owned browser processes were closed (12 → 0), and the driver exited 0. Replay sources and complete native evidence were archived before removing only .artifacts/ordinary-evolution-156. Root filesystem remains at 76%; shared preview port 19544 and PID 3307356 remain active. No owned ports 24320–24323 remain.

Remaining work belongs to root: canonical integration, its concise reference update, and independent reviewer162. This handoff includes no assigned score or review verdict.
