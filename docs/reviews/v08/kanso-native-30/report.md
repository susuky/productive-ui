# Kanso native30 builder handoff

Status: implementation and operated verification complete. Eight source files and candidate04 are frozen. Root owns merging and deployment. The sealed daily-cold-24 and daily-cold-25 judgments remain unchanged.

## Frozen deliverable

- Source: `/home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/source`
- Build: `/home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/dist-candidate-04`
- Baseline: `/home/nvidia/ping/productive-ui/.artifacts/daily-visual-26/kanso/source-candidate`
- Exact source list: [frozen-source.json](../../../../evidence/v08/kanso-native-30/frozen-source.json)
- Patch: [kanso-native-30.patch](../../../../evidence/v08/kanso-native-30/kanso-native-30.patch)
- Complete files: [source-before](../../../../evidence/v08/kanso-native-30/source-before/) and [source-after](../../../../evidence/v08/kanso-native-30/source-after/)
- Full evidence list: [public-manifest.json](../../../../evidence/v08/kanso-native-30/public-manifest.json)
- Neutral reviewer setup: [OPERATIONS.md](OPERATIONS.md)

The working copy was isolated. No actual Kanso worktree, production service, production database, package file, KnowledgeDesk.tsx, or CanvasEditor.tsx was modified. No staging or commit was performed.

## What changed and why

### Native keyboard movement and binding

Excalidraw 0.18.1 mutates selected positions on arrow keydown. Its arrow keyup path recalculates linear-element bindings and does not request the native history capture used by committed actions. This explains both observed behaviors: three arrows can choose an overlapping note card after all connected elements move together, and Undo does not restore the gesture.

The source-controlled Vite transform in `scripts/excalidraw-keyboard.mjs` leaves the native movement calculation intact. It records the IDs participating in the native keyboard gesture, uses the existing native `keep` binding strategy at an endpoint when its target moved in that same selection, and requests the native Store capture on release. Repeated keydowns before one release remain one history step; separate presses remain separate steps. Endpoints whose target was not moved continue through the native binding strategy.

A pointer translation reproduced the same endpoint reassignment on frozen24. The same participant set is therefore passed at native pointerup for a pure translation. Resize, rotation, cropping, endpoint editing, and other binding strategies retain their existing paths.

The patch transforms both the installed development and production distributions of **@excalidraw/excalidraw 0.18.1**. The transform lives in the source tree and is applied by the normal build. No installed dependency was edited. The existing source anchors fail explicitly if that dependency implementation changes. [Transform checks](../../../../evidence/v08/kanso-native-30/native-transform-checks-03.json)

