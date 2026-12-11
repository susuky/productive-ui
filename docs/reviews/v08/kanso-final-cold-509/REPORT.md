# Kanso508 — independent cold product review 509

## Verdict

**World-class finished-product standard: No.** I would try this product and use it for ordinary note work. The core journey is dependable and the reading experience is strong. At this frozen version, the intermediate-width overview still has a visible hierarchy defect, and the native search surface has an unfinished localization detail.

The acceptance question is: **Does this tested artifact meet the finished-product standard that an engineer with no design training can produce world-class UI/UX?** My answer for **Kanso508 is No**.

| Judgment | Score / 10 | Decision |
| --- | ---: | --- |
| First impression — desktop, 1440×900 | 8.0 | Favorable |
| First impression — phone viewport, 390×844 | 8.5 | Favorable |
| Willingness to try | 8.5 | Yes |
| Daily usability after the tested journeys | 8.5 | Yes |
| World-class finish | 8.0 | No |

The two first-impression scores were written immediately after the respective first populated overview images, before the working journeys. They were not revised after testing. Their original wording is retained in [RESULTS.json](RESULTS.json).

The desktop first impression was calm and coherent: clear serif note titles, useful list density, restrained separators, and immediately legible notebook navigation and creation. The wide prefix/title separation made a few rows feel fragmented. The phone first impression was stronger: six complete notes fit in a compact single column, with readable titles, visible search, and stable bottom navigation. Its writing entry was less explicit than the desktop new-note button.

## What was actually used

The reviewer imported the original workspace through the product's native settings file input into an empty, isolated destination. That produced all 38 original notes. The source and built assets were copied from the frozen Kanso508 package into this review's own workspace. The product was operated in headed Chromium with its own profile, state, cache, and display.

The review read the repository instructions and the launcher mechanics. It did not read product implementation, author reports, earlier review scores, or direction material. The verdict concerns the finished Kanso508 artifact.

| Journey | Observed result |
| --- | --- |
| Find related long titles in overview | Similar workshop and handoff notes could be distinguished from the prefix, large title, and excerpt. The reviewer selected a long original note from the list. |
| Read the original | The full compound title, attachment entry, paragraph spacing, and section sequence were readable. The reviewer read the opening and lower sections of the original. |
| Return on desktop | The visible previous-page control returned to overview. Its scroll position was exactly 594 before opening and 594 after returning. |
| Use the 1024×768 controls | The native content-type select accepted the document option and returned to all types. Search, notebook filtering, and the existing row actions remained visible. |
| Search the overview | A topic query produced four visible matches. A deliberately unmatched query showed the native empty state. Restoring the topic query restored the results, and a result opened the intended original note. |
| Edit a little | Pointer and keyboard actions appended one paragraph visibly labeled Reviewer 509 at the end of that original note. No note was reconstructed. |
| Reload | The added paragraph remained exactly once. The original editor text remained an exact prefix. |
| Use native workspace search | At 320×740, the search-and-command combobox accepted the topic query; Enter opened its active result. The stable note ID was the same edited original. |
| Return on the phone layout | The visible overview item in bottom navigation worked and retained the overview query. |
| Narrow sanity | The 320×740 reader, overview, and search panel remained usable without horizontal page overflow. |

The mobile checks used responsive browser viewports with normal pointer and keyboard input. The observed widths and states are recorded in RESULTS.json.

## Finish gaps

### K508-509-01 — isolated separator at 1024×768

**Severity: minor.** On the unfiltered overview, with the desktop sidebar expanded, the first English prefix wraps its trailing separator onto a line of its own. That row grows and its excerpt drops below the alignment used by the following rows.

This is visible at an ordinary intermediate desktop width. It adds avoidable scanning friction to an otherwise compact list. The titles remain readable, and the search and filter controls work. Keeping the separator attached to its prefix, or moving to the stacked prefix/title arrangement earlier, would resolve the visible hierarchy break.

Reproduction state:

- Candidate Kanso508 with the original 38-note workspace.
- Viewport 1024×768.
- Overview, sidebar expanded, list at the top.
- Empty query, all notebooks, all content types.

Evidence: [1024×768 overview](../../../../evidence/v08/kanso-final-cold-509/05-overview-1024.png).

### K508-509-02 — inconsistent search date localization

**Severity: minor.** Native workspace search shows English month names and AM/PM within the Traditional Chinese interface. The overview uses numeric or Chinese relative dates.

The search itself worked, including active-result keyboard selection. The visible language inconsistency reduces the finish of a frequently used surface.

Evidence: [320×740 native search results](../../../../evidence/v08/kanso-final-cold-509/11-native-search-results-320.png).

No product blocker was observed in the tested journeys. The scores distinguish a useful daily product from the higher finish level of the acceptance target.

## Original workspace and actual saved change

