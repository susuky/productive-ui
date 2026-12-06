# MANRI — sealed independent UI verdict

**94 / 100 · First look 8 / 10 · Daily adoption: Yes · World class: Conditional**

Preview: http://127.0.0.1:19544/studies/plain-brief-photography/refinement-4/

This verdict was sealed from first-hand UI use before reading the current productive-ui skill, application source, other reviews, or competitor documentation. The first-impression record remains separate and unchanged.

## Decision

I would use this concept website to explore photographic directions, compare services and prepare a complete portable inquiry. Its strongest product decision is the connection between a visible photograph, a saved direction and the eventual inquiry. My two selected brand directions remained attached throughout editing, export, import and offline reopening. The form also changed the five-person brand request to a quotation rather than repeating the one-person base fee.

The visual design is attractive, legible and unusually calm for a form-heavy flow. The remaining world-class conditions are a more distinctive and consistent photographic voice, and more considerate composition when users enlarge text. Neither issue prevented completion of this inquiry.

## 100-point rubric

| Criterion | Earned | Possible | Basis |
|---|---:|---:|---|
| Visual identity and first impression | 12 | 15 | Strong typography, warm palette, varied image scale; three points for inconsistency between hero mood and the quieter everyday/work imagery. |
| Information hierarchy and comprehension | 20 | 20 | Portfolio, services and inquiry are clear; service comparison exposes price, duration, people, delivered images and usage. |
| Main workflow and editing | 25 | 25 | Filtering, detail navigation, two favorites, service selection, full multilingual input, real middle selection, Undo, save and copy completed. |
| Data continuity and portability | 20 | 20 | Full original text, fields and reference IDs survive native transfer and whole-browser offline reopening. |
| Responsive and enlarged-text operation | 17 | 20 | Normal 320-wide and short-phone views work; enlarged hero and comparison-table context lose some efficiency. |
| **Total** | **94** | **100** | |

## Authored input and real task

The complete external original is `evidence/v08/ordinary-cold-62/photography-external-original.json`. It was written before opening this product. It contains a long Chinese/French customer name, a bilingual studio context, multiple complete Chinese/English/Japanese paragraphs, a five-person brand-photography brief, an accessibility-related logistical request, date, budget, usage and delivery questions, and a designated middle sentence.

The actual form contained service, people, month, date, timing, location, purpose, notes, name and contact. I entered all ten through their UI controls. Contact used the complete email. The separately authored phone number was not entered into a nonexistent phone-specific field.

The workflow was:

1. Filter the portfolio to personal brand, inspect “手與土之間” and “你正在做的事,” and save both directions.
2. Compare the three service columns and select the brand service.
3. Enter all ten form values with the entire original note, retaining every paragraph and accented name.
4. Select the designated sentence using real keyboard selection, replace it with the revised afternoon arrival schedule, use Ctrl+Z to restore the full original, then apply the revision again.
5. Save; close the entire source browser; reopen the same profile offline and read all ten fields back.
6. At 390 × 480 with true doubled text, append the full original offline handover paragraph and save.
7. Download the native JSON from the UI. At 320 wide with doubled text, expose the complete inquiry and use the Copy inquiry button. The clipboard and full generated inquiry text matched exactly; the complete long name and revised/continued notes were present.
8. Open a separate empty profile, use the UI import file picker, close that entire browser and reopen it offline. Re-export through the UI and compare every native field.
9. Author a further complete transfer follow-up externally, append it through the imported offline UI at doubled text, save, close the entire browser again and reopen offline. The complete continued note remained exact. A separate native export records this intentional continuation.

No browser storage or database values were injected.

## Native preservation, identifiers and timestamps

Files:

- `photography-native-source.json`
- `photography-native-import-reopened.json`
- `photography-native-all-fields-comparison.json`
- `photography-import-ui-original-comparison.json`
- `photography-native-import-continued.json`
- `photography-native-after-continuation-comparison.json`
- `photography-import-offline-continuation-complete.json`

