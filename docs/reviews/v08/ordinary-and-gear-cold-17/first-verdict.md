# Frozen first browser verdict — ordinary-and-gear-cold-17

Frozen at: 2026-12-05T06:40:58.901830+00:00

## Decision

| Product | Score /100 | Adopt? | World-class within the operated scope? |
|---|---:|---|---|
| A — 回甘 coffee notebook | 96 | Yes | Yes |
| P — 土間 pottery courses | 80 | No: fix sample cleanup first | No |
| HOME — landing and two working-product entries | 94 | Yes | Yes |
| G0 — original equipment lending | 90 | Yes for its basic lending task | No |
| G1 — continuation equipment lending | 98 | Yes | Yes |

These are separate product judgements from browser operation. The installation-package and autonomous-generation questions belong to the later phase.

The consequential defect is in pottery: **清空示範資料 removes ordinary new courses and enrolments as well as the examples.** I reproduced it twice, including in the original private context that had never imported a backup. The dialog promised to remove sample courses and attendees; the actual downloaded result contained `"classes": []`. Undo restored the authored course. This is the adoption blocker.

The coffee notebook completes the personal task with unusually little friction. The equipment continuation makes a focused, useful improvement: it turns partial returns into visible history and puts the agreement, prior returns and selected return count into the return action. Existing entered data remained intact.

## What I actually operated

One persistent headless Chromium worker used separate private contexts for A, A-import, P, P-import, HOME, G0 and G1. The existing server on port 5840 was reused. No normal user profile or product source was modified.

The desktop viewport was 1440×1000. Phone views were 390×844 and 320×700; enlarged-text work used 390×480. For each enlargement, the responsive view and opened dialog/menu settled first. All elements' actual computed font sizes were captured in one array before any mutation, then each element received exactly twice its own original value. This avoided nested inherited multiplication. The complete command stream records the values and timing.

I authored ordinary long names, tasting notes, equipment identification notes and attendee/course notes rather than using artificial repeated strings. The exact strings are in provenance.json and commands.jsonl.

### Coffee

I recorded **衣索比亞古吉烏拉嘎・雨後花園微批次水洗 74110（冬日慢飲紀念袋）**, a long roaster and origin, 18.5 g coffee, 285 g water, 92°C, 3:10, a grinder setting, multi-stage brewing instructions and a long tasting observation. The displayed ratio was 1:15.4. I saved, reloaded, reopened the editor, appended a cooling observation and saved again.

I archived and undid the note, searched for 龍眼蜜 while filtering to 值得再喝, produced an empty result with 冷萃, and returned to the matching cup. The downloaded JSON contained the complete authored fields. Importing that actual file into a second private context restored the note.

On a phone I opened the long note, used 照這杯再沖, dismissed with Escape, resumed the saved draft, doubled computed text in a 390×480 viewport, entered a fresh tasting observation and keyboard-submitted it. Reload retained the new cup and recipe. The repeat started with fresh tasting/preference values. The enlarged menu could be keyboard-opened and its three buttons were visibly painted and hit-testable.

I also removed the six sample notes after my own work existed. The authored note remained and the visible total became one. The main remaining polish issue is the long 320 px heading: its illustration narrows the title enough to strand a separator on a line and delays access to the recipe. The small ellipsised origin/roaster line also requires detail opening to read the complete source.

Evidence: A-first, A-long-saved, A-detail-320, A-form-2x-short, A-menu-2x-short, A-export.json, A-own-after-sample-removal.

### Pottery

I created **冬日山林餐桌・手捏長盤與植紋小碟創作工作坊（親友同樂場）**, December 19, 13:30–16:00, capacity one, with a long preparation note. I enrolled **歐陽予澄（山林共學團聯絡人）** with a phone number and detailed requirements. The second enrolment, **陳映彤（週六午後限定）**, was explicitly offered waiting position one. Reload preserved both.

I reopened and edited the first attendee, cancelled the enrolment, undid cancellation, cancelled again and promoted the waiting attendee. Restoring the cancelled first attendee into the full class correctly placed them at waiting position one. I searched by attendee name, downloaded/parsed the real JSON backup, imported it into another private context, and downloaded the CSV roster. The CSV contained the correct enrolled/waiting states, order and full notes. At doubled text in the short viewport, I entered and keyboard-submitted a third attendee to waiting position two. The 28 px data-menu actions had actual centre hit targets; the last button's bottom was 478.22 px in a 480 px viewport.

The sample-cleanup defect was discovered through an ordinary transition from examples to personal data. In the imported context it removed the personal class. I then repeated the same action in the original context, which had been populated only by browser forms: the newly created course and its two attendees also disappeared. The post-action downloaded JSON had an empty classes array. Both times Undo restored the course; the original context was reloaded and the course heading was present again.

Other polish concerns are smaller: zero waiting-list content takes a separate phone section before cancelled attendees, and desktop long attendee notes are dense secondary text. The enrolment workflow itself is strong. Sample cleanup needs to retain authored records before adoption.

Evidence: P-first, P-long-saved, P-phone-390, P-phone-320, P-form-2x-short, P-menu-2x-hit-corrected, P-export.json, P-roster.csv, P-direct-demo-confirm, P-direct-demo-cleared, P-direct-cleared-export.json.

### Homepage

The first view communicates an installable skill and presents a prominent, attractive working-product entry. I copied the install command and read its actual clipboard value:

