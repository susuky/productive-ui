# Cue295 — make the next cue visible

The same complete input now opens with unfinished work first. The full show title, opening/performance times, team instructions, completed tasks, history and pending drafts remain available. Show editing shares the existing phone navigation row; context and task filters use the existing working header.

## Native comparison

All pairs use the original complete input from the independent Cue work, the same selected show and All filter. Screenshots are direct installed-Chrome captures. Text-only enlargement doubles each element's computed font size while retaining the CSS viewport and DPR1.

| Viewport | First unfinished task before | After |
|---|---:|---:|
| 1440 × 844 | y905.45 | y316.80 |
| 390 × 844 | y1297.22 | y304.75 |
| 320 × 844 | y1422.06 | y333.34 |
| 390 × 844, text200 | y2911.44 | y499.16 |
| 320 × 844, text200 | y3394.03 | y556.34 |

[Seven native pairs](index.html) include empty workspaces and the complete populated record. These positions describe where a task appears; no task-completion speed is inferred.

## Operated behavior

The native flow starts empty, authors a complete venue show, closes a pending draft, reloads and resumes every field, then does the same for a new task. Both records save through the visible UI and export through a native completed browser download.

The full original input is then imported unchanged. Pending and critical filters preserve the full task list. Completing a task moves keyboard focus to remaining work. A later edit to a different task survives Undo of the completion. All original drafts and history entries remain. The complete show context opens in place. Back returns focus to the originating show, with the next-show action in the existing list header. A separate320 ×568 text200 view retains visible editing and no horizontal overflow.

Two native files in the qualified flow match every current business and view field. Final full-work output retains every original task field except the explicitly authored note correction, with the complete original history as a prefix and all original drafts unchanged. The paired visual runs also exported both before and after with every original field equal.

## Source and retained attempts

- [Source patch](source.patch)
- [Frozen source scope](SOURCE-FREEZE.json)
- [Final matched receipts](../../../../evidence/v08/cue-refinement-295/visual-native-3/report.json)
- [Native behavior receipts](../../../../evidence/v08/cue-refinement-295/flow-native-2/report.json)
- [Native metrics](../../../../evidence/v08/cue-refinement-295/matched-metrics.json)
- [Neutral review entry](REVIEWER-START.md)

The first capture helper wrote HTTP headers before reading a file; its missing-file path then failed with already-sent headers. The helper was corrected, and its first output and cleanup record remain. A later visual inspection found the empty main surface overridden by an existing CSS selector; the candidate fixes that selector. The first flow probe used Playwright `check()` on a pending checkbox whose row correctly disappears immediately after completion. The qualified probe performs the native click and reads the saved record and remaining list. Original failed attempts remain in their own directories.

The final candidate changes app.js, style.css and sw.js. The original before-source and every original input remain intact. Candidate A in the neutral entry is this frozen candidate; B is the complete preceding implementation. Independent reviewers receive only that neutral entry and the ordinary request before sealing their judgments.
