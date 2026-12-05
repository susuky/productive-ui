# Apple guidance lookup and source-cited review

Use this route for a concrete iPhone, iPad or Mac question about navigation, windows, input or system document behavior. Start with the project's actual framework and supported OS/SDK.

## Find the applicable rule

The executable Python CLI uses a small self-authored index of official Apple HIG and framework pages. It needs Python 3 and its standard library.

~~~sh
python3 scripts/apple-guidance.py search sidebar compact --platform iPad --framework SwiftUI --read
python3 scripts/apple-guidance.py keyboard maximum "Dynamic Type" editor --platform iPhone --framework UIKit --read
python3 scripts/apple-guidance.py document windows close restore key --platform Mac --framework AppKit --read
~~~

Run these commands from this skill directory, or use the script's full path from any directory. Platform aliases include iPhone/iOS, iPad/iPadOS and Mac/macOS. Framework names are case-insensitive.

Each result contains its applicability condition, concrete review actions and original Apple URL. The optional **--read** retrieves the current official Markdown page and reports the read time, HTTP outcome, title, framework and source-provided API availability. **--format json** exposes the same fields for a review record.

For a narrower route:

~~~sh
python3 scripts/apple-guidance.py --topic windows --platform Mac --framework AppKit
python3 scripts/apple-guidance.py --id keyboard-layout-guide --read --format json
python3 scripts/apple-guidance.py 鍵盤 最大字級 --platform iPhone --framework UIKit
~~~

Topics are navigation, windows, input and system. Exit 0 means matches were returned and requested live reads succeeded; 1 reports a live-source read failure; 2 means no indexed match. A no-match result calls for broader terms or a direct official-source lookup.

## Read and apply the current source

Open the result's **reading_url** for the complete official Markdown document. Apple exposes these readable pages from its documentation UI. Use **source_url** when citing the rule in a product review.

Check the current page's platform subsection and the project's actual deployment range. The CLI retains API availability exactly as Apple publishes it. An article without availability metadata does not supply an invented minimum OS version. Match implementation APIs to the installed SDK before changing code.

The HIG and framework article can describe different layers of a decision. For example, the [current search-fields guidance](https://developer.apple.com/design/human-interface-guidelines/search-fields) distinguishes cross-column toolbar search, local sidebar filtering and dedicated discovery. [SwiftUI's search article](https://developer.apple.com/documentation/swiftui/adding-a-search-interface-to-your-app) explains how modifier placement affects the actual field. Inspect the supported runtime's result and the intended search scope together.

## Operate the review actions

Use the returned actions against the actual app and record the observed result beside the Apple URL:

| Review question | Operate | Record |
|---|---|---|
| iPad search | Search a real collection, select a result, narrow the window and enter discovery with the software keyboard available. | Search scope, selected content, compact placement and keyboard/focus behavior. |
| iPhone editing at largest text | Use the largest accessibility text setting, open the software keyboard, type a full paragraph, save and reopen. | Text setting, scrolling container, final line/caret visibility, reachable action and stored text. |
| Mac windows | Open two windows with different content, switch the key window, resize, close and relaunch. | Window identity, command target, independent draft/document state and restored context. |

These are review actions to perform. A lookup result records inspected guidance; a product finding records an actual observation with its platform/runtime and evidence.

For each finding, write: applicability condition → Apple source → observed behavior → specific correction or accepted behavior. Keep the user's workflow and current implementation in view. Use existing native controls and menus where they already serve the action.

## Index ownership and maintenance

The index is **data/apple-guidance.json**: 18 focused entries covering HIG, SwiftUI, UIKit and AppKit. Each has an original URL, readable URL, inspection time, platform/framework tags, applicability conditions and self-authored review actions. All current entries were read from official Apple sources on 2026-12-05.

Update the relevant entry after reading its current primary page. Store concise original guidance and source metadata. Current source reads happen on demand; the skill does not bundle a third-party corpus or Apple article archive.