```text
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

The public How to use page explained prerequisites and the plain-language starting requests. I treated destinations under studies/ as products and operated them. The Margin hero link led to the working bookshop; I searched Mara, saved The Shape of a Quiet Day, entered the reading list and reloaded. The saved book remained. The Afterimage hero choice led to a working film programme; I added The Shape of Everyday and Letters in Motion, entered My day and reloaded. The two screenings persisted, with the 11:40–12:10 overlap correctly displayed as 30 minutes.

At 390 and 320 px the first view retained the install command. At 390×480 and doubled computed text the installation button remained reachable and keyboard copying returned the same command. There was no document horizontal overflow. I inspected the large heading's actual text rectangles: it wrapped/hyphenated inside its 354 px width rather than painting off-screen.

The quantitative 4→8 result is below the initial desktop viewport. This misses the workspace's explicit first-view measured-improvement target. The two operated products also lack an on-page route back to the Productive UI gallery, adding browser-history navigation when exploring several examples.

At 06:33 UTC the parent sent a neutral notice that only the lower Atlas/Kanso promotional captures had changed. I reloaded the current homepage at 06:36 UTC and visually inspected the current first view and lower product captures. The final lower images loaded at their 1440×900 natural dimensions. This notice supplied no scores or prior findings.

Evidence: HOME-first, HOME-install, HOME-Margin-saved, HOME-Afterimage-myday, HOME-phone-390, HOME-phone-320, HOME-2x-heading-paint, HOME-2x-copy, HOME-current-before-freeze, HOME-current-below-fold-settled.

### Equipment original versus continuation

Each version received the exact same entered-work.json through 資料與備份 → 匯入備份 → 匯入這份備份 in a separate private context. The original data had a Canon camera already returned and an RF lens still lent to 品妤, plus a long handoff agreement. The post-import downloaded `data` objects from both versions equalled the supplied `data` object exactly.

In each version I independently added **Manfrotto Befree Advanced 碳纖旅行腳架＋三向雲台（山林紀錄組）**, including a long identification/packing note, and lent it with the available Canon to **歐陽若庭（河岸影像工作坊週末組）**. I entered the same long agreement and due date, saved, reloaded, edited the note, searched the borrower and operated partial return/undo. Both phone widths remained usable. Both short doubled-text return forms supported keyboard confirmation of one selected item.

The meaningful changes were discovered through the UI:

- **Original history:** with partial returns already recorded, 借用紀錄 was empty and said records would remain there after return. Finding the already-returned camera required going back to the active loan and opening its detail.
- **Continuation history:** both pending and partially returned loans were present, with per-item returned dates/pending labels and 1/2 or 0/2 progress.
- **Original direct return:** selection and date were present, but the handoff agreement and the previously returned camera were absent.
- **Continuation direct return:** selection, identification note, original agreement and previously returned camera were together. On desktop the agreement sat beside the checklist; on a phone it flowed in the scrollable dialog.
- **Continuation feedback:** the submit label changed from 確認歸還 2 件 to 確認歸還 1 件, and the result explicitly stated that one item remained out.

This is a useful evolution of the lending task, not merely a different visual treatment. It reduces switching while checking returned equipment and makes an already-returned item recoverable through the expected history entry.

After my new work, the continuation's downloaded backup still contained both original gear objects and the original loan object unchanged, plus the new accessory and loan. The evidence supports data continuity across this operated path.

Evidence: G-continuity.json; G0/G1-imported-export.json; G0/G1-long-saved; G0-history versus G1-history; G0/G1-existing-return-desktop; G0/G1-return-2x-short; G1-return-2x-scrolled; G1-after-work-export.json.

## Scoring

Each product was scored independently on the ten requested criteria, using integer 0–5 values. The sum is multiplied by two. criterion-ledger.json contains a concrete justification and evidence references for every 5, and the visible consequence of each deduction.

| Criterion | A | P | HOME | G0 | G1 |
|---|---:|---:|---:|---:|---:|
| first impression | 5 | 5 | 5 | 5 | 5 |
| composition | 4 | 4 | 4 | 4 | 5 |
| typography | 4 | 4 | 5 | 4 | 4 |
| assets/character | 5 | 5 | 5 | 5 | 5 |
| finish across states | 5 | 3 | 5 | 4 | 5 |
| discovery/completion | 5 | 5 | 5 | 4 | 5 |
| continuity/control | 5 | 2 | 4 | 5 | 5 |
| responsive/accessibility | 5 | 5 | 5 | 5 | 5 |
| frontend behavior | 5 | 3 | 5 | 5 | 5 |
| fit to brief | 5 | 4 | 4 | 4 | 5 |

## Evidence corrections

Failed probes are retained in failed-probes.jsonl and the raw process transcript. A singular reading-list label was initially queried as plural; a broad header selector matched two elements; a continuation checkbox's accessible name included its identification note, so an exact old label did not match; and an original-history lookup failed because the partial loan was genuinely absent from history. I corrected the probes from the observed rendered interface.

The first two equipment-detail screenshots were captured during dialog entrance animation. They are retained, but the later -settled captures and the settled return-dialog comparison are the visual evidence used for judgement.

A menu reopened after a text mutation can create new nodes. I repeated pottery's menu measurement from a fresh reload, opened and settled the menu, then captured and doubled all computed fonts before hit testing. The corrected 28 px measurement is the one reported.

The first verdict was frozen before reading the candidate Skill, candidate source, generation narrative or prior review reports.
