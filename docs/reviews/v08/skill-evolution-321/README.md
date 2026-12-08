# Productive UI 321 — observed input, width and installed-source behavior

The complete before and after packages retain all 59 installable files. Only two existing engineering references change; the main Skill and executable helpers are unchanged. [Exact patch](skill-changes.patch), [file sizes](changed-files.json), [before](before/SKILL.md) and [after](after/SKILL.md).

| Observed behavior | Instruction carried into the package | Direct evidence |
| --- | --- | --- |
| A 320 px window had 305 px of usable document width; a fitting button still painted text outside it | Compare scroll width with client width, record inner width separately, inspect painted labels | [Settled reflow measurements](../../../../evidence/v08/interface-refinement-319/reflow-settled-319.json) |
| A native capture caught the existing entrance animation before the dialog finished painting | Preserve the first frame and qualify the finished state after the existing finite animation | [Original capture observations](../../../../evidence/v08/interface-refinement-319/reflow-final-319.json), [settled observations](../../../../evidence/v08/interface-refinement-319/reflow-settled-319.json) |
| Whole-text insertion introduced extra paragraph breaks while other editor paths behaved differently | Compare complete prose through each changed native entry path, Undo/Redo and saved native export | [Original input failure](../../../../evidence/v08/interface-refinement-319/stillwork-plain-input-first-failure.json), [actual corrected input paths](../../../../evidence/v08/interface-refinement-319/stillwork-native-plain-input-corrected.json) |
| The new worker populated its new cache with old script and style responses | Compare actual loaded response bodies with intended files; repeat the whole-browser offline continuation | [First upgrade](../../../../evidence/v08/interface-refinement-319/cache-first-upgrade.json), [corrected upgrade](../../../../evidence/v08/interface-refinement-319/cache-repaired-upgrade.json), [final cold launch](../../../../evidence/v08/interface-refinement-319/whole-cold-final.json) |

These are observed product corrections and portable instructions. The original independent review scores remain sealed. A new Skill-use review starts with the complete after package and an ordinary new product request, then records its own first impression, actual work and verdict.
