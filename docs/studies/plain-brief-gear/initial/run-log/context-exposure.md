# Shared-task context exposure

## Timing and stage

The exposure occurred during transport startup, before the Skill snapshot was created, before the design chapters were read, and before either composition or app implementation was written.

The call was `mcp__codex_apps__webcodex_ll1_task_get` with task ID `1214cc40ec59459d9398ea927fad13c1`. It followed the rejected first execution attempt `gear-initial-snapshot-01` (job `b98ed9a24431433481e8e0b75a9e43b2`, created at Unix 1796444231.2698014, 2026-12-05 04:17:11.269801 UTC). The shared response contains a latest job update at Unix 1796444245.2041695 (04:17:25.204169 UTC). The immediately following `pwd` command started at Unix 1796444254.629692 (04:17:34.629692 UTC). Thus the available timestamps bound the task_get response to **2026-12-05 04:17:25.204169–04:17:34.629692 UTC**. task_get itself did not expose a separate call timestamp in its returned payload.

The actual frozen snapshot was created at **2026-12-05T04:17:51.817298+00:00**.

## Material present in the returned output

The tool returned the shared task title:

> 100k stars potential independent competitive review — productive-ui

It also returned this shared task summary:

> Published 6ed8946: all three independent review-12 reports, exact scores/provenance, current public search observations and two transferable skill lessons. Main/site previous release 9747e96 verified 14 URLs; Google rank unobserved after traffic challenge; actual changed-URL IndexNow response200. Continuing recovered workers for Atlas16/Kanso14, ordinary refinement3, Squoosh9 and native-diagram refinement1; independent cold13 follows frozen implementations.

The response exposed the associated plan (published review results; continue Atlas/Kanso, ordinary, Squoosh and native-diagram work; later independent reviews), numerous changed-file paths under docs/reviews and other product studies, recent process metadata, and recent output snippets. No review criterion score values were shown in the visible snippet; an unrelated test result reported 24/24 passed.

The app snippets included the following portions from a recent process reading the continuation app under `docs/studies/current-input/continuation/refinement-5/app`:

~~~js
t saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved?.sessions?.length===6){sessions=saved.sessions;history=saved.history||[];loadedSaved=true}}catch(e){storageError=true}
const viewParams=new URLSearchParams(location.search);
const openNotes=new Set((viewParams.get('notes')||'').split(',').filter(id=>sessions.some(s=>s.id===id)));
function rememberView(){
  const params=new
~~~

~~~js
draft is kept.':sessions.filter(s=>!s.volunteers.length).length+' unstaffed · '+count+' '+(count===1?'overlap':'overlaps')+(draftIds().size?'':' · All changes saved');
if(!storageError&&lastChange)$('#summary').textContent=lastChange.message+' · Undo available';
$('#undo').disabled=!history.length;
~~~

Another portion showed markup using `saved-mark`, `aria-label="Saved"`, and a checkmark inside a session title. The recent-process tail also included an inventory of untracked study/review files.

The exposed test output included these named checks, each shown as passed:

- B R5 original export order retained
- B R5 routine export status clears
- B R5 one result uses one bounded surface
- B R5 390x640 normal fits
- B R5 390x640 doubled text fits
- B R5 320x568 normal fits
- B R5 320x568 doubled text fits
- B R5 390x400 normal fits
- B R5 390x400 doubled text fits
- B R5 no page errors

Finally, the task_get tail exposed recent Skill-change snippets about numeric value/unit groups using intrinsic or text-relative columns at 200% text, and an adjustment to workspace clipping for inline/display:contents ancestors.

## Subsequent use and run classification

No file named by that shared response was opened afterward. Subsequent source reads were restricted to the root AGENTS.md, package/runtime information, the frozen productive-ui Skill, and this run's own files. The app's source was written for the equipment-lending brief; no code block from the exposed app was copied into it.

The subsequent design used two newly rendered original compositions and official Things product screenshots. Implementation decisions included local storage, URL state, drafts, undo, text enlargement and workspace measurement; related mechanisms had appeared in the shared snippets as well as in the frozen Skill. This first delivery is therefore recorded as **a plain-brief build with incidental shared-task context exposure**, not as a clean isolated cold run. The exposure predates the design and implementation choices.
