# Kanso 508 — distinguish the note within the collection

## Selected result

Direction A gives the existing parts of long titles different visual roles. On desktop, the existing prefix occupies a quiet sans-serif column and the distinguishing continuation begins on a shared serif edge. On phones, the prefix sits directly above the continuation within the same existing note row. This makes the original and working versions visibly different in the primary title column. Titles without a delimiter stay whole.

The selected source changes two existing owners: `KnowledgeDesk.tsx` and `visual-direction-444.css`. All 573 reconstructed source files match the frozen author source; 571 files are unchanged from 504. The normal TypeScript/Vite build completed with exit 0. See [source map](SOURCE-MAP.json), [public reconstruction](../../../../evidence/v08/kanso-collection-508/SOURCE-REPLAY.json) and [final build](../../../../evidence/v08/kanso-collection-508/06-final-region-and-build.json).

## The visual refinement

The collection keeps its continuous original order, warm ivory ground, dark green document identity, existing document icons, menus, excerpts and metadata. The hierarchy uses only characters already present in each title: 32 of 38 titles contain an existing delimiter; six remain unsplit. Concatenating the displayed title spans produces the exact original string. No category, heading, explanatory label or note content was added.

At 1440 px, the prefix is 14 px regular sans-serif and the subject remains 20 px semibold serif. The prefix column is 11 rem wide, followed by a 1.5 rem gap. The excerpt aligns with the subject. At 390 and 320 px, the prefix is 13 px and the subject 18 px; both stay within the original note row. The actual CJK paint used Noto Sans CJK TC Regular and Noto Serif CJK TC Bold from the installed environment. No font asset was added.

The inherited reading surface remains unchanged: the desktop compact list measures 352 px and its prose area 672 px. The original workshop note still contains its full 1,594-character body. The frozen 504 phone search rules remain 16/14 px with three visual excerpt lines.

## Two rendered directions and the choice

Both directions used independent empty native destinations and the same complete original 38-note input.

| Composition | Desktop 1440×900 | Phone 390×844 | Narrow 320×568 |
| --- | ---: | ---: | ---: |
| 504 baseline: complete first-screen rows | 9 | 6 | 3 |
| A: shared prefix/subject columns, stacked on phones | 8 | 6 | 3 |
| B: two-column folio, single column on phones | 6 | 4 | 2 |

A was selected after viewing the actual populated desktop and phone images. Its common subject edge makes neighboring original/working titles distinguishable in one column, and the phone retains six complete rows. B offered a larger individual note area, but its two-line excerpts and larger vertical spacing reduced the complete first-screen rows. The [direction receipt](../../../../evidence/v08/kanso-collection-508/03-two-directions-summary.json) preserves both builds, images and operated open/read/return observations.

- A: [1440](../../../../evidence/v08/kanso-collection-508/directions/a-overview-1440.png), [390](../../../../evidence/v08/kanso-collection-508/directions/a-overview-390.png), [320](../../../../evidence/v08/kanso-collection-508/directions/a-overview-320.png).
- B: [1440](../../../../evidence/v08/kanso-collection-508/directions/b-overview-1440.png), [390](../../../../evidence/v08/kanso-collection-508/directions/b-overview-390.png), [320](../../../../evidence/v08/kanso-collection-508/directions/b-overview-320.png).

The measured tradeoff is one fewer complete desktop row. Native wheel traversal reached all 38 notes in 5→5 steps at 1440, 7→8 at 390 and 13→14 at 320, using a wheel distance of 65% of the visible collection pane. These are recorded geometry and interaction counts; no reading-speed estimate was made.

## Native operation and preservation

At all three widths, ordinary wheel input reached all 38 notes in their exact original order. Full title strings remained equal, horizontal overflow was zero, and the last note opened with the same complete 1,582-character body. Browser Back restored the collection's scroll position and the selected note's focus. Filtering with the existing collection search retained five results, the query and the original 1,594-character note through open/read/return. See [native actions](../../../../evidence/v08/kanso-collection-508/05-native-collection-actions.json).

The final complete-input check used a new empty recipient, the native settings import, a normal page reload, and native export saved through the operating-system picker. It preserved all 38 note records and fields, all 148 version records and payloads, all 26 media payloads and the original capture draft. The only attachment metadata changes were the 25 installation paths; source origins and export time also reflect native transport. See [recipient import/reload](../../../../evidence/v08/kanso-collection-508/14-empty-recipient-import.json) and [complete native comparison](../../../../evidence/v08/kanso-collection-508/16-complete-native-preservation.json).

The earlier resumer export omitted the browser-local draft after the original ephemeral browser context closed. Its exact first result is retained separately. The server notes and versions were already unchanged. The final recipient check did not reimport into the existing author destination or write draft records directly.

## Changed-surface accessibility

The normal 1440 and 320 observations produced zero rendered findings and zero axe violations. The first audit also retained one manual incomplete item for the pre-existing named div. Giving that existing container `role="region"` used its existing accessible name and resolved the item; the final samples contain zero violations and zero incomplete items.

At 320 px, both root-and-descendants and fixed-root 200% text modes doubled the prefix from 13 to 26 px and the subject from 18 to 36 px. All 38 full title strings remained present, horizontal overflow remained zero, and Home/End, ArrowDown, Enter, return and focus restoration passed. The first-screen complete-row count was one in both enlarged modes. See [initial and enlarged observations](../../../../evidence/v08/kanso-collection-508/04-targeted-accessibility-summary.json) and [final semantic correction](../../../../evidence/v08/kanso-collection-508/06-final-region-and-build.json).

## Session and review association

The author read the current [Skill and six named references](BRIEF.md), operated the populated 504 reading reference, rendered both compositions with real native content, personally viewed the frames, selected A, and verified the changed collection surface. [FIRST-FAILURES.md](FIRST-FAILURES.md) preserves the initial audit observation, the late animation waiter, first controller exit 130 and the browser-context draft omission.

Independent review 505 assessed frozen Kanso 504: desktop first impression 8.3, phone first impression 8.2, willingness to try 8.5, daily usability 8.6, and world-class No. Those values remain associated with 504. This 508 author package assigns no product score. Its selected source and matching build were provided to reviewer 509 through a neutral launcher/input handoff.

Fresh current-source [writing and overview frames](../../../../evidence/v08/kanso-collection-508/PRIMARY-FRAMES-SUMMARY.json), [matched pairs](MATCHED-PAIRS.json), [benchmark](BENCHMARK.json), [reproduction instructions](REPRODUCE.md) and [exact public scope](PUBLIC-MANIFEST.json) accompany the package.
