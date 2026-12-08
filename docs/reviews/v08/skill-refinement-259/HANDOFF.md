# Skill refinement 259 — handoff

## Delivered result

A complete installable Skill candidate and a working ordinary registration-desk example are ready for integration and a fresh independent task. The example carries a consistent attendance-ticket composition from course selection into populated records and the open native editor. The package teaches that transfer with one concrete recipe and makes additional chapters decision lookups.

- **Complete Skill, 57 files:** [installed-skill/productive-ui](installed-skill/productive-ui/SKILL.md).
- **Complete ordinary example, 17 files:** [final-source](final-source/index.html).
- **Exact package patch:** [package.patch](package.patch), with its three-file overlay under `.artifacts/skill-refinement-259/overlay/skills/productive-ui`.
- **Exact example patch:** [example.patch](example.patch), against the preserved original course app.
- **Sources, preimages and capture provenance:** [source-map.json](source-map.json).
- **Untouched paired native images:** [README comparison](README.md).

The canonical integration target is three files under `skills/productive-ui`. The example is delivered in this review directory; its source patch never targets the sealed ordinary250 app.

## Source and ownership

All paths below are relative to `/home/nvidia/ping/productive-ui`.

| Material | Location |
|---|---|
| Frozen current Skill249 | `.artifacts/skill-refinement-259/baseline/skills/productive-ui` |
| Frozen original ordinary app | `.artifacts/skill-refinement-259/baseline/app` |
| Selected candidate source | `.artifacts/skill-refinement-259/candidate/app` |
| Complete candidate Skill source | `.artifacts/skill-refinement-259/candidate/skills/productive-ui` |
| Rejected ledger / initial ticket sources | `.artifacts/skill-refinement-259/directions/ledger`, `directions/ticket` |
| Exact changed-file preimages | `evidence/v08/skill-refinement-259/preimages` |
| Package / example overlays | `.artifacts/skill-refinement-259/overlay`, `example-overlay` |
| Native scripts, states, observations and captures | `evidence/v08/skill-refinement-259` |
| Durable task | `2411791383f3438292a9ff8638f84b70` |

The source map includes the original freeze locations. Package references, assets and tools remain in the complete installation. All work stayed in the three assigned259 directories. Root owns canonical changes and Git integration.

## The observed problem and the chosen form

The [sealed Phase2 review](../ordinary-cold-250/phase2-skill-verdict-sealed.md) identified a distinctive course selector followed by generic white bordered records, buttons and dialog. It also recorded eleven reference chapters being read and an industrial first catalog result for a community registration request. Its original findings and scores remain untouched.

Two full directions were rendered with the original complete state at **1440 × 960, 390 × 844 and 320 × 568**. Each includes a populated roster and an open editor:

| Direction | Actual visual mechanism | Decision |
|---|---|---|
| Registration ledger | Serif participant identity, ruled records, quiet aligned contacts, compact course navigation and a paper editor | Strong scanning and early access to the roster; less distinctive continuity with the date-based course selector |
| Attendance ticket | Date stub on each course, quantity stub on each participant, strong names, warm paper, selected green surface and live name/count fields using the same hierarchy | Chosen for a recognizable relationship through entry, record and editing |

The final direction combines the ticket's content treatment with compact desktop course navigation. On phones the selected course card supplies orientation, so the description and primary action use the existing detail header. Count, name and Edit occupy the first record group; complete contacts and notes follow. No extra secondary action row was added.

The native editor keeps its original fields and save owner. On desktop it opens at the side with the selected roster visible. On phones it fills the viewport; name and party size share a line when they fit and reflow when text grows. Existing Save, draft, error and close behavior remain attached to the active form. The cancel dialog uses the same material and selected surface.

### Measured geometry with the same original record

| Viewport | Original roster top | Selected roster top | Original Edit top | Selected Edit top / target |
|---|---:|---:|---:|---|
| 1440 × 960 | 499.78 px | 255.13 px | 520.78 px | 281.52 px; 56.78 × 44 px |
| 390 × 844 | 421.56 px | 380.44 px | 438.56 px | 398.44 px; 44 × 44 px |
| 320 × 568 | 421.56 px | 380.44 px | 438.56 px | 398.44 px; 44 × 44 px |

The 390 px editor's name and participant-count inputs are paired, and the complete original two-paragraph note remains readable. The 320 px editor keeps Save at 136 × 47.59 px and Close at 44 × 44 px. The document has zero horizontal overflow at all three normal viewports. Exact observations are in native runs016 and017.

The builder personally inspected the original views, both alternatives, the selected roster/editor at all three widths, cancelled record, full-note editing, capacity error, write failure and enlarged-text views. All gallery images are untouched copies of native captures.

## Original data and state continuity

The paired visual origin was loaded once with the original completed ordinary250 state and then operated without changing its records. Runs001,002,003,006,008,016 and017 confirm the same state after opening and closing editors.

That state contains both original courses and both full people:

- **R001, 陳以晴:** pottery, one participant, corrected phone, full email, original note plus the complete second paragraph about natural clay.
- **R002, 林至安:** film walk, two participants, full phone/email/note, cancelled status and the full family-event cancellation reason.
- The original sequence, timestamps, cancellation/restore history and empty draft map are preserved in the paired state.