The official [Excalidraw API documentation](https://plus.excalidraw.com/docs/sdk/excalidraw/api/props/excalidraw-api) describes the Store/history capture behavior. Inspection of the actual installed source and the recorded native UI operations established the particular missing capture and binding path here.

### Native resize Undo fidelity

The phone resize failure was reproduced on frozen24 after `document.fonts.ready`, using the unchanged original 030 file, the same 390 × 844 viewport, and the same touch coordinates. Undo left eight geometry differences: the bound arrow's coordinates/size/points and its label's coordinates. Redo also differed.

A read-only inspection of the native history immediately before the first Undo showed that its delta already contained the exact original arrow geometry. Applying the delta was followed by text measurement and another binding solve, which changed those historical values. The complete original native delta and all scene exports are preserved. [Native history before first Undo](../../../../evidence/v08/kanso-native-30/baseline-resize-native-history-before-first-undo.json)

The existing history integration now recognizes a complete local resize of one unrotated rectangle, ellipse, or diamond with its recorded bound participants. It checks the actual native delta against the current and resulting fields, requires the bound participants, and retains the original relationships, text content, and styling. Native conflict resolution and element ordering still run. The redundant post-delta text/arrow solve is skipped for this complete geometry change.

Partial participant sets, added elements, changed bindings, a conflicting current arrow/container, and text edits return to the native path. Existing rigid movement, rotation, and centered text edit guards are preserved. Both real native resize directions and the relevant negative cases passed; previous history regressions also passed. [Resize guard checks](../../../../evidence/v08/kanso-native-30/resize-history-guards-03.json) · [Existing guard checks](../../../../evidence/v08/kanso-native-30/existing-history-guards-03.json)

### Accessible names, tree ownership, contrast, and splitter semantics

The four supplied findings were corrected in the actual controls:

| Control | Result |
| --- | --- |
| Page/notebook tree | Section tools remain outside the named trees; actual tree items belong to those trees. The scroll window is a named group. |
| Brand | Accessible name includes the visible “kanso”. |
| Quick capture | The visible “速記” supplies the accessible name; the tooltip remains. |
| Course Hub | Accessible name includes the visible “教材”. |

The existing row model, navigation order, keyboard implementation, virtualization, and dragging remain in place. Actual left/right, up/down, Home/End, Enter activation, and phone expand/collapse/open actions were operated.

The original three hover contrast failures were reproduced on the same original paragraph, notebook label, and timestamp. Two local color declarations now produce **#5e6671 on #ececec, ratio 4.91**, compared with the original 4.13. The targeted final observation confirms both the row and button were actually hovered. [Exact hover styles](../../../../evidence/v08/kanso-native-30/candidate04-original-three-node-hover-styles.json) · [Full axe result](../../../../evidence/v08/kanso-native-30/candidate04-axe-original-three-node-button-hover.json)

The two native splitter controls now identify the pane they control. The existing navigation and list panes, including their splitters, share a named complementary landmark; main remains its sibling. A display-contents wrapper preserves the five existing grid tracks. Existing direct-child CSS selectors were adjusted for that wrapper, including the side-peek selectors. No row or visible explanatory label was added.

The [WAI-ARIA Window Splitter pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) informs the splitter semantics. Its actual keyboard operation changed the navigation pane **216 → 232 → 216 px**, with matching aria-valuenow and measured pane width. [Operated accessibility actions](../../../../evidence/v08/kanso-native-30/candidate04-native-accessibility-operations.json)

Candidate03's first landmark placement wrapped main and triggered `landmark-main-is-top-level`. That failed result and source are retained. Candidate04 puts the landmark around the browsing panes only. The original before/after geometry record has identical dimensions for all 31 observed desktop/phone nodes and identical pane positions. Desktop record positions have a uniform 82 px offset: the earlier capture followed hover's scroll-into-view, while the later capture preceded hover. That raw difference is retained rather than reported as an identical screenshot pair. [Geometry comparison](../../../../evidence/v08/kanso-native-30/candidate04-landmark-layout-comparison.json)

## Actual native outcomes

All scene setup and file imports used the visible native file chooser. New scene content was authored through the real drawing, binding, and text controls. No scene was written through an API, database, or injected application state.

The original correct checkpoint025 and checkpoint030 were used. Checkpoint033 was not substituted for the original correct relationships. The new scene contains two labeled workflow rectangles, a labeled bound arrow, and a third overlapping annotation rectangle, with eight native elements total. Its full original wording and IDs are retained in the original native download and [original-inputs.json](../../../../evidence/v08/kanso-native-30/original-inputs.json).

| Operated case | Actual change | Undo / Redo result |
| --- | --- | --- |
| Final04 original025 ArrowRight | 19 elements, +1 x each | 0 meaningful differences / 0 |
| Final04 original025 Shift+ArrowDown | 19 elements, +5 y each | 0 / 0 |
| Final04 original025 seven held ArrowRight keydowns | 19 elements, +7 x each | One Undo restores all; Redo exact |
| Final04 original025 two separate presses | +2 x; first Undo leaves +1; second leaves 0 | Separate native steps preserved |
| Final04 original030 ArrowRight | 19 elements, +1 x each | 0 / 0 |
| Final04 original030 four held Shift+ArrowLeft keydowns | 19 elements, −20 x each | 0 / 0 |
| Final04 new eight-element scene, plain and Shift-held | Eight elements move by the native increments | 0 / 0 |
| Pointer selection translation | 16 stored x/y pairs change; the three native arrow-label stored positions remain as originally serialized | 0 / 0; original bindings retained |
| Real annotation rotation with its bound text | Two angles change to 0.7900064257075687 radians | 0 / 0 |
| Native text edit | Full four-line multilingual replacement; native text and box layout change | Exact original / exact edited content and geometry |
| Actual continuous phone translation | Shape, bound text, and connected arrow move | 0 / 0 |
| Phone pinch and two-finger pan | Zoom 0.40224719101123596 → 0.76427; camera scroll changes | Entire native document before/after camera gestures: 0 differences |
| Font-settled phone resize | Three elements, nine meaningful changed fields | 0 / 0 after the history correction |

Every movement above retained the intended original endpoints and backlinks. The baseline failures and every full field comparison are indexed in [validation-index.json](../../../../evidence/v08/kanso-native-30/validation-index.json).

“Meaningful” excludes exactly the native `version`, `versionNonce`, and `updated` fields. Full comparisons also include those fields. For example, the final 19-element keyboard Undo has 57 metadata differences and zero other field differences; the resize Undo has nine metadata differences and zero other field differences. No coordinate rounding, field omission, or data rewrite was used to produce equality.

Pointer, rotation, text, and ordinary touch/camera operations were observed on candidate02; the resize correction was observed on candidate03. Candidate04 changes only the landmark placement/selectors after candidate03. Its native keyboard/history modules are byte-for-byte text-equal to the candidate03 source snapshots. The final keyboard and fresh-session file matrix was rerun on candidate04. The build and check records identify each operated candidate explicitly.

### Fresh native file roundtrips

The final 19-element 030 scene and the final eight-element new scene were each imported with the native chooser in a fresh browser context, exported, reloaded, exported again, and then opened and exported from a second fresh context.

Both contexts began with **zero cookies and zero stored origins**. All **six comparisons are zero across the complete document**, including every element ID, order, field, binding, text, app state, files object, and native metadata. Both fresh contexts were closed. [Session operations](../../../../evidence/v08/kanso-native-30/candidate04-fresh-session-operations.json)

One earlier native-format change remains explicitly recorded: the first import of the newly authored original scene changes four text elements' `boundElements` from `null` to `[]`, plus the source origin. This is visible in the complete original-to-imported comparison; the source file was not changed. The subsequent complete roundtrip is exact. [Original new-scene import differences](../../../../evidence/v08/kanso-native-30/new-scene-original-bound-checkpoint--candidate04-new-plain-before-full-differences.json)

## Normal and exact 200% observations

The operated accessibility matrix used **1440 × 900** and **390 × 844**. Nine candidate04 axe reports cover normal desktop hover, phone home and navigation, desktop 200% hover and expanded tree, phone 200% navigation and expanded tree, phone 200% home, and the original three-node button-hover state. All have zero violations.

The existing all-HTMLElement enlargement helper captured HTML and every HTMLElement together, doubled each original computed font size and each originally numeric computed line height, and preserved native appearance. Full measurements record original, requested, and actual values.

| Final complete measurement | HTMLElement count | Font mismatches | Numeric line-height mismatches | Appearance mismatches |
| --- | ---: | ---: | ---: | ---: |
| Desktop, expanded tree, 200% | 804 | 0 | 0 | 0 |
| Phone navigation, expanded tree, 200% | 756 | 0 | 0 | 0 |
| Phone home, 200% | 585 | 0 | 0 | 0 |

HTML measured 16 px → requested 32 → actual 32 px. Its original line-height was `normal`; requested numeric line-height is null and actual remains `normal`. A numeric example is the brand container: font 20 → 40 px and line-height 24 → 48 px. Undefined numeric doubling is not claimed.

The initial and post-rerender observations are also preserved. Expanding the tree introduced 16 desktop and 23 phone elements; the observations recorded respectively two and one font/line-height mismatches before recapture. The first phone sample also had seven disconnected elements during virtualization and was marked incomplete. The final complete captures above followed the real rerenders and measured the new nodes. [Full typography and axe index](../../../../evidence/v08/kanso-native-30/validation-index.json)

## Failed attempts retained

- Frozen24's actual keyboard binding/history failure, new-scene failure, pointer translation failure, and font-settled resize failure remain in their original exports and comparisons.
- Candidate01's pointer failure, candidate02's resize failure, and candidate03's landmark failure remain separate from later corrected results.
- Initial Undo targeting while drawing tools were collapsed timed out outside the viewport. The existing drawing-tools toggle exposed the native button for the corrected operation.
- A text-edit attempt left focus on the export control; the missing textarea timeout and screenshot remain. Refocusing the native canvas before Enter performed the actual edit.
- The first phone “move” attempt entered native text editing and changed no scene fields. It is recorded as an invalid no-op, not a passing movement.
- The next phone attempt grabbed a resize handle. This became the real resize reproduction above; the corrected translation uses a continuous drag on an unselected shape.
- An early comparison ran before its Undo download existed and exited 1. The later comparison uses the actual completed download.
- Original screenshots, failed observations, queued-job continuation, and corrections are retained under distinct filenames. [Failure register](../../../../evidence/v08/kanso-native-30/failure-register.json)

## Build and process closure

The normal TypeScript and Vite build completed with exit 0. The source transform checks cover both native distribution variants, and the relevant native history regression checks completed with exit 0. Complete build output is in [build-candidate-04.json](../../../../evidence/v08/kanso-native-30/build-candidate-04.json).

The owned phone context and both fresh-session contexts were closed. The main browser drained its downloads and exited 0; its final event records 103 main-context native download events. The owned candidate04 fixture received SIGTERM, emitted its closed event, and exited 0. Earlier owned candidate fixtures were also closed. Root was notified that the delegated frozen24 fixture was no longer in use; root retains its process handle. [Process lifecycle](../../../../evidence/v08/kanso-native-30/process-lifecycle.json)

The public manifest lists only this handoff's reports, source snapshots, checks, screenshots, full synthetic native files, and observations. Private profiles, databases, and runtime directories remain outside it.
