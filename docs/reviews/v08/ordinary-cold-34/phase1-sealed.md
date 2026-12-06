# Ordinary cold review 34 — Phase 1 SEALED

Sealed 2026-12-06. Independent fresh reviewer; rubric fixed in `rubric.md` before the first application interaction. These scores are final for the frozen applications reviewed here. No earlier score, builder diagnosis, application implementation source, or design skill was read.

## Verdict and criterion ledger

World-class threshold declared in advance: **92/100**, with no consequential authored-data loss, unrecoverable ordinary action, or unreachable primary task on the phone / genuine 2× text view.

| Product | Core task / 35 | Orientation and reading / 20 | Interaction and recovery / 20 | Responsive / 15 | Native portability / 10 | Total | Daily adoption | Operated task reaches threshold |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Coffee journal | 35 | 20 | 20 | 13 | 10 | **98** | **Yes** | **Yes** |
| Equipment lending | 35 | 20 | 20 | 15 | 10 | **100** | **Yes** | **Yes** |
| Pottery classes | 25 | 20 | 20 | 13 | 10 | **88** | **Conditional** — add explicit attendance | **No** |
| Stillwork | 35 | 20 | 8 | 15 | 10 | **88** | **Conditional** — restore reading position | **No** |

No score was moved toward a requested target. The equipment-lending journey incurred no observed deduction under the declared rubric.

## Frozen targets and exposure

- Coffee: `http://127.0.0.1:19311/coffee/`
- Gear: `http://127.0.0.1:19311/gear/`
- Stillwork entry: `http://127.0.0.1:19311/stillwork/` (redirected to Inbox)
- Stillwork Documents: the product's Documents navigation in the same frozen application.
- Pottery: `https://susuky.github.io/productive-ui/studies/plain-brief-pottery/refinement-10/app/`

The required `work_on_project` bootstrap automatically exposed root AGENTS.md and Git status filenames. I recorded this incidental exposure before operating the applications and did not explore those files. Phase-1 materials were the supplied neutral review packet plus the two explicitly allowed mechanical JavaScript helpers. No server, application source, shared task, Git staging area, commit, or production service was changed. Each initial and import test used my own new browser context.

## First impressions retained

The exact first impressions were written to `evidence/v08/ordinary-cold-34/observations.jsonl` before filling any application form.

**Coffee:** warm editorial identity; the selected cup and repeat recipe were immediately understandable in the split view. Typography, flavor chips and restrained color looked finished. No initial usability failure.

**Gear:** an exceptionally direct first-loan form asking who and what. Spare navigation and a modest visual identity. The surrounding empty space caused no task cost.

**Pottery:** a useful, dense class list and roster with clear dates, capacity and waiting list. Warm typography and restrained borders looked finished. Attendance was not apparent on the initial view.

**Stillwork:** a calm but generic empty conversation form. Inbox and Documents were clear. The entry did not yet show the value of an established writing workspace; the populated document view later did.

First screenshots: `coffee-01-first-desktop.png`, `gear-01-first-desktop.png`, `pottery-01-first-desktop.png`, and `still-01-first-desktop.png` in the evidence directory.

## Coffee — 98 / daily Yes / threshold Yes

I authored the long bean name **阿里山 Élan・晨霧批次 27 — 焙後第十四天的桂花烏龍**, origin and roaster, custom flavor, rating, favorite state, and a recipe of 18 g / 288 g / 92°C / 2:50. Both tasting notes and brewing instructions contained leading spaces, double spaces, blank lines, trailing spaces, Chinese, French and Japanese.

I closed the draft, reloaded, resumed it, saved with the keyboard, found the cup with `Élan`, archived it, restored it, and used **照這杯再沖**. The repeat created a separate cup; its copied recipe was adjusted to 91°C and given an original second-cup note. The original cup retained its rating and flavor. Both notes survived native export → fresh-context import → reload → export with identical complete record values and stable IDs.

Keyboard navigation from the last textarea reached Discard and Save in order. On the short phone with genuine 2× text, the editor retained a usable textarea and visible save footer. The native date control kept its appearance.

**Deduction: −2 responsive.** At 390×568 with genuine 2× text, the enlarged wordmark/header and long bean title occupy the first view; the tasting paragraph starts at y=821.81. The recipe and tasting content remain reachable by scrolling, and editing remains usable. The information hierarchy could prioritize returning to an already selected cup more efficiently.

Direct evidence:

