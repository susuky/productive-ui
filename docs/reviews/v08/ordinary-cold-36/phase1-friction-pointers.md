# Phase-1 native UI friction pointers

Phase 1 was sealed before the design skill was read. The original scores remain Coffee 94, Pottery 91 and Workspace 89. These pointers describe operated UI behavior and preserved evidence; they are intended for the builders' separate implementation work.

## 1. Workspace: new document inherits Preview

**Observed sequence:** Open the first authored document, use Preview, then activate New to create another document. The new title field is editable, but the body editor is absent because Preview remains active. The first ordinary attempt to enter the new body failed. Activating Write exposed the editor, after which the complete second document could be entered and saved.

**Task cost:** A person creating a new document has to discover and change a reading mode before beginning the body. This is a core creation-flow interruption.

**Expected useful result:** A new document opens at a writable body. Existing documents can retain their chosen reading/writing mode when that helps continuity.

**Evidence:**

- `evidence/v08/ordinary-cold-36/workspace-09-new-document-in-preview.png`
- `evidence/v08/ordinary-cold-36/actions.jsonl` (original w9 failure and recovery)
- `evidence/v08/ordinary-cold-36/workspace-authored-original.json`
- `evidence/v08/ordinary-cold-36/workspace-native-before.json`, `workspace-native-after.json`, `workspace-roundtrip-comparison.json`

Both complete authored documents were retained. The first was “冬雨工作日 / Quiet workshop notes — 06 Dec”; the second was “照片交付清單 / Photo handoff”.

## 2. Workspace: document return can start at an unhelpful reading offset

**Observed sequence:** Return to an authored document or change into Preview after working elsewhere. In the operated views, the title or beginning of the document was partly above the viewport. Scrolling back to the title restored orientation.

**Task cost:** The person has to establish which document and section they are reading before continuing. This was especially apparent in the phone reading flow.

**Expected useful result:** Preserve a useful reading anchor for the same document; enter a new or materially different document at its meaningful beginning.

**Evidence:**

- `evidence/v08/ordinary-cold-36/workspace-05-doc-preview.png`
- `evidence/v08/ordinary-cold-36/workspace-13-phone-document-preview.png`
- `evidence/v08/ordinary-cold-36/reviewer-observations.md`
- `evidence/v08/ordinary-cold-36/actions.jsonl`

## 3. Pottery: expanded notes repeatedly close during roster work

**Observed sequence:** Open the original class “冬雨茶器・手捏茶碗 / Quiet Tea Bowls” and expand its full class plan. Roster mutations such as cancellation, waitlist promotion and attendance updates close that expanded class-note view. Expanded learner notes also close after leaving and reopening the class.

**Task cost:** Repeated roster work requires reopening the full note that was already being used. The completed notes remain saved.

**Expected useful result:** Keep the relevant expanded note open while its same class or learner remains the working object.

**Evidence:**

- `evidence/v08/ordinary-cold-36/pottery-03-own-class-roster.png`
- `evidence/v08/ordinary-cold-36/pottery-05-phone-expanded-note.png`
- `evidence/v08/ordinary-cold-36/pottery-06-short-200-roster.png`
- `evidence/v08/ordinary-cold-36/reviewer-observations.md`
- `evidence/v08/ordinary-cold-36/actions.jsonl`
- `evidence/v08/ordinary-cold-36/pottery-roundtrip-comparison.json`

The class's native ID is `cmxb6zham0`. Original learner IDs are `pmxb70co00`, `pmxb70cvv1` and `pmxb70nly2`. Final original notes, membership, attendance, cancellation and waitlist transitions compare intact through fresh import.

## Preserved phase-1 judgment

Coffee's supplied daily workflow passed the world-class threshold. Pottery and Workspace passed ordinary adoption, with the recurring orientation costs above keeping them below that threshold. The source applications were not inspected or modified for this cold phase.