The recursive source-versus-restored comparison includes **all 16 scalar/list-length rows**, with complete source and restored objects in the evidence. Schema `manri-inquiry/v1`, all ten form fields, reference-array length/order and both reference IDs were retained.

| Field | Source | Restored after offline reopen and UI download |
|---|---|---|
| `savedAt` | 2026-12-06T10:16:16.868Z | 2026-12-06T10:19:30.760Z |
| `updatedAt` | 2026-12-06T10:16:16.868Z | 2026-12-06T10:19:30.760Z |
| Every other compared field | Full value retained | Exact equality |

These are save/export-time changes observed in the actual files. I have not labeled them as an unchanged historical creation time. The native format has one inquiry object and no separate inquiry record ID. Its reference relations are `brand-hands` → “手與土之間” and `brand-studio` → “你正在做的事.” Both corresponding removal controls and images were restored by the UI.

The later intentional continuation changes exactly `notes`, `savedAt` and `updatedAt`. All other compared fields remain equal; the expected complete appended note is stored externally and compared in full.

## Responsive and enlarged-text evidence

I personally inspected 1440 × 1000, 320 × 800 and 390 × 480. Screens include the homepage, services, inquiry, save state, full inquiry text, copy result, draft menu and portfolio detail.

The temporary stylesheet kept the HTML root unchanged and set each body descendant from its original computed value to twice its font size and twice every numeric line height. It retained appearance rather than replacing the UI style. The full per-element metrics are saved. The inquiry had 399 elements before filtering, and the later filtered state had 363; 25 computed line heights were `normal` and recorded separately. Each recorded enlargement had zero font-size failures and zero numeric-line-height failures.

Actions after enlargement included portfolio filtering, opening a direction, next-image navigation, closing the viewer, selecting the brand service, editing full notes, saving, copying complete inquiry text, opening the draft menu and downloading. The responsive check used the original full content throughout.

## Reproducible deductions

### 3 points — photographic voice

At 1440 × 1000, compare the hero's raised arm, taut white fabric and direct gaze with the breakfast thumbnail and the two ceramic-work images. The hero has a fashion-directed energy, while the other images and the copy describe a quieter observational practice. Cream, serif typography and spacing provide consistency; the photo sequence leaves the brand's individual visual voice less precise. This is a stated aesthetic judgment from the visible sequence, not a deduction for being a concept brand or for lacking a sending backend.

Images: `photography-01-first-desktop.jpg`, `photography-04-portfolio-detail.jpg`, `photography-05-second-brand-direction.jpg`.

### 1 point — short-phone enlarged hero

Open the homepage at 390 × 480, apply the true doubled-text stylesheet, then return to the top. The two-column layout remains; the headline wraps into very short fragments and the portfolio action moves below the first viewport. At ordinary text size the same short-phone arrangement is effective and shows both the visual and primary action.

Images: `photography-24-short-home.jpg`, `photography-25-short-text2x-home.jpg`.

### 2 points — enlarged service comparison loses row context

At 320 × 800 and true doubled text, the comparison table is 560 px wide in a 282 px scrolling region. A real horizontal wheel action moved its scroll position from 0 to 278. The brand column is accessible and I successfully chose it, but the row labels disappear to the left, making cross-plan reading require back-and-forth movement.

Images: `photography-29-narrow-text2x-services.jpg`, `photography-30-narrow-text2x-services-actions.jpg`, `photography-37-narrow-text2x-service-horizontal-scroll.jpg`. Dimensions and actual scroll movement are in `photography-services-horizontal-scroll.json`.

## Before-state failures and operation accounting

No main task operation blocked completion or lost content. The recorded before-state shortcomings are the enlarged hero composition and lost table-row context above. They remain in the frozen preview; no app fixes were made by this evaluator.

Two harness observations were corrected without product penalties: an initial button selector included an aria-hidden arrow instead of the exposed accessible name, and an early anchor screenshot caught the smooth-scroll transition. The successful action and settled screenshots are retained alongside the raw operation log.

## Seal

This UI-only decision is final for the frozen refinement-4 preview. Subsequent skill and competitor reading may inform a separate capability judgment, but does not rewrite this score, first impression or deductions.