- Draft recovery: `coffee-04-recovered-fields.json`
- Saved/search view: `coffee-05-saved-search.png`
- Archive and undo: `coffee-06-archive-ui.json`, `coffee-07-archive-undo-ui.json`
- Repeat complete fields: `coffee-08-repeat-fields.json`
- Native values: `coffee-native-before.json`, `coffee-native-after.json`
- Short-phone normal / 2×: `coffeeFresh-03-short-normal.png`, `coffeeFresh-04-short-2x.png`
- 2× edit/save: `coffeeFresh-05-editor-2x.png`, `coffeeFresh-06-editor-notes-2x.png`
- Corrected visible-text geometry: `coffeeFresh-07-corrected-workspace.json`

## Equipment lending — 100 / daily Yes / threshold Yes

I recorded a loan of **Gitzo GT1545T 碳纖旅行腳架 + α7R V 快拆套件（銀色）** to **林予晴 / Camille Nguyễn — 森林影像協作組**, selected the accessory category, set an expected return date, and authored a multilingual handoff checklist with significant spaces and paragraph breaks.

The first-use flow carried both initial fields into the loan editor. The established view made the holder and due date clear. I opened the detail, recorded return, used Undo, recorded the return again, and found the retained history after reload. The returned item remained attached to the original loan. The native round trip preserved the complete gear and loan objects, including the `gearId` relationship, handoff note and returned date.

On the phone, the history entry keeps the object, borrower and returned state visible. At 390×568 / genuine 2×, the detail and edit views scroll while the save footer remains reachable. Keyboard Tab from the note field reached Discard draft and Save changes. The settled editor's full text measurement was valid before keyboard save.

**Remaining deductions / blockers: none observed in this operated lifecycle.**

Direct evidence:

- Original filled loan: `gear-02-loan-filled.png`
- Return / undo / final history: `gear-04-returned-ui.json`, `gear-05-undo-return-ui.json`, `gear-06-history.png`
- Native values and relationship: `gear-native-before.json`, `gear-native-after.json`
- Phone history: `gearFresh-02-phone.png`
- Settled short-phone detail: `gearFresh-07-short-normal-settled.png`
- 2× notes and save: `gearFresh-06-editor-notes-2x.png`, `gearFresh-07-editor-2x-observed.json`

## Pottery — 88 / daily Conditional / threshold No

I created **冬日茶席・手捏薄胎杯與青瓷釉色研究 / Winter clay**, capacity three, with original class preparation notes. I enrolled **陳映竹 / Émilie Nguyễn — 週末茶器研究組**, a phone number and a multiline person note. The arrival time **到場 09:55 / arrivée confirmée** was authored in that note.

I canceled the enrollment, used Undo, reloaded, reopened the person editor, and searched by `Émilie`. Class title, capacity, person identity, phone, class note, person note and the nested relationship survived the native round trip exactly. Long names and paragraphs remain readable on the normal phone. The enlarged editor's last field leads by Tab to Return and Save changes, both visible in the footer.

**Deduction: −10 core task.** Attendance remains free text in this workflow. The roster, class settings and complete enrollment editor expose registration/cancellation, but no present/absent state, check-in action or attendance total. A teacher must reopen the note and infer attendance from prose. I would adopt it for daily class management after attendance becomes an explicit, persistent action.

**Deduction: −2 responsive.** At 390×568 / genuine 2×, the long class title dominates the first viewport and the roster begins further down. The class heading is 470.44 px tall and starts at y=263.61. The roster and editing controls remain reachable. A compact persistent class context would leave more room for the people being managed.

Direct evidence:

- Original class input and roster: `pottery-02-class-filled.png`, `pottery-03-authored-roster.png`
- Full settings and enrollment controls: `pottery-04-class-options-ui.json`, `pottery-08-all-enrollment-controls.json`, `pottery-08-all-enrollment-controls.png`
- Cancellation / undo / saved values: `pottery-05-cancel-probe-ui.json`, `pottery-06-cancel-undo-ui.json`, `pottery-07-reloaded-fields.json`
- Native class/person/notes: `pottery-native-before.json`, `pottery-native-after.json`
- Normal phone / enlarged short phone: `potteryFresh-02-phone.png`, `potteryFresh-04-short-2x.png`
- 2× notes/save: `potteryFresh-06-editor-notes-2x.png`

## Stillwork — 88 / daily Conditional / threshold No

I created a local conversation for **周雨禾 / Anaïs Nguyễn**, then wrote a 24-section bilingual field document titled **山城步行調查 — 夜間動線與雨天閱讀筆記 / Carnet de terrain**. The document contains original multilingual paragraphs, indents, double spaces and blank lines. I saved, reloaded, made and undid a text mistake, and used Ctrl+Enter to save an original multiline reply.

