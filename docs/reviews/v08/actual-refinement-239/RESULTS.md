# Actual Training Atlas and Kanso refinement — 239

The operated frontend refinements are installed in the two daily applications. Training Atlas makes the recorded-set disclosure a count. Kanso restores compact note rows and puts keyboard focus in the note opened from the command palette.

## Matched results

| Product and native task | Before: deployed 231 source | After: deployed 239 source |
| --- | --- | --- |
| Atlas recorded-set disclosure, with a visible three-set plan | `Hide 1 / 1 Set` | `Hide 1 Set` |
| Atlas disclosure, 390/320 px, complete native comparison | 11 of 12 checks; the denominator criterion fails | 12 of 12 checks pass |
| Kanso complete rows at 1440 × 1000, same 12-note native input | 5 | 9 |
| Kanso measured note-row height | 150 px | 87 px |
| Kanso destination after Ctrl+K, select result, Enter | Focus remains on a button | Focus enters the opened note title |
| Kanso ordinary edit, Save/reload, 390/320 px and rendered 200% text | 6 of 7 checks; destination focus fails | 7 of 7 checks pass |

The Atlas comparison restores all 91 original records and three original images through the native file control. Expanding and collapsing recorded sets preserves every decoded native field, original image byte and original filename. The planned prescription remains `3 × 60 kg · 5 reps · Rest 180s` throughout.

The Kanso comparison imports the complete 12-note native workspace. Both sides open the same note through the command palette, append the same ordinary Chinese sentence, save through the existing editor and reload. Both run the same 390 px, 320 px and rendered 200% text observations. The row change restores the existing two-line title and metadata truncation; the full title and notebook name remain in the existing controls and their title attributes.

## Implemented decisions

### Training Atlas

The recorded-set disclosure described the number of recorded rows using a fraction. In the same section, the plan prescribes three sets. A plain count makes the disclosure's purpose legible while retaining the existing plan, set values, completion controls and collapse behavior.

One file changes: `apps/web/src/components/SetLogger.tsx`. The visible count and its accessible name use the same meaning.

### Kanso

The localization override made every note title and notebook label wrap without a limit. The virtualized list then allocated each row the height of the longest row. At the matched desktop viewport, five complete notes occupied space that now holds nine.

Two files change: `src/localization-layout.css` and `src/App.tsx`. Removing that override lets the existing two-line title and metadata ellipsis work again. After a command-palette selection finishes opening the note, focus moves to that note's existing title control. Block-level jumps retain their own destination behavior.

## Reproduce and inspect

The complete before and after inputs, source snapshots, scripts, first attempts and successful replays are retained.

- [Exact three-file source change](../../../../evidence/v08/actual-refinement-239/source.patch)
- [Atlas before: native report](../../../../evidence/v08/actual-refinement-239/atlas-count/before-native-2/report.json)
- [Atlas after: native report](../../../../evidence/v08/actual-refinement-239/atlas-count/candidate-native-2/report.json)
- [Kanso before: operated report](../../../../evidence/v08/actual-refinement-239/kanso-navigation/before-2/result.json)
- [Kanso after: operated report](../../../../evidence/v08/actual-refinement-239/kanso-navigation/candidate-2/result.json)
- [Atlas replay](atlas-count-qualified.py)
- [Kanso replay](kanso-navigation-qualified.py)
- [Atlas actual-source patch](atlas-actual-source.patch)
- [Kanso actual-source patch](kanso-actual-source.patch)

The earlier 231 release separately retains its complete 34-check Atlas journey and 34-check Kanso journey, including the full native restore, pending work and cold offline behavior. Those results name the exact 231 builds. The matched 239 reports above name the current changed-source builds and their observed operations.

### Preserved first attempts

The first Kanso attempt completed its UI operations but tried to close its context after Playwright had already shut down. Its incomplete report and error remain. The qualified replay closes the context and its own private server before stopping Playwright. Both successful reports record browser and server cleanup. The two private servers left by the first attempt were terminated only after their exact data directories were checked; the port-closure observation is in `kanso-navigation/attempt-1-cleanup.json`.

The first Atlas attempt used an ambiguous Today link locator, which matched both the brand and the navigation link. Its reports remain. The qualified replay selects the existing Today link within the sidebar. The twelve product criteria and full native comparison are unchanged.

## Actual delivery

The deployment checks every captured source input against the tested baseline, writes the three frontend source files, copies the tested static assets and atomically switches the existing index and service worker. The service continues on its existing process.

| Application | Current entry | Other captured source files preserved |
| --- | --- | ---: |
| Training Atlas | `/assets/index-BqW5QURW.js` | 1,239 |
| Kanso | `/assets/index-BIJeqKnW.js` | 425 |

Each actual service returned HTTP 200 with the complete expected bytes for its index, referenced entry files and service worker. Verification uses static GET requests. The two receipts record the source paths, copied assets, before/after service state and process identity.

- [Atlas deployment receipt](../../../../evidence/v08/actual-refinement-239/atlas-deployment/deployment.json)
- [Kanso deployment receipt](../../../../evidence/v08/actual-refinement-239/kanso-deployment/deployment.json)
- [Reviewed deployment script](deploy-frontend.py)

## Bookshop portable delivery

The standalone Bookshop ZIP now carries the five current 233 frontend files. Its extracted contents passed the same nine native date, reservation, complete-transfer and next-edit cases. The [portable delivery note](BOOKSHOP-PORTABLE.md) links the rebuild and operated evidence.

## Independently sealed review of the preceding build

The context-free 236 reviewer sealed Training Atlas at **85/100** and Kanso at **84/100** on the frozen 231 frontend builds. Both daily-adoption answers are Yes; both world-class answers are No. Its own two ordinary tasks per product, complete process-off cold launch, original-file operations, empty-account restore and next edit are recorded in the [sealed review](../actual-cold-236/REVIEW.md). The matched 239 implementation and observations above are a separate later change.
