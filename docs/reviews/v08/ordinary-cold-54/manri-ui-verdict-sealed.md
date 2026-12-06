# MANRI — sealed independent UI verdict

Sealed: 2026-12-06. Reviewer: ordinary-cold-54. Product: `http://127.0.0.1:19544/studies/plain-brief-photography/`. This verdict was completed before reading the Productive UI skill, other reviews, scores or implementation reports.

## Decision

**Daily adoption: Conditional. World-class finished product: No.**

I would return to this site to collect visual references and prepare a photography inquiry. It is attractive, clear and unusually careful about keeping a long draft usable. For an actual photography customer journey, I want one visible next action that delivers the prepared inquiry to the studio. The present journey ends with saving, copying or downloading a local draft.

The design has a convincing sense of warmth and care. Its short-phone layout is a particular success. Two concrete details still weaken confidence: a seven-person family retains the displayed standard 2–5-person package price, and import errors appear far below the action that caused them.

## Scores from an ordinary user

| Dimension | Score / 10 | Observed reason |
|---|---:|---|
| First-look appeal | 8.5 | Warm paper, a strong Chinese serif headline and large photography make the offer feel tangible. |
| Information hierarchy | 8.5 | Portfolio, services and inquiry form have clear roles. The draft’s side summary helps connect choices with the planned session. |
| First use | 9 | “看作品選輯” is an obvious first action; category filtering, photo detail, favorites and “用這個方向詢問” form a coherent path. |
| Reading and editing | 8 | Labels are clear and long prose is preserved. Long purpose text remains a single-line input; the notes box requires internal scrolling. |
| Daily task speed | 8.5 | Favorites automatically join the inquiry, the chosen category sets the service, and copy / native download save repeated work. |
| Mobile and enlarged text | 8.5 | Normal 320 px and 390 × 480 layouts work. The short-phone hero deliberately changes to a compact image/text pair. Real 200% text remains operable. |
| Content fidelity | 9.5 | Full title, notes, paragraph breaks and reference IDs remain exact. Native export/import changes savedAt and updatedAt. |
| Error recovery | 7.5 | Text Undo and invalid-import preservation work. The invalid-import message is below the viewport at the time of the action. |
| Brand recognition | 8 | The name, color and typography are coherent; the imagery gives a weaker sense of the promised Tainan location. |
| Finish and detail | 8.5 | Good responsive composition, native import/export and useful draft persistence. Package exceptions and error placement need another pass. |

Unweighted mean: **8.5 / 10**.

## First encounter and original material

I first viewed the page at 1440 × 1000 in a fresh persistent browser profile. Before clicking anything I sealed the impression and chose “看作品選輯” as my first action.

The full inquiry had already been authored in `.artifacts/ordinary-cold-54/authored-originals.json`. It concerns a seven-person family, an elderly grandmother, two children, an old dog, two possible dates, indoor photography, budget, privacy, print delivery and mixed Chinese/English text. The complete long purpose/title and all paragraphs were entered unchanged before the planned middle passage was edited.

## Completed customer journey

- Opened the portfolio, chose Family, opened “一起吃早餐”, favorited it, moved to the next family direction, favorited that photo and used “用這個方向詢問”.
- Filled the actual inquiry form with seven people, December, weekend timing, home location, the full authored purpose/title, the full notes, name and email.
- Selected the authored middle sentence, replaced it using keyboard input, used Control+Z and compared the complete original value. Reapplied the replacement and saved the draft.
- Used the actual Copy inquiry action. Read the resulting clipboard and compared it with the complete generated inquiry. They match exactly; the full notes and long purpose are contained.
- Downloaded a native JSON draft through Draft options.
- Closed the entire browser, reopened the persistent profile and downloaded again. All content, settings and reference IDs are preserved; both savedAt and updatedAt change.
- Closed the browser again and reopened with networking disabled before navigation. The inquiry loaded, including references. Changed timing to a fixed date, entered 2026-12-19, saved and downloaded while offline.
- Opened a new empty profile, imported the downloaded native draft through the actual file picker, closed the browser, reopened and exported again.
- Compared every native field recursively, including the complete references array. Twelve of the fourteen top-level fields are exact; savedAt and updatedAt differ.
- Imported an unrelated JSON file through the product UI. The draft content remained intact. The visible response says “無法匯入。請選擇慢日下載的 JSON 草稿。”
- Inspected the normal 320 × 812 and 390 × 480 home and inquiry layouts, plus 200% computed font size and line height. At 390 × 480 I performed a real middle edit, Undo and Save with enlarged text.

