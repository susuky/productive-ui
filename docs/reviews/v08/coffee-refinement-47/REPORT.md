# Coffee20 — preserve the complete authored flavor

Fresh ordinary46 reproduced a real input loss in frozen Coffee19: `白桃烏龍 / white peach oolong` was saved as `白桃烏龍 / white peach oolon`. The existing custom flavor input had `maxlength="24"`. The native data model already accepts the complete value.

## Change and actual replay

Coffee20 removes that input limit and updates its existing offline cache version. The application JavaScript and native schema are unchanged. [Exact source patch](source.patch).

Root replayed the reviewer's entire original authored record through the actual forms in separate baseline and candidate contexts. The baseline loses the final `g`; the candidate preserves the complete original flavor and every supplied field. Both were saved, reloaded and exported through the actual UI. The candidate's complete native export was then imported in a fresh context, reloaded and exported again: all seven records and their IDs remain equal. The only re-export envelope difference is `exportedAt`.

At 320px the full flavor remains readable and the document stays320px wide. The same holds after genuine2× text enlargement;279 original elements retain the requested font sizes and native appearance. The final actual flavor tag reads `白桃烏龍 / white peach oolong`.

- [Original complete authored input](../../../../evidence/v08/coffee-refinement-47/original-authored-input.json)
- [Baseline original-field comparison](../../../../evidence/v08/coffee-refinement-47/before-input-comparison-corrected.json)
- [Candidate original-field comparison](../../../../evidence/v08/coffee-refinement-47/after-input-comparison-corrected.json)
- [Full native transfer comparison](../../../../evidence/v08/coffee-refinement-47/native-transfer-comparison.json)
- [Unfiltered native re-export differences](../../../../evidence/v08/coffee-refinement-47/native-reexport-differences.json)
- [320px genuine2× observation](../../../../evidence/v08/coffee-refinement-47/after-phone-320-text200.json)
- [Original harness attempts](../../../../evidence/v08/coffee-refinement-47/attempts.json)

The first comparison mistakenly constructed91 and296 as Python floats and reported representation differences against JSON integers. Those complete first results remain in the evidence; the corrected expectations parse the original supplied numeric strings. A subsequent Playwright wait used a positional argument where the API requires a keyword. The already completed import was observed again without repeating the import.

## Delivery

The complete source is frozen at `docs/studies/current-input/new-product/refinement-20/app/` and copied byte-for-byte to `docs/apps/coffee-notes/`. The current-input page points to Coffee20. Frozen Coffee19 and ordinary46's original89/100 Conditional/Conditional judgment remain unchanged; its independent Coffee20 follow-up is separate.
