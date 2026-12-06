# Native comparison method — refinement 40

## Exact applications

The before job installs the frozen Simulator app from delivery revision 7448ec272babd0c17f96f9b51a94189e369115f0. It builds the XCTest host using the supplied source package, then replaces that host's application bundle with the frozen app before test-without-building.

The after job builds the complete portable source in source-after/Afterlight-source. The first candidate is committed in ca7c1610117e9cb3c24ab7c33541982ed3f86149; the final source candidate is 5b64f56f7c4e862852f7c0826658925a5039c0b4. The final product.patch applies directly to source-before/Afterlight-source. Application source in the before ZIP equals the source supplied at 6381df470528043050962150be770a3fd299763a.

Both jobs use separate task-owned iPhone 16 Pro Simulators, the iOS 26.5 runtime, macos-26 arm64 and Xcode 26.6. They use the same native XCTest, input strings, device dimensions, locale and system text-size settings.

## Original journey and additional cases

The complete original reviewer XCTest, input JSON, controller and runner are retained in original-harness. The active test preserves that journey and adds geometry capture and the following cases:

1. Native date-wheel edits put the backfilled original exhibition on the same calendar day, reopen the app, move the other visit to a later day, and restore both original dates. All transitions use the product's date control and Save.
2. The exact sealed final native document is restored with the app terminated. All six original record IDs, dates, titles, venues, artists and full thoughts are opened through the UI; the three-newline note is edited, saved and relaunched.
3. The exact sealed pre-interruption native document is restored with the app terminated. Its original draft is resumed through the visible native draft action, saved and relaunched under the same original work and parent IDs.

The first journey starts with an empty native app container. Original strings are entered through the native Paste menu. Its independent UUIDs and current-time portions of selected dates are retained in every raw native snapshot.

The sealed-document phases use complete, unedited copies of the native documents from run 47603869794. The host records each explicit restore and then snapshots the complete native document following real app operations.

## Equality checks

The report retains expected and actual complete values for every observed record, plus all native IDs, native numeric dates and parent relationships. It compares complete native documents across interruption/recovery and Save/relaunch pairs. The sealed-document phase additionally compares complete before and after app documents across variants, including the original IDs.

Home display order is read from native visit-row elements and raw screenshots. Saved array order is kept separately so a change in presentation can be distinguished from a mutation of native records.

## Spatial measurements

Each screen has its original XCTest screenshot, hierarchy and a JSON attachment containing element frames and accessible names/values. Screen coordinates use iPhone points; screenshots use native pixels.

The paragraph measurement reads dark-ink rows within the visible native record-note frame for reading and the visible note-field frame for editing. A hidden parent record behind an editing sheet is excluded. A row is counted when more than three pixels satisfy R < 100, G < 110 and B < 110. Ink rows separated by up to three pixels are merged into a visible text band. Distances are measured between visible text-band tops and converted from pixels to points using the actual image/screen scale. These are visible line-top distances.

The empty-form and keyboard-writing measurements use the note-field frame from the same native capture. The largest text setting is the actual system content size accessibility-extra-extra-extra-large, with the host command and readback retained.

## Findings and original score

The original 92/100 score and original finding text stay in native-cold-38 unchanged. A new paragraph observation is recorded here because its sealed reading screenshot visibly retains the authored blank lines. The product reading renderer is unchanged in this candidate.

Only observed improvements are reported as improvements. Native geometry, data equality and visual judgments are identified separately.

## Cleanup

The native runner closes its own loopback controller, clears its own offline rule, and shuts down its own simulator in an EXIT trap. Raw cleanup output, simulator ID, network probes and controller events accompany each run.

## Completed pair and input-mode observation

The successful before job is 145949579251 in run 47607570495 (826.268 seconds, zero failures). The final after job is 145955382581 in run 47609406095 (1120.557 seconds, zero failures), built from source candidate 5b64f56f7c4e862852f7c0826658925a5039c0b4. The active native XCTest is directly equal in both packages.

Capture 45 shows a native Zhuyin keyboard before and an English keyboard after. The observed note-field heights are 330 and 331 points. The report records this input-mode difference and attributes the substantial space improvement to the keyboard-closed empty form (263.33 to 449 points). Both form captures use the actual maximum accessibility category and the same 402 by 874 point viewport.