The native export before editing was compared with the original native archive. After normal page reload, a second native export was compared again. Complete exports, raw values, DOM records, and operation logs remain private; the public results contain counts and field-comparison outcomes.

| Item | Original | After native import | After edit and reload |
| --- | ---: | ---: | ---: |
| Notes | 38 | 38 | 38 |
| Capture drafts | 1 | 1 | 1 |
| Attachment records and bodies | 25 | 25 | 25 |
| Version records | 148 | 148 | 149 |
| Original version records preserved exactly | 148 | 148 | 148 |

**All 38 original note identities, their exported order, full titles, and positions remain unchanged.** Before the reviewer edit, every note field was equal to the original. After reload, 37 note records remain unchanged; one note differs only in content, updated time, and list-updated time.

That original note had 20 content blocks. The final export has 21. The original 20 blocks are an exact prefix of the final block array; the one additional block contains the clearly labeled reviewer paragraph, once. The existing 148 version records remain unchanged, and the native edit created one new version.

The draft is still present and equal in every field. The 25 attachments retain their stable IDs and original sequence. The only attachment metadata field that changes is its storage path. Each of the 25 actual attachment bodies is byte-for-byte equal after matching through the native manifest.

The first name-based archive comparison is deliberately retained in RESULTS.json: it found 25 original attachment paths absent under those literal names and 21 same-name Markdown differences. Mapping by stable attachment ID and the actual path fields resolved every baseline difference. All 25 bodies are equal; all 21 Markdown changes are exactly explained by the corresponding attachment path substitutions.

After the real edit and reload, 223 other original archive carriers are equal after those same manifest-based substitutions. Two carriers changed for the edited note: its native document binary and generated Markdown; both contain the reviewer addition. The content-block comparison establishes that the original blocks are intact. There is no unexplained content loss.

## Viewport observations

| Viewport | Observed state | Horizontal width result |
| --- | --- | --- |
| 1440×900 | Overview, long original reader, editing | Visually contained |
| 1024×768 | Overview, type filter, search and empty results | Document 1024; body 1024 |
| 390×844 | First overview, reloaded reader, saved addition | Reader document 390 |
| 320×740 | Reader, overview, workspace search | Reader document 320; overview document/body 320 |

The phone reader keeps the long title and attachment legible. The narrow overview still exposes its search and filter entry points and bottom navigation. The desktop return preserves the list's reading position, a useful detail for moving through related notes.

## Operator failures kept separate

These events are retained rather than recast as product failures:

| Event | What happened | Resolution |
| --- | --- | --- |
| Native save-dialog focus | Two initial typing attempts did not enter the isolated native save dialog; no export file existed after those attempts. | Explicitly focusing the observed dialog completed the baseline export. The final export used the working focus sequence. |
| Desktop return locator | The operator tried a mobile-only return control while on desktop; the action timed out. | Rendered geometry showed that control was hidden. The visible previous-page button worked and restored scroll position. |
| Return inspection | A bounding-box request for an absent accessible-role match timed out. | Actual rendered rectangles were read; the hidden control had zero size. |
| Content-type locator | A native select was initially addressed as a button; the action timed out. | The native combobox accepted the document option and then all types. |
| Full-URL comparison | Opening a search result initially compared unequal to the prior full URL. | Stable note IDs matched. Search had added a block parameter; the same original note was edited and reloaded. |
| Early settings image | One image caught the opening transition. | It is private and is not used as a product finding. |

The complete first scores, aggregate preservation checks, and operator events are in [RESULTS.json](RESULTS.json). Process exits, drained output, ports, display, and ownership checks are in [CLEANUP.json](CLEANUP.json).

## Selected public images

| Image | Purpose |
| --- | --- |
| [First desktop overview](../../../../evidence/v08/kanso-final-cold-509/01-first-desktop-1440.png) | Original desktop first impression |
| [First phone overview](../../../../evidence/v08/kanso-final-cold-509/02-first-phone-390.png) | Original phone first impression |
| [Intermediate overview](../../../../evidence/v08/kanso-final-cold-509/05-overview-1024.png) | Exact reproduction of the prefix wrapping defect |
| [Reloaded phone reader](../../../../evidence/v08/kanso-final-cold-509/08-phone-reader-reloaded-390.png) | Original title, attachment and reading layout |
| [Saved reviewer addition](../../../../evidence/v08/kanso-final-cold-509/09-reloaded-reviewer-edit-390.png) | Clearly distinguished addition after reload |
| [Narrow overview](../../../../evidence/v08/kanso-final-cold-509/10-narrow-overview-320.png) | 320×740 navigation and readable results |
| [Native search results](../../../../evidence/v08/kanso-final-cold-509/11-native-search-results-320.png) | Actual native search and the date-language inconsistency |

[PUBLIC-MANIFEST.json](PUBLIC-MANIFEST.json) lists the exact public files. No product code was modified, and this review did not commit, push, or change a public selection.
