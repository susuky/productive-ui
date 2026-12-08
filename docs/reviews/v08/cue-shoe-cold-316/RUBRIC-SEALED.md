# Independent cold-review rubric — sealed before candidate inspection

Date: 2026-12-08. Reviewer: cue-shoe-cold-316. Task: e647cd2a3955498c8a79af261e7ca26b.

This rubric is written before opening either neutral reviewer entry or candidate UI. Scores will be assigned from this review's own observation. No previous review or score is consulted. Candidate inputs and implementation remain read-only. First impressions and original failures remain in the evidence record even if a later action succeeds.

## Scoring (100 points)

| Dimension | Weight | Evidence required |
|---|---:|---|
| Immediate visual quality | 25 | First views at 1440, 390, and 320×568; hierarchy, typography, composition, individuality, calm density, and immediate delight. An attractive but generic shell scores around 17; exceptional, coherent and memorable craft can earn 23–25. |
| Novice intuition | 15 | Discover import, find original information, begin meaningful work, save/recover, find navigation without source-code instructions. Plain names and visible state matter more than explanatory copy. |
| Daily work quality | 20 | Complete a realistic new job; read full long content, drafts, relationships and history; use available media; keyboard, touch, Undo/Redo; feel whether repeated work stays efficient. |
| Completeness and continuity | 25 | Native import; source data and original media preserved; full Chrome shutdown and owned servers stopped; offline before first navigation; uncached SW-bypassed request fails; native export → blank profile 1 → complete a new job → native export → blank profile 2. Compare full data and original media bytes directly, without hashes. |
| Small-screen and enlarged-text use | 15 | 320×568 completion, no concealed essential control, usable keyboard/touch, 200% text and actual Chrome 200% page zoom; verify resulting geometry and task completion. |

Scores: 0 absent/broken; 25% severe obstacles; 50% useful with repeated friction; 70% competent; 85% excellent with limited weaknesses; 95–100% outstanding demonstrated execution. A mechanism being present earns less than a completed user outcome.

## Decision rules

Would use daily: yes only when the tested core work is efficient, persistent, and recoverable enough to replace my existing tool for the stated job. A qualified yes states the concrete recurring limitation. Score and willingness are separate judgments.

World-class: total at least 90/100; visual at least 22.5/25; no critical data loss, task blockage, inaccessible primary mobile action, or failed continuity requirement. A candidate can be useful and polished without reaching this standard.

Critical defects are user-visible loss of imported/new work, inability to complete the app's central task, false claims about unavailable media, or failed offline/transfer behavior material to the requested workflow. Automation mistakes are recorded separately from product defects.

## Planned evidence order

1. Read the two neutral REVIEWER-START files only; launch each candidate within assigned ports 26280–26299.
2. Seal unedited first screenshots and impressions at 1440, 390 and 320×568 before deeper interaction or source inspection.
3. Import original native data through UI; inspect every original content category and available media; record filename-only references accurately.
4. Complete original-profile new work, keyboard/touch and undo/redo.
5. Test text 200% and actual browser zoom 200%.
6. Close all owned Chrome processes and servers; cold-launch the same profile with offline enabled before first app navigation; prove an uncached bypass request fails.
7. Export natively, restore to an actually blank profile, complete a second realistic job, export again and restore to another actually blank profile. Compare complete native data and exact original-media bytes; inspect generated native customer documents.
8. Seal final scoring, evidence index and cleanup proof; close and drain every owned process. No commit or push.
