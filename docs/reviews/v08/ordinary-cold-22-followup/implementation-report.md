# A12 · P7 · G6: operated implementation followup

**Delivered:** three isolated candidates, original records preserved, native download/import roundtrips completed, and matched desktop/phone evidence.

[Open the comparison gallery](comparison-gallery.html) · [Design decisions](design-decisions.md) · [Exact source patch](source.patch) · [Preservation ledger](preservation-ledger.json) · [Manifest](MANIFEST.txt)

| Product | New working version | Frozen baseline |
|---|---|---|
| A · 回甘 coffee notes | [A12](../../../studies/current-input/new-product/refinement-12/app/) | A11 |
| P · 土間 pottery register | [P7](../../../studies/plain-brief-pottery/refinement-7/app/) | P6 |
| G · 借光 equipment lending | [G6](../../../studies/plain-brief-gear/refinement-6/app/) | G5 |

The [original independent verdict](../ordinary-cold-22/first-verdict.md), its score ledger and raw evidence remain frozen. This followup assigns no new scores. H24 belongs to the parallel root task.

## G: first use starts a real lending record

Two structurally different working directions were rendered: an empty lending ledger and direct borrower entry. Direct entry was selected because the first view already performs the first part of the task. It opens with 記下第一筆借出, a real 借給誰 field and 選擇器材. The input uses the existing draft system; after equipment is added, the action becomes 繼續填寫.

At 1440×900, the former illustrated empty panel was **377.5 px high**. The working entry surface is **158.0 px**. The new view has a useful input instead of repeated explanatory copy. The existing data menu still offers example data. No synthetic records or KPI cards were introduced.

The populated ledger uses deep green column headings, plain paper rows and existing equipment-type symbols. Header and borrower-row x positions now match exactly at 1440×900 and 1024×768. On phones, the final rows retain the original content width: the same long partial loan occupies 508 px before and 507 px after at 390×420, with normal type.

The return dialog keeps 記錄歸還 in its fixed header and moves the borrower into the scrollable content. A native disclosure reveals the full original name. At **390×420 and true 2× text**, the heading content changes from **168 to 56 px**; the scrollable region increases from **126.2 to 247.2 px**. The confirmation remains visible. Full borrower, equipment and handoff-note endings were reached through actual expansion and scrolling.

Actual operations include creating a new two-item loan from empty storage, preserving the inline borrower after reload, reopening the complete draft, saving and reloading offline, returning just the camera, and Undo. The imported original loan also completed its remaining-lens return and Undo; its camera remains returned and lens remains out in the final download.

## P: clearer management and a closer waitlist

Existing course and enrolment menu buttons now visibly say **管理**. They remain beside their corresponding object and use the same actions. Promotion and cancellation each completed, then Undo restored the original waiting person.

When a course has a waitlist and zero regular enrolments, the redundant 尚無報名 block is removed. With the original long course and Morgan Chen record at 390×844, the waiting row moves from **y=492.91 to y=378.22**: **114.69 px earlier**. Its own height remains **110 px**, including the new readable management label.

The full course name opens in a native reading dialog. It retains the original title font size and full text. At 390×420 with 2× text, the reading body has 295.2 px of visible height; the complete ending 冬季週末小班 is visible after scrolling. Closing returns focus to the title button without rebuilding the roster. The full title and close action also complete at 320×568 with 2× text.

The course’s three-paragraph note and a temporary fourth draft paragraph survived close/reload/reopen. Restoring the original note and saving offline preserved the course ID, the waiting person, the cancelled person and every original course.

## A: one explicit way to pause

The frozen deduction identified the small editor’s three footer actions. Its prior close icon and 先放著 footer button both kept the draft. The header now explicitly says **先放著**; the footer contains **捨棄** and **儲存**.

The change reduces duplicate choices. At 390×420 and 2× text, final header height is **69.0 px** versus **69.0 px** before; footer height remains **78.0 px**. It does not claim a vertical-space reduction. The existing coffee identity and recipe composition are retained because the frozen review found them clear and useful.

A four-paragraph draft was entered with real keyboard input, paused, reloaded and reopened exactly. Its original three-paragraph note was restored and saved offline. Offline reload, archive/Undo and native download completed. The visible pause action also completed at 320×568 with true 2× text.

## Original data and fresh-context roundtrips

[Complete authored inputs](authored-inputs.json) preserve the long bilingual names, original paragraphs and numerical values. The actual files below were downloaded through the products, selected through their visible import controls, and downloaded again from new contexts. Each fresh context began with **zero cookies and zero stored origins**.

| Product | Original records retained | Candidate download | Fresh-context re-export |
|---|---|---|---|
| A | 7 notes, original ID and full content | [A12 actual](downloads/A12-after-actual.json) | [A fresh actual](downloads/A-fresh-reexport-actual.json) |
| P | 7 courses, 24 enrolments, waiting/cancelled states | [P7 actual](downloads/P7-after-actual.json) | [P fresh actual](downloads/P-fresh-reexport-actual.json) |
| G | 2 equipment items, 1 loan, individual return dates | [G6 actual](downloads/G6-after-actual.json) | [G fresh actual](downloads/G-fresh-reexport-actual.json) |

All original note arrays, course arrays and G data objects equal their candidate exports. Fresh exports preserve those same business records. The [preservation ledger](preservation-ledger.json) lists the original IDs and exact target statuses. The separate [G first-entry download](downloads/G6-first-entry-actual.json) records the independently operated new-loan journey.

## Geometry, text scaling and retained observations

Matched normal views use **1440×900, 1024×768, 390×844, 320×568 and 390×420**. The affected long-content and short-height states also use true 2× scaling. Every run first measures each current HTMLElement, including HTML root. It then doubles each measured font size and each numeric line height exactly. Native normal line heights remain nonnumeric. Replaced dialog and feedback nodes are measured again.

This dossier contains **173 screenshots**, **54 measured scaling runs** and **9,813 HTMLElement observations**. Every run includes the root; numeric exact-failure count is **0**. Full samples, raw input/focus events, measured values and geometry are in the evidence directory. Reaching long content and pressing actions were observed separately from document overflow.

The productive-ui rendered audit was applied to default and active views. Its five P phone contrast flags referred to the offscreen course list while detail was active; the actual 課程 return sequence produced a visible-list audit with no findings. The original flag output and corrective observation remain. Runtime page errors recorded: **0**.

The retained correction record also includes the G two-item draft button-label timeout, the initial mobile card inset, the A pause-padding fit and G column alignment. The original attempts and final corrected views remain reviewable.

## Sources and completion

The input productive-ui skill, baseline source, final source, original downloads, scripts and raw events are retained under the owned evidence directory. [Provenance](provenance.json) lists the input versions and files read; [measured differences](measured-differences.json) provides the numerical comparisons. [Validation](validation.json) records the required repository check and changed JavaScript syntax checks. [Cleanup](cleanup.json) records closure of the owned browser and worker.

The artifact manifest excludes private context state and temporary servers. Shared services remain running. No staging, commit, push, aggregate README change or original benchmark modification was performed.
