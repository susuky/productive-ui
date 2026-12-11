# Atlas 506 — keep the exercise title visible on mobile entry

Frozen on 10 December 2026 at **18:56:40.167 UTC**. Baseline: frozen Atlas 503. The independent 505 observation and its original judgments remain associated with 503. This author report records the focused correction and its native checks.

## Outcome

At **390 × 844**, selecting **Continue workout** from the original 3/5 Today view now leaves the complete Bench Press title below the existing sticky header. The pending Log control stays visible. The correction changes one CSS rule's viewport scope.

| Native entry measurement | Atlas 503 | Atlas 506 |
|---|---:|---:|
| Title glyph top | 31.421875px | 73.421875px |
| Sticky header bottom | 52px | 52px |
| Title clearance below header | −20.578125px | +21.421875px |
| Native hit at the title's top | Header | Exercise title button |
| Existing exercise scroll margin | 18px | 60px |
| Pending Log bottom | 390.453125px | 432.453125px |
| Complete initial native controls | 37 | 37, all values equal |
| Positive horizontal overflow | 0 | 0 |

Both final recipients restored **409 records, seven files and 11 drafts** into empty private state. The matched route is Today → native Continue workout → workout editor visible → 350ms. There was no intervening scroll, focus or field operation. The full title, header boundary, current Log and original exercise photos are visible in the [matched final frames](MATCHED-PAIRS.json). [The final receipt](../../../../evidence/v08/atlas-entry-506/06-FINAL-MATCHED-ENTRY.json) records the actual geometry.

## Cause and exact change

The existing Training entry handler reveals the current exercise with `scrollIntoView({block:'start'})`. A higher-specificity rule in Atlas463.css applied an 18px scroll margin to that exercise wrapper at every width. The phone's sticky header is 52px tall, so it covered the top of the title.

The 18px rule now applies at widths of **761px and above**. At phone widths, the existing Training.css rule supplies **60px plus the existing activity-dock allowance**. Entry handlers, focus order, labels, sorting, dates and native persistence remain byte-for-byte unchanged. No row or control is added.

[PREPARED.json](PREPARED.json) contains the exact one-line replacement; [SOURCE-MAP.json](SOURCE-MAP.json) names the full public owner.

## Native continuity and original home state

After the same normal reload, all **37 complete native control values** match between 503 and 506. Logging the third Bench set once on each side advances the original workout from **3/5 to 4/5**. All **35 post-Log values** match. The recorded Bench summary appears and the next Row Log stays visible, with its bottom at **525.109375px** inside the **785px** usable viewport bottom on both sides. The [native regression receipt](../../../../evidence/v08/atlas-entry-506/07-FINAL-NATIVE-LOG-AND-RELOAD.json) preserves those outcomes.

Fresh 1440 × 900 and 390 × 844 Today images retain **3/5 recorded, Continue workout, and Bench Press 40.5 kg × 8**, captured before new logging. The original exercise photos loaded from the same inherited assets. [PRIMARY-COMPARISON.json](PRIMARY-COMPARISON.json) separates the original 447 → current 506 home comparison from the strict 503 → 506 entry comparison.

## Build dependency correction retained

The first isolated reconstruction omitted the predecessor's linked `apps/web/public/exercise-media` directory. Its build exited 0, but the rendered thumbnails showed fallback icons. The [first fallback image](../../../../evidence/v08/atlas-entry-506/frames/initial-fallback-entry-390.png) and [initial build result](../../../../evidence/v08/atlas-entry-506/02-BUILD.json) are retained.

The final reconstruction starts from the complete frozen 503 source and preserves its existing link to `.artifacts/actual-refinement-325/frozen/atlas-media`. The normal Vite build copies those original public assets. Both selected photo files match the predecessor's complete bytes, and the final native entry shows both at natural width **384px**. No source image or native record was substituted. [The final build receipt](../../../../evidence/v08/atlas-entry-506/02b-BUILD-WITH-MEDIA.json) records the dependency and actual build exit 0.

The public preparation helper preserves that asset link and requires its referent to be present. [REPRODUCE.md](REPRODUCE.md) describes the normal build steps. The public replay matches **1,476 regular source files**, with **one changed owner and 1,475 unchanged files**, and retains the same public-media link target. [SOURCE-REPLAY.json](../../../../evidence/v08/atlas-entry-506/SOURCE-REPLAY.json) records those actual results.

## Retained failures and delivery

A screenshot readiness check initially waited for a hidden, zero-size lazy image. It was corrected to inspect visible photos; the existing imported recipient was resumed without repeating a record mutation. A premature freeze attempt stopped before writing a source map because the final native receipt was not yet complete. The raw failure history remains private; [FIRST-FAILURES.md](FIRST-FAILURES.md) records the bounded distinctions.

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) is the exact public scope. It includes the original 447 home-image dependencies, selected app frames, the single public source owner, reconstruction helper and bounded receipts. Native archives, full control values, DOM snapshots, credentials and runtime state remain private. The controller closed normally at **19:03:00.956 UTC**, exited **0**, and its output was fully drained. All **eight owned process groups** stopped, four browser contexts closed, ports **30590–30599** closed, and display **:157** was removed. The [closure receipt](../../../../evidence/v08/atlas-entry-506/CONTROLLER-CLOSE.json) records those observations.
