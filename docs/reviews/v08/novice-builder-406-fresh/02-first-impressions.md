# First impressions — sealed before application source

## Work actually performed

Opened the complete iteration-400 product in a new browser profile and empty server data directory at port 27600. Imported the full continuation through Settings → Import. Read the long riverbank workshop plan on desktop and 390px phone. Searched for `保養`, selected the workshop plan, inspected the landing passage. Opened the unfinished quick-capture draft and read its full text and original attachment name. Closed without changing the draft. Added a useful follow-up paragraph at the end of the workshop plan using the rich editor and observed `已同步`. Searched for the tool-library note, opened it, then used Back to return to the plan. Repeated the last navigation sequence after explicitly moving to the final paragraph.

## Qualities worth keeping

Deep green navigation and warm white document surface have a clear identity. The large document title, calm body text, and controlled reading width are convincing with complete Traditional Chinese content. Desktop toolbar stays compact. The phone uses a single document with useful navigation in the existing bottom dock. Full-text workspace search exposes relevant snippets, attachments, notebook context, and keyboard navigation. Auto-save acknowledged the newly authored paragraph. The imported unfinished draft retains its long text and named file.

## Observed cost

After workspace search lands on `保養`, the plan opens at scrollTop 564. I moved to the final paragraph and typed a new follow-up, then read another note and returned. The app returned to 564. A repeat with a measured starting position reproduced before `{top:986,height:952,scrollHeight:1971}` and after `{top:564,height:952,scrollHeight:1971}`. The complete text remained present, while my current passage left the viewport. Evidence: `baseline-continuity-repeat.json` and the matched screenshots. This is the first consequential issue I will address.

Search returns one snippet per note and the current note's menu has outline, relations, export, appearance, and organization, but no find-within-note action. When a term appears in several places, the search handoff does not retain an occurrence count or next-match control. I will revisit this adjacent cost after fixing continuity.

## Chosen direction

For daily cross-reference work, preserve each note's current reading and editing location when returning, so the writer resumes the same passage while the existing reading width, typography, and compact toolbar remain.

Immediate actions: repair the observed return behavior; operate the same search → edit → reference → return journey; compare the complete record, current passage, and keyboard continuation against the baseline. If that succeeds, finish a focused find-within-note improvement in the existing toolbar/menu footprint and replay the same work on the phone.

I have not read application source, other reviewers' reports, scores, or author diagnoses. The input source paths, byte sizes and actual native collections are fixed in `evidence/v08/novice-builder-406-fresh/input-native-inventory.json`. The latest complete input has 36 notes, 139 versions, 25 attachments, 69 aliases, 7 links, and one draft; preservation will compare full values and media, not just these totals.