Document text, conversation body, reply, IDs, note order and parent conversation relationship survived complete workspace export → fresh import → reload → export. The note-only export was also retained. The mistake undo restored the complete document exactly. At genuine 2× on the short phone, the writing area remains generous and the native keyboard undo plus Save operation worked. Changes in toolbar DOM were detected and remeasured after restoring the original text state.

**Deduction: −12 interaction / continuity.** Returning to the same long document resets the reading position. A wheel-scrolled `.document-content` at **scrollTop 2100** returns to **0** after **Inbox → Documents**. A separate **reload** reproduction also returns **2100 → 0**. The before screenshot shows sections 12–15; afterward the title and section 1 are shown. This adds repeated locating work to the central sustained-reading task. Daily adoption is conditional on restoring each document's reading position across these ordinary returns.

The original keyboard probe is retained: it reached scrollTop 100 and returned to zero. The decisive reproduction used actual wheel scrolling and a settled view; it was repeated independently through reload.

Direct evidence:

- Long saved document: `still-04-document-saved.png`, `still-04-fields.json`
- Initial probe: `still-05-position-before.json`, `still-06-position-after-navigation.json`, `still-07-position-after-reload.json`
- Navigation reproduction: `still-08-wheel-before.json`, `still-09-wheel-after-navigation.json`, corresponding PNGs
- Reload reproduction: `still-15-before-reload-position.json`, `still-16-after-reload-position.json`, corresponding PNGs
- Mistake and complete undo: `still-11-mistake-value.txt`, `still-12-undo-value.txt`
- Conversation/reply: `still-14-conversation-reply.png`, `still-reply-complete-values.json`
- Native complete workspace: `still-workspace-native-before.json`, `still-workspace-native-after.json`, `still-reply-native-before.json`, `still-reply-native-after.json`
- 2× document: `stillFresh-04-short-2x.png`, `stillFresh-06-final-2x-reading.png`, `stillFresh-06-final-2x-observed.json`

## Data and measurement record

All evidence paths above are under `evidence/v08/ordinary-cold-34/`.

The complete authored inputs are retained in `authored-values.json`, `authored-final-values.json` and `authored-values-with-reply.json`. `native-roundtrip-full-values.json` and `native-fidelity-complete-values.json` retain both complete native sides. `native-value-equality.json` records successful complete-value comparisons for all four products; `still-reply-complete-values.json` adds the saved reply and parent relationship.

Stable identities include Coffee `cup-1796516263889-gzee3` and `cup-1796516354270-cgccf`; Gear `gear-mxb3dioq-azlk9` linked from `loan-mxb3dioq-wcw3p`; Pottery class `cmxb3dit80` containing person `pmxb3dxe61`; Stillwork conversation 1 and note 1, with the reply preserved within conversation 1.

Desktop was 1440×1000, phone 390×844, and short phone 390×568. Genuine 2× used the allowed helper: all HTMLElement originals, including HTML, were captured together; computed font sizes and numeric line heights doubled; native appearance remained unchanged. Initial complete snapshots covered 251 / 100 / 120 / 252 elements for Coffee / Gear / Pottery / Stillwork. Full per-element records are retained in the `*-text-2x-full.json` files. New editors and changed save controls were checked for disconnected/added elements, restored, and remeasured. Final accepted observations have no missing elements, font mismatch, numeric line-height mismatch or appearance mismatch.

## Preserved probes and corrections

- The first Coffee native comparison used JSON string equality and reported false because import changed object property insertion order. Complete-record `isDeepStrictEqual` succeeded. The original result remains in `driver-results.jsonl`; native files and all actual values were retained. No product deduction.
- The first Coffee text geometry selector chose a hidden origin paragraph. The visible `.tasting-note` selector was then measured successfully. Both measurements are retained. No product deduction for the selector error.
- The first short Gear detail screenshot caught the opening transition and looked blurred. The settled screenshot is retained separately and is clear. No product deduction.
- Gear's first post-input 2× observation detected one added and one disconnected element. Stillwork's post-edit/save observations likewise detected DOM changes. These incomplete probes remain intact. Settled before-save and final observations were repeated successfully; incomplete snapshots were not treated as valid final 2× evidence.
- All commands, returned results, first impressions and corrections are retained in `driver-calls.jsonl`, `driver-results.jsonl` and `observations.jsonl`.

## Seal boundary

Phase 1 is complete and sealed. Phase 2 has not begun. The next step is receipt of the exact skill revision from the parent reviewer. These phase-1 scores and deductions will remain attached to the frozen applications reviewed here.
