# CUE 402 — review-driven source patch

**Prepared for application and live comparison. The sealed CUE 398 result remains 85/100.**

[Source patch](source.patch) adds a real cancelled cue state and two complete working compositions to the frozen CUE 394 source. Both compositions use the same full workspace, history, drafts, selection and actions. The default is **Runline**: the next cue is the emphasized row in the running order. The development alternative, **Call desk**, places it beside the remaining sequence. Neither composition repeats the current cue.

## Brief and decision

**Person and goal:** a stage manager or incoming operator changes a rehearsal cue sheet and continues calling the show.  
**Working object:** the full ordered show, including instructions, responsibility, unfinished changes and recorded decisions.  
**Next decision:** execute, correct, move or cancel the specific cue.  
**Completed result:** the correct cue state survives saving, recovery, offline return and native handoff.  
**Devices:** desktop, 390px phone, 320px short phone and enlarged text.  
**Work that survives:** every original show, task, ID, paragraph, media filename, history entry, pending draft and explicit order.

The selected direction keeps the successful pine, paper and lime identity and turns it into one ruled running order. The observed cost was reconstructing the next action across a large card and its repeated row. Runline attaches the strong surface, time, full title and completion action to the actual row. The ordinary note and correction remain attached to that object.

[Composition decisions and actual content](COMPOSITIONS.md) describe both implemented routes. This selection is a design judgment from the sealed observations and source preparation. Root will render the two routes with matching content before accepting the visual result.

## Exact base and application

Base directory:

/home/nvidia/ping/productive-ui/docs/reviews/v08/skill-cold-394/candidate/

The patch uses paths relative to that directory and changes exactly:

| File | Change |
| --- | --- |
| app.js | Cancellation/restoration through existing task history and Undo; one representation per current cue; both compositions; counts/filter/search behavior; friendly handoff field names; removal of duplicate asynchronous dialog-close focus handlers. |
| style.css | Ruled Runline and separate Call desk layouts; short-phone space; single-pane work below 900px; CJK title spacing; bounded reading width; cancellation and editor control states. |
| index.html | Cancellation/restoration in the existing editor footer, clearer discard wording, release 402 asset URLs. |
| sw.js | Release 402 cache and precache URLs through the existing offline mechanism. |

The Manrope file and its license remain at their existing relative paths. There are no new assets, packages or storage services.

Apply from an **owned writable candidate directory containing the CUE 394 files**:

~~~sh
patch -p1 < /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-402/source.patch
~~~

The frozen base was not edited. This handoff does not create a second complete source/assets archive. Root chooses the writable candidate location and reuses the existing unchanged font files.

Development routes after application:

- Default URL or ?composition=runline: Runline.
- ?composition=desk: Call desk.
- The old development parameter ?composition=folio selects Call desk; ?composition=ledger selects Runline.

There is no composition switch added to the product UI.

## Cue cancellation contract

“取消提示” appears beside the existing move actions in the opened cue and in the saved-task editor's existing footer. It changes only the task's optional Boolean cancelled state and records the change through the existing task-operation mechanism.

Cancelled cues are excluded from the next cue, pending count, preparation count and completion denominator. “全部” keeps their complete record visible with “已取消”; the existing filter gains “已取消” for retrieval. The cancelled record has “恢復提示” instead of completion or movement controls. Restoration preserves its earlier done value.

When cancellation starts inside the editor, the complete current draft is saved first. The task, original notes, draft and original ID remain. Undo, Redo and version restoration use the same before/after task fields as an ordinary correction. Reordering crosses only active cues while keeping cancelled IDs in the full stored order.

The native format and local-storage key stay cuedesk-1 and cue-desk-work. JSON export still includes the whole state. Human handoff shows “[已取消]” and uses the same Chinese field names as the UI for pending draft sections.

## Complete data entry

Use these actual application exports, without shortening them:

| Branch | Native input to 402 | Original size | Complete work |
| --- | --- | ---: | --- |
| Primary | [30-primary-final-complete-output.json](../../../../evidence/v08/cue-cold-398/30-primary-final-complete-output.json) | 93,717 bytes | 8 shows, 27 tasks, 2 drafts, 87 history entries |
| Alternate | [52-alternate-final-complete-output.json](../../../../evidence/v08/cue-cold-398/52-alternate-final-complete-output.json) | 60,032 bytes | 8 shows, 29 tasks, 2 drafts, 61 history entries |

The fixed Skill 399 package was read at:

.artifacts/skill-refinement-399/candidate/skills/productive-ui/

The original neutral candidate entry and four earlier complete input/continuation files remain available through [REVIEWER-START](../skill-cold-394/REVIEWER-START.md). Exact provenance, original observations and original failure paths are retained in [402 evidence](../../../../evidence/v08/actual-refinement-402/01-input-provenance.json).

## Completed and remaining work

Completed here: all fixed-package file reads, complete source reads, both complete native-workspace reads including their final pages, source preparation, and JavaScript syntax parsing in the orchestration engine. The app and service worker were parsed without invocation.

Root owns application, rendering, actual browser workflows, native before/after exports, offline update checks and the next independent review. [REPLAY](REPLAY.md) gives the concrete sequence. No 402 browser result or new score is claimed.

Task: a17c3b4530cb45f9a5d1b8ea1e8048d1.  
Mode: WebCodex file APIs only.  
402 managed process: none.  
The 398 controller remains completed, exit 0, drained cursor 516256, has_more=false.
