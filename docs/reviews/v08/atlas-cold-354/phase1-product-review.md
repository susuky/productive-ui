# Training Atlas — independent cold review 354

**96/100 · A. Wow: yes. Daily use: yes. Novice world-class: yes.**

The product rubric and acceptance conditions were sealed before first navigation. The product score was sealed before reading Productive UI or competitor skills. The only product entry was `docs/reviews/v08/actual-refinement-349/REVIEWER-START.md`. Existing reviews, builder reports and other agents' judgments were excluded.

## Scores

| Dimension | Score | Decisive observation |
|---|---:|---|
| First impression and hierarchy | 14/15 | Athletic typography, lime active-session focus, movement images and large loads create a distinctive working screen. Login is generic. |
| Everyday task | 24/25 | Two real ten-set workouts, decimal loads, half-step RPE, long bilingual notes, history and drafts work. Draft hydration can briefly precede the full text. |
| Full portability | 20/20 | Complete native records, draft headers and original bytes survive both fresh environments. |
| Cold offline continuity | 15/15 | Browser, server and display really stopped; new browser first navigation worked offline and accepted new work. |
| Responsive and accessible operation | 18/20 | Desktop, 390, 320, text 200%, native browser 200%, keyboard and touch passed. Secondary actions wrap onto an extra toolbar row at 320. |
| Novice burden | 5/5 | Task names, completion progress and restore status make the next action understandable. |

The first restored screen earns wow because its active-session emphasis is useful, not merely decorative: it tells me where to resume while keeping the workout quantities readable. I would use it daily because twenty new sets and two complete transfers preserved my work. The novice judgment rests on a finished visual language and a reliable ordinary workflow that did not ask for design or implementation decisions.

## Complete data and real work

Starting data: **153 records, 3 attachments, 3 unfinished drafts**. The review used the complete native archive. Long original workout drafts were read through the UI (1,394 and 1,315 characters); the original plan draft, complete attachment annotation and all three original media files were also opened/read/downloaded.

The first completed workout was **Harbour lunch — controlled upper · 354**, 43 minutes, ten sets, with a 793-character bilingual note. A genuine cold offline continuation extended the note to 1,063 characters. After the first fresh restore I completed **Harbour evening — lighter technique · 354**, a 31-minute deload with ten sets and a 706-character note. That intervening work was the input to the second restore.

| Stage | Records | Native result |
|---|---:|---|
| Original restore | 153 | Full original values present |
| First transfer input | 168 | Original data plus first workout and offline work |
| Fresh environment 1 before restore | 0 | New state directory, profile and account |
| Fresh environment 1 after restore | 168 | Complete values, drafts and bytes equal |
| Second transfer input | 183 | Real new workout performed between restores |
| Fresh environment 2 before restore | 0 | Another new state directory, profile and account |
| Fresh environment 2 after restore | 183 | Complete values, drafts and bytes equal |

Comparison parsed the app's native export format and compared full JSON values and raw original attachment bytes. The only explicit transformation was the account owner UUID required by the new local accounts. No timestamps, record fields or drafts were dropped from the comparison. No new hash/checksum/fingerprint was created.

## Offline and accessibility

All owned browser processes, the main server and Xvfb were stopped; the application port was closed. A newly launched browser using the same persisted profile started at about:blank with networking disabled before its first application navigation. It opened the cached app, showed the full restored work, saved a new note offline and later synced it into the native export.

Native Chrome zoom was changed with actual keyboard shortcuts: DPR 1→2, innerWidth 1440→720, visualViewport.scale remained 1 and root CSS zoom remained 1. Text-only 200% was measured separately. Complete note values remained exact. Keyboard entry, Enter logging, Tab, Escape, focus return and touch actions were operated.

## Remaining issue

At **320×740**, More and Plan wrap below the date/saved/notes row. The extra row costs scarce working height. Keep secondary commands inside the existing toolbar/overflow while retaining usable touch targets. Evidence: `screens/013-phone320-session.png`.

## Evidence and first failures

Evidence root: `/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-354`.

Key files: `originals-preserved-after-new-and-offline-work.json`, `fresh1-all-values-and-bytes.json`, `first-restored-data-preserved-after-second-work.json`, `fresh2-all-values-and-bytes.json`, `fresh2-new-work-full-readbacks.json`, `original-media-ui-bytes.json`, `cold-offline-shutdown.json`, `cold-offline-first-navigation.json`, `native200-measurements.json`, `phase1-cleanup.json`.

Final 183-record native input: `downloads/transfer2-input.atlas`. Output after the second fresh restore: `downloads/fresh2-restored.atlas`.

An initial automation selected a restore file while the details panel was closed and did not click confirmation. The resulting empty screen and original impression are retained, followed by an explicit correction and the real restored first impression. An early textarea read happened before draft hydration; the complete settled value and screenshot are retained. These are identified separately from product failures. The candidate was never modified.
