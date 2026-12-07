# Remaining findings for a separate builder iteration

These observations explain the sealed89/100 judgment. They do not modify the frozen first/final sources or scores. Source paths below refer to the independent after artifact.

## 1. Put production controls earlier in enlarged layouts

**Observed:** at native200% (1440physical width→720CSS width) and desktop root text2, the sidebar and full portrait specimen consume the first working view. The original desktop's artwork/form simultaneity becomes a long vertical sequence before the controls.

**Source:** `docs/reviews/v08/skill-cold-186/after/styles.css` — `.workspace`, the1099px breakpoint, `@container(max-width:54rem)`, `.work-body`, `.specimen`, `.art-button`.

**Evidence:** `evidence/v08/skill-cold-186/first-browser-200-entry.png` and `first-sealed-1440-text2-root.png`. These are the sealed baseline's exact enlarged main layout; the after source retains the same layout rules. `after-final-desktop.png` shows the preserved desktop composition.

**Concrete next change:** make the specimen compact according to the available work-column width, using the already-established thumbnail/full-art interaction. A narrow work column can place its thumbnail and print facts alongside each other before the controls, even when the total browser viewport remains wider than the phone breakpoint. Inspect the same native200% geometry and compare how far the operator must travel to reach Copies and Save.

## 2. Reduce the sticky save region's height in very narrow enlarged text

**Observed:** at320×568 with fixed-root text2, the quote, action and saved status occupy roughly the lower half of the usable screen. Fields remain reachable and Save works, but very little edited context is visible at once.

**Source:** `docs/reviews/v08/skill-cold-186/after/styles.css` — phone `.save-area`, `.quote`, `.quote output`, `.save-state`, their padding/gaps and wrapping.

**Evidence:** `evidence/v08/skill-cold-186/first-verified-320-text2-fixed.png` was opened and used in the sealed score; the after main form retains these save-region rules. The final comparison dialog's independent enlarged layout is shown in `after-final-320-dialog-text2-fixed.png` and `after-final-320-dialog-text2-root.png`.

**Concrete next change:** at short/narrow enlarged configurations, test an in-flow quote/status area or a more compact sticky action composition. Keep actual price, save result and a reachable Save action, then inspect whether the current field and its consequence can be seen together. This targets spatial use, not a smaller type size.

## 3. Make a recovered pending edit reviewable

**Observed:** reload correctly recovers420 while the native saved job remains300, but the UI says only that pending edits exist. An operator returning later must remember which fields were changed or inspect the native file to see the saved values.

**Source:** `docs/reviews/v08/skill-cold-186/after/app.js` — `renderSummary()`, `renderList()`, `current()`, `base()`; `after/index.html` — existing `.save-state` and Discard control.

**Evidence:** `evidence/v08/skill-cold-186/first-pending-recovered.png`, `first-pending-transfer.json`, `after-pending-native.json`. The native values show saved300/pending420 exactly.

**Concrete next change:** add a concise changed-values review through the existing save/status controls, using the existing saved and draft objects. For this actual case it should show Copies300→420 and total$95.00→$110.60. Preserve the current explicit Save/Discard meanings. A permanent secondary-function row is unnecessary.

## 4. Give the production form a more deliberate visual hierarchy

**Observed:** original print media and the job rail provide the strongest identity; the specification panel uses nearly uniform field weight throughout. Format/paper/inks, production timing/state and longer notes compete similarly.

**Source:** `docs/reviews/v08/skill-cold-186/after/styles.css` — `.fields`, `.field-row`, `label`, `legend`, `.status-row`; `after/index.html` form ordering.

**Evidence:** `evidence/v08/skill-cold-186/after-final-desktop.png`, `first-phone-final.png`.

**Concrete next change:** explore one denser grouping of print choices and one calmer grouping of scheduling/notes, using spacing and alignment rather than extra explanatory text. Compare the rendered versions on the same full original content and the same primary task before adopting one. This is a craft opportunity; the current fields already work.

## Artifact preservation

The reviewer has not implemented these follow-up changes. A separate builder can copy the thin after artifact into its own owned area, using `improvement-before-input.json` as the complete real native input. The sealed85/89 judgments and original first/after implementations remain the evaluation record.
