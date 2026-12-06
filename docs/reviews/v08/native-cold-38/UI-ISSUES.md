# Three reproducible UI refinements

Original score: **92/100**, daily adoption **YES**, world-class **YES**. The [sealed verdict](SEALED-VERDICT.md) is unchanged.

All steps below were performed against the delivered frozen Simulator App in [run 47603869794](https://github.com/susuky/productive-ui/actions/runs/47603869794). No product files were modified.

## 1. Authored blank paragraph spacing compresses in the reading page

**Impact:** an exhibition thought that uses an empty paragraph to establish a pause reads more tightly after Save.

**Reproduce**

1. Open the 11/29 exhibition, add a work titled 門口的光 / Doorway fragment, and enter the complete interruption note from the original inputs. The note contains three consecutive newline characters between 稍後再寫。 and 回到捷運上補記.
2. Press Home, terminate, relaunch and resume the work. The recovered editor visibly retains the blank paragraph space and the insertion point.
3. Save, terminate and relaunch. The reading page brings those two paragraphs together with its ordinary line spacing.

The complete stored note retains the authored newline characters. The full native document before interruption equals the recovered draft document; the same draft/work ID and parent exhibition persist through Save and relaunch.

Evidence: [recovered editor](full-journey-screens/22-offline-draft-recovered.png), [saved reading page after offline relaunch](full-journey-screens/24-offline-saved-relaunch.png), [complete native continuity comparison](../../../../evidence/v08/native-cold-38/runs/47603869794/continuity-comparison.json).

**Refinement:** preserve empty paragraphs in the reading page so the saved thought keeps its authored rhythm.

## 2. Repeated field labels consume much of the largest-text form

**Impact:** metadata takes considerable vertical space before the thought area when the user chooses the largest accessibility text size.

**Reproduce**

1. Set actual iOS content size to accessibility-extra-extra-extra-large and relaunch.
2. Open an exhibition and tap Add Work.
3. Inspect the empty form. 作品名稱 appears as both the field label and identical placeholder; 藝術家 repeats in the same way. The 作品資料 heading adds another large line above them.
4. Fill title and artist, use 寫心得, enter the complete accessibility note, Save and relaunch. These operations complete successfully.

Evidence: [largest-text empty form](full-journey-screens/44-largest-editor-form.png), [largest-text composition with native keyboard](full-journey-screens/45-largest-editor-keyboard.png), [final relaunch](full-journey-screens/47-largest-final-relaunch.png), [actual system size events](../../../../evidence/v08/native-cold-38/runs/47603869794/host-events.jsonl).

**Refinement:** keep one clear label per field and use the recovered vertical space for the thought. The focus control and automatic metadata collapse already provide a useful writing flow.

## 3. Backdated new entry becomes the hero above a later visit

**Impact:** the homepage emphasizes entry order, while the prominent date suggests a chronological exhibition journal.

**Reproduce**

1. Create 潮汐之間 — Between the Tides｜岸線未完成 dated 2026-12-06.
2. Create 夜の紙片 / Night Fragments — 一封沒有寄出的信 and use the native date wheels to select 2026-11-29.
3. Return to the home page. The 11/29 exhibition occupies the large green hero above the 12/06 exhibition row.

Evidence: [home with both original exhibitions](full-journey-screens/30-home-two-exhibitions.png), [native date selection](full-journey-screens/15-date-picker-selected.png), [complete date and field comparisons](../../../../evidence/v08/native-cold-38/runs/47603869794/complete-field-comparison.json).

**Refinement:** order the journal by visit date so a backfilled visit settles into its calendar position. Search already retrieves the remembered thought independently of this ordering.

## Original evidence

The original screenshots and hierarchies remain in the run attachments. Each readable copy has its original filename, timestamp and device metadata in [the screenshot mapping](full-journey-screens/mapping.json). The full native actions are in [complete-actions.txt](full-journey-screens/complete-actions.txt). All three findings are included in the original sealed score; no post-seal score change was made.
