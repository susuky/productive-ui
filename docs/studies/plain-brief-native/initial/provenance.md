# Provenance

## Input
- Ordinary brief: verbatim in TASK.md.
- Sole design method: complete Productive UI folder frozen from repository commit `18d5e7fb7522b8753acd992fb49bfa1558ef92d1` before implementation.
- Execution skill: WebCodex tasks (`c4/webcodex-tasks`), for task/process continuity only.
- Repository root AGENTS.md read; no nested applicable AGENTS.md was present under the new study paths.
- All exhibition names and personal prose in this study are original fictional examples.
- No existing product, prior product review or case study was consulted. No independent product review was received before first delivery.
- Repository check output reported pre-existing frozen-link paths; no linked content was opened.

## Official references consulted on 2026-12-05

| Source | Decision it informs |
| --- | --- |
| [GitHub-hosted runners](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) | Use the normal macOS runner label for the public repository and record the actual runner identity. |
| [macOS 26 arm64 image inventory](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md) | Inspect available Xcode and Simulator runtimes at execution; select from simctl output. |
| [Apple Typography](https://developer.apple.com/design/human-interface-guidelines/typography) | System text roles, serif display and familiar controls; stacked layouts at accessibility sizes. |
| [Apple Writing](https://developer.apple.com/design/human-interface-guidelines/writing) | Short object/action labels and contextual state messages. |
| [NavigationStack](https://developer.apple.com/documentation/swiftui/navigationstack) | Stable record IDs in a persisted navigation path. |
| [Sheet with item](https://developer.apple.com/documentation/swiftui/view/sheet(item:ondismiss:content:)) | Bounded editor with a draft as its data source. |
| [GeometryReader](https://developer.apple.com/documentation/swiftui/geometryreader) | Size the focused note editor from its actual container. |
| [Keyboard safe area](https://developer.apple.com/documentation/swiftui/safearearegions/keyboard) | Respect the software keyboard's occupied region. |
| [fixedSize](https://developer.apple.com/documentation/swiftui/view/fixedsize(horizontal:vertical:)) | Give reading prose its full ideal vertical height after the run 06 clipping finding. |
| [ScrollViewReader](https://developer.apple.com/documentation/swiftui/scrollviewreader) | Align the focused note row after metadata collapse and keyboard-height changes. |
| [TextEditor](https://developer.apple.com/documentation/swiftui/texteditor) | Native multiline input, selection, and scrolling. |
| [Data.write](https://developer.apple.com/documentation/foundation/data/write(to:options:)) | Local persistence acknowledges the actual write. |
| [Accessibility audits](https://developer.apple.com/documentation/accessibility/performing-accessibility-audits-for-your-app) | Audit each active screen. |
| [performAccessibilityAudit](https://developer.apple.com/documentation/xcuiautomation/xcuiapplication/performaccessibilityaudit(for:_:)) | Execute native automated accessibility checks in UI tests. |
| [XCTNSPredicateExpectation](https://developer.apple.com/documentation/xctest/xctnspredicateexpectation) | Wait for the exact native input value after the observed run 04 snapshot race. |
| [XCTWaiter](https://developer.apple.com/documentation/xctest/xctwaiter) | Bound the existing exact-value wait; run 05 native snapshot latency motivated a 15-second limit. |
| [waitForNonExistence](https://developer.apple.com/documentation/xcuiautomation/xcuielement/waitfornonexistence(timeout:)) | Confirm actual sheet disappearance after a gesture or successful save. |
| [Audit types](https://developer.apple.com/documentation/xcuiautomation/xcuiaccessibilityaudittype) | Keep type, clipping, description, contrast and hit-area results explicit. |

The official HIG's documented Mail typography example supplies the craft standard: content leads, metadata remains identifiable, and reading structure survives system text enlargement. Its image asset endpoints returned HTTP 404 in this environment, so no screenshot comparison against that reference is claimed. The two competing native app compositions are inspected from actual Simulator captures.

## Evidence semantics
- XCTest screenshots and simctl screenshots are native runtime captures.
- XCUITest uses actual tappable controls and `typeText`.
- System enlargement is changed with `simctl ui content_size`, outside the app.
- Accessibility audit evidence is reported separately from VoiceOver operation.
- No generated device frame, screenshot fabrication, score, or preset review conclusion is used.

Xcode's automatic screen recordings are documented in the [Xcode 15 release notes](https://developer.apple.com/documentation/xcode-release-notes/xcode-15-release-notes); the [test-plan configuration documentation](https://developer.apple.com/documentation/xcode/organizing-tests-to-improve-feedback) describes capture and diagnostic retention. The original capture settings and complete recordings were retained for this study.

## Later focused replay inputs

Runs 07 through 13 restore the complete JSON actually written by run 06. The unchanged file is retained in tests/retained-run06-library.json, with its origin in tests/retained-run06-library.md and each CI artifact's input-library-provenance.txt. These runs perform actual native Select All, same-note text input and save after restoration. Run 06 remains the complete creation, draft, dismissal, relaunch and search evidence.

source-changes-after-run06.patch records the exact app-source changes since that full lifecycle run. The later changes concern reading height, the focused note-row position, bounded height, native content margin, the read-only diagnostic probe and the measured Form cell owner. Model, file-write and search code remain unchanged.

Original all-types audit findings and failed exit statuses are retained. The native clear-button measurement records four actual taps; it leaves the original system hit-area report intact. No external product review was received before the first-delivery freeze.

The final-line investigation also consulted [Apple contentMargins](https://developer.apple.com/documentation/swiftui/view/contentmargins(_:_:for:)). Its documentation explicitly describes the scrollContent placement on TextEditor. Source 09 uses that native content inset, scaled with body text, after run 08's actual images still showed an obstructed last line.

[Apple ScaledMetric](https://developer.apple.com/documentation/swiftui/scaledmetric) supplies the text-style-relative numeric scaling for the native editor content margin.

## Existing native editor diagnostic

The editor diagnostic probe uses official UIKit APIs on the existing TextEditor's UITextView. It is compiled in DEBUG and instantiated only by the test42-specific launch argument. It does not write text, selection, content offset or insets.

- https://developer.apple.com/documentation/swiftui/uiviewrepresentable — attach the diagnostic view without changing the editor owner.
- https://developer.apple.com/documentation/uikit/uitextview/textdidchangenotification — observe the actual native text-change sender.
- https://developer.apple.com/documentation/uikit/uitextinput/caretrect(for:) — measure the selected end caret.
- https://developer.apple.com/documentation/uikit/uiview/layoutifneeded() — complete pending layout between main-runloop turns.

The test preserves the original immediate capture and waits on the probe's actual layout-settled accessibility value before a second capture. It never scrolls the note to its end.

The parent coordinated engineering diagnosis of the already observed AX5 keyboard obstruction: preserve run09 facts, measure native focus/selection/caret/scroll geometry, and distinguish immediate from layout-settled capture in the same test42. This coordination is recorded as part of the author's self-iterations. The ordinary brief and frozen Productive UI folder remain the design inputs.

Run10 recorded a setup error: the custom project Debug configuration had no Swift DEBUG compilation condition, so the planned probe was excluded. Its captures and failed results remain intact. The next source explicitly defines DEBUG in that existing configuration before repeating the same diagnostic operation.

## Form owner correction after run11

The original native geometry files show a300-point TextEditor hosted by a2672–2858-point Form cell at AX5. After native layout the editor's window origin moves downward and the caret enters the keyboard toolbar. The active AX tree and actual screenshots retain that result.

Source12 uses [ScrollView](https://developer.apple.com/documentation/swiftui/scrollview) and [VStack](https://developer.apple.com/documentation/swiftui/vstack) to retain the same native input controls outside that Form cell. The existing font, editor-height bound and content inset remain. The diagnostic probe remains read-only and its modifier order preserves its own AX identifier; no diagnostic value is added to a product action.

The parent requested the same affected normal/AX5 input/keyboard and adjacent Save/reopen operations. Source12 records actual caret geometry against the toolbar after the data operations; the complete authored lifecycle remains in run06 and reading/search-clear evidence in run07.

## Final measurement query

Run12 fixes the product's measured Form owner. Its normal and AX5 original images show the final line/caret above the keyboard toolbar, and both save/reopen/close operations preserve 485 characters. The normal5-second diagnostic query times out; its later retained probe value and native JSON already contain layout-settled geometry. The original failed test remains unchanged.

The parent inspected the exact event timing and requested a normal-only replay of that measurement. Source 7abc4c06010a85ba3bcadf8c54f7e1c8448a583f targets app.otherElements at the actual diagnostic AX identifier and uses the existing 15-second exact-value bound. The App source is byte-for-byte unchanged from c655691e7c93825db2e4c522d21146b5393e3cbf. This is engineering coordination within the same authoring iteration; no independent product review preceded first delivery.

Run13 completed successfully: normal test42 includes every original native geometry and data assertion. The inspected final normal captures and13 direct persisted-data comparisons accompany the result. Its original Actions ZIP was saved before extraction and uploaded unchanged to the same evidence release; the upload returned exit0.
