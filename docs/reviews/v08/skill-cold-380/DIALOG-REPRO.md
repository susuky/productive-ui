# Native modal clipping reproduction

Minimal page: .artifacts/skill-cold-380/dialog-repro/index.html
Runner: .artifacts/skill-cold-380/final-minimal.mjs
Safe replay: python3 docs/reviews/v08/skill-cold-380/replay.py dialog

The 1,797-byte page scrolls the document to 814 px and opens a native modal dialog at 390 × 844. The original, unmodified Skill374 audit reports Close as clipped by the HTML ancestor; measureWorkspace reports that the workspace is not visible.

Observed minimal values: HTML top -814, bottom 30; dialog top 8, bottom 836; editor body top 69, bottom 755; Close top 17, bottom 61, 44 × 44; Save top 773, bottom 817, height 44. Both button center points hit the intended controls. Actual clicks on Close and Save each closed the modal.

The actual Cue case reports clipped height 30 for a 44 px Close at y16–60. Its editor body is y69–751 and its Save action y784–828. Full bounding records and actual images are retained under evidence/v08/skill-cold-380/dialog-top-layer/.

Correction criterion for a later Skill change: a native top-layer modal escapes clipping ancestors outside its top-layer boundary. Its own internal scroll/overflow ancestors and the viewport still apply. Measure visible workspace against those effective bounds. Keep ordinary document clipping checks active. The Skill used in this product remains byte-for-byte unchanged.