The delivered app starts empty on a new origin. A separate fresh origin was used to create these same records through native controls; those new native timestamps are retained in the replay evidence. No fixture was inserted into that creation journey.

[ordinary-inputs.json](ordinary-inputs.json) is the complete starting brief and original inputs. [original-native-state.json](original-native-state.json) is the preserved completed state for matched review. They remain outside the app's normal UI and persistence code.

## Native usability receipts

Evidence paths below are under `evidence/v08/skill-refinement-259`.

| Native run | Outcome |
|---|---|
| 010, fresh two records | Entered every original field through visible inputs; saved R001 and R002; reload retained both and their IDs |
| 011, correction and cancellation | Corrected the first phone at320 px, reopened it, cancelled the second with its full reason, restored two seats, re-cancelled, reopened full second-record fields |
| 012, capacity and failed write | Party size9 was blocked with the complete draft retained; injected failed storage write left saved records unchanged and the full extended note in the editor; retry saved and reopened the note |
| 013, enlarged text | Root-included and fixed-root modes at320 and390 px; submitted capacity error, corrected to1, saved and returned to the roster |
| 014, default and active audits | Six native states across1440/390/320; zero auditInterface findings and zero axe violations |
| 015, touch, keyboard and reopening | Actual touch events opened/closed the editor; Tab order followed name → count → phone → email → note → draft action → Save; Escape returned to R001; a fresh page reopened both complete records |
| 018, unfinished edit | Changed the existing party size, left through the draft action, reloaded and resumed; reverting to the original value cleared the draft while preserving every record; cancelled R002 retained its complete note and reason |

The four text-enlargement cases have zero font-size, numeric line-height and appearance mismatches at the captured capacity-error state. Each measured page, dialog, field region and footer has zero horizontal overflow. The320 px error state keeps the numeric input and both footer actions operable in the reduced field viewport. Original/requested/actual measurements and post-save observations are in `text-enlargement-native.json`.

Axe's manual cases were inspected: date numerals are painted in dark green on the actual light stub backgrounds; the close icon has the original descriptive accessible name and was operated by pointer, touch and keyboard. Full engine output remains in `native-audits.json`. The source watcher completed its initial live-preview audit with exit0; its report is `watch/editor.json`.

App JavaScript syntax, catalog Python parsing and the copied repository Skill structure/link check passed. The package checks are in `source-checks.json`.

## The three package changes

| File | Change and purpose |
|---|---|
| `SKILL.md` | Routes an ordinary record-based app through the core, a working-record recipe and one task-matched operated reference. Additional chapters become lookups for an unresolved decision. The two-composition comparison explicitly includes a working record and open edit. |
| `references/art-direction.md` | Replaces the generic operational example and overlapping working-object prose with the ledger/ticket transformation, a concrete entry → record → editor relationship table, native paired-field CSS and observed mobile reflow lessons. |
| `scripts/design-catalog.py` | Adds a weight of4 for matches in the existing `use_when` field. Coverage still leads ranking; existing title/keyword weights, filtering, output shape and version routing stay intact. |

### Shortest ordinary reading path

**Core → working-record recipe → one operated reference entry.**

With a supplied reference, this is the core plus **one reference file**, `art-direction.md`. Without a supplied anchor, choosing an entry from `reference-examples.md` makes it **two reference files**. The core already describes the implementation and native verification path. The two enlargement modes can use the focused measurement section when the operator needs its invocation details. Typography, color, design systems, frontend engineering and interaction are opened when a concrete decision requires them.

The reusable example demonstrates the recipe through actual records and editing. A fresh installation receives all57 existing package files, including the other references and tools.

### General catalog result

The catalog repair uses existing intended-use text and introduces no query-specific vocabulary or catalog schema.

The12-query comparison is saved in `catalog/comparison.json`. The first result for both “community workshop registration” and “public workshop signup” becomes `cobalt-civic`. The other ten leaders remain unchanged, including industrial workshop inventory, equipment repair, volunteer intake, school forms, reading, clinic intake, data dashboards, explicit Carbon workshop and React Native accessibility. Full before and candidate outputs are retained.

## Retained first failures

`first-failures.json` points to each original observation and source:

1. Initial ticket layout at320 px with200% root text: document width357 px and a32 px name field. The original source and capture remain in directionB/run005. Intrinsic field wrapping and mobile framing fixed the case.
2. Intermediate phone flex conversion kept the old DOM ordering: Edit fell to y565.58. Run006 and its exact CSS preimage remain. Explicit record-group ordering moved Edit to y398.44 in the final captures.
3. One packaging orchestration string was rejected by the local JavaScript parser before any remote command was sent. Its literal Markdown quoting was corrected before the unsent remote request ran.

These observations remain separate from the successful final native receipts.

## Cleanup and integration

The browser worker closed normally with exit0 after finishing its native work. Its owned ports25240–25244 were closed; output was drained through cursor73141. The source watcher was intentionally stopped after its successful audit, exited0 and was fully drained. Runtime and port observations are in `cleanup.json` and `cleanup-verification.json`.

The complete installation, example, source maps, preimages and patches are frozen under the assigned259 directories. Disk use at packaging was65.92%. Integration can copy the three-file package overlay or apply `package.patch` to the frozen Skill source. The complete ordinary example is already available in `final-source` for an isolated static preview. A new independent reviewer can receive the installed Skill and a different ordinary brief without this diagnosis.