Portfolio discovery was exercised through the category and favorites controls presented by the product.

## Exact native comparison

The final source and imported/reopened draft retain these fields exactly:

`schema`, `service`, `people`, `month`, `date`, `timing`, `location`, `purpose`, `notes`, `name`, `contact`, `references`.

The reference IDs are `family-breakfast` and `family-kitchen`, in the original order. No shorter text, whitespace normalization or substitute record was used.

The recorded round-trip differences are:

| Field | Native source | Imported and reopened export |
|---|---|---|
| savedAt | 2026-12-06T08:35:26.327Z | 2026-12-06T08:35:58.626Z |
| updatedAt | 2026-12-06T08:35:26.327Z | 2026-12-06T08:35:58.626Z |

The full comparison therefore records `allFieldsExact: false`. The complete authored content and reference relationships are exact.

## Specific findings

### Strongest result: short-phone composition

At 390 × 480, the home page places the headline, short description and portfolio action beside a narrow portrait. The first viewport contains both visual proof and a next step. At 320 × 812 the same page uses a comfortable single column. This feels deliberately adapted to the actual screen.

### Package exception remains unresolved in the summary

The service comparison presents Family as 2–5 people at NT$ 6,800. I entered seven people. The draft summary simultaneously displays “7 人” and “方案費用 NT$ 6,800”, with no visible change in pricing status. The summary should explicitly move this selection to a custom-quote state or state the applicable extra-person rule.

### Import error is separated from its cause

At 1440 × 1000, the invalid-import message’s top was at viewport y = 1272.5 after importing from the top Draft options menu. I had to scroll to see it. The draft survived, and the wording gives an actionable recovery. Put that response beside the import control or move focus to an in-view status.

### Long content is safe but still somewhat cumbersome to edit

The notes preserve the entire original, and native Undo works. The long purpose is a single-line input; on a phone its ending is visible only through horizontal field scrolling. An automatically growing purpose field and a larger writing area would make revisiting a detailed inquiry easier.

## Evidence map

| Result | Evidence |
|---|---|
| First view / first action | `manri-first-impression-sealed.md`; `manri-01-first.jpg/json`, `manri-02-first-action-work.jpg/json` |
| Category, gallery and favorite path | `manri-03-family-filter.jpg/json`, `manri-04-family-detail.jpg/json`, `manri-05-second-family-direction.jpg/json` |
| Full authored entry and middle Undo | `manri-08-original-filled.jpg/json`, `manri-09-middle-selected.jpg/json`, `manri-middle-edit-full.json` |
| Copy fidelity | `manri-copy-complete.json` |
| Native full browser reopen | `manri-native-source.json`, `manri-native-reopened.json`, `manri-browser-reopen-all-fields.json` |
| Offline reopen / edit / save | `manri-13-offline-full-reopen.jpg/json`, `manri-14-offline-saved.jpg/json`, `manri-offline-result.json` |
| Empty-profile import and browser reopen | `manri-15-import-empty.jpg/json`, `manri-17-import-complete.jpg/json`, `manri-18-import-browser-reopened.jpg/json` |
| Complete native comparison | `manri-native-offline-source.json`, `manri-native-import-reopened.json`, `manri-native-all-field-differences.json` |
| Responsive home / form | `manri-19-narrow-home.jpg`, `manri-20-short-home.jpg`, `manri-21-short-inquiry-top.jpg`, `manri-22-short-notes.jpg` |
| Real 200% text and functional editing | `manri-23-short-notes-text2x.jpg`, `manri-24-short-text2x-selection.jpg`, `manri-25-short-text2x-save.jpg`, `manri-text2x-edit-full.json` |
| True enlargement at each baseline viewport | `manri-26-narrow-home-text2x.jpg`, `manri-28-desktop-actual-text2x.jpg`, `manri-text2x-computed-evidence.json`, `manri-desktop-text2x-computed-evidence.json` |
| Invalid import and feedback placement | `manri-invalid-import-preservation.json`, `manri-invalid-feedback-location.json`, `manri-30-invalid-feedback-original-position.jpg`, `manri-31-invalid-feedback-visible.jpg` |

Evidence filenames are relative to `evidence/v08/ordinary-cold-54/`; the first-impression document is in this review directory. Screenshots used for visual judgments were personally viewed.

No product files were modified.
