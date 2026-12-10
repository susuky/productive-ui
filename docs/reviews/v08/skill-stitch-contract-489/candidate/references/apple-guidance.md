# Apple guidance lookup and source-cited review

Routes: [Find the applicable rule](#find-the-applicable-rule) · [Broader topics and framework boundaries](#broader-topics-and-framework-boundaries) · [Read and apply the current source](#read-and-apply-the-current-source) · [Operate the review actions](#operate-the-review-actions) · [Audit the concrete capability in source](#audit-the-concrete-capability-in-source) · [Keep the current review sources available locally](#keep-the-current-review-sources-available-locally) · [Review through four useful perspectives](#review-through-four-useful-perspectives) · [Translate the principle into the project's framework](#translate-the-principle-into-the-projects-framework) · [Index ownership and maintenance](#index-ownership-and-maintenance)

Use this route for a concrete Apple HIG question, a native framework decision, or an Apple-platform review of a Flutter, React Native, Tauri or Electron app. Start with the project's actual framework and supported OS/SDK.

For retro Mac/classic iOS character, Apple-style web building or Brazilian Portuguese UI copy, use [selected Apple materials](apple-materials.md). It retains the maintained heritage, web-build, copy and style resources for the chosen task.

## Find the applicable rule

The executable Python CLI combines focused self-authored review actions with an index of 166 official HIG topic URLs and native/cross-platform framework routes. It needs Python 3 and its standard library.

~~~sh
python3 scripts/apple-guidance.py search sidebar compact --platform iPad --framework SwiftUI --read
python3 scripts/apple-guidance.py keyboard maximum "Dynamic Type" editor --platform iPhone --framework UIKit --read
python3 scripts/apple-guidance.py multiline text editing --platform Mac --framework AppKit --limit 2 --article
python3 scripts/apple-guidance.py undo saved changes --platform Mac --framework AppKit --limit 2 --article
python3 scripts/apple-guidance.py document windows close restore key --platform Mac --framework AppKit --read
~~~

Run these commands from this skill directory, or use the script's full path from any directory. Platform aliases include iPhone/iOS, iPad/iPadOS and Mac/macOS. Framework names are case-insensitive. The lookup also accepts Flutter, React-Native, Tauri, Electron, WidgetKit and ActivityKit. Catalog entries require reading the actual platform subsection; their index timestamps describe topic discovery.

Natural multiline-editing requests return the applicable native text control and Text views guidance. The AppKit route includes NSTextView, allowsUndo and the document's UndoManager; UIKit and SwiftUI return their own native implementation sources. Search uses complete terms and common inflections.

Each result contains its applicability condition, concrete review actions and original Apple URL. The optional **--read** retrieves the current official Markdown page and reports the read time, HTTP outcome, title, framework and source-provided API availability. **--format json** exposes the same fields for a review record.

For a narrower route:

~~~sh
python3 scripts/apple-guidance.py --topic windows --platform Mac --framework AppKit
python3 scripts/apple-guidance.py --id keyboard-layout-guide --read --format json
python3 scripts/apple-guidance.py 鍵盤 最大字級 --platform iPhone --framework UIKit
~~~

Focused topics include navigation, windows, input and system. The broader catalog adds foundations, patterns, components, inputs, technologies and their individual topics. Exit 0 means matches were returned and requested live reads succeeded; 1 reports a live-source read failure; 2 means no indexed match. A no-match result calls for broader terms or a direct official-source lookup.

## Broader topics and framework boundaries

~~~sh
python3 scripts/apple-guidance.py widgets --framework Flutter --limit 1 --read --format json
python3 scripts/apple-guidance.py "live activities" --framework ActivityKit --limit 1 --article
python3 scripts/apple-guidance.py materials --platform Mac --limit 1 --article
python3 scripts/apple-guidance.py menus --framework Tauri --limit 2 --read
python3 scripts/apple-guidance.py buttons --framework React-Native --limit 1 --read
~~~

`--read` adds actual HTTP metadata and the article outline. `--article` includes the current official Markdown so the agent can inspect its rules directly; use one result when reading deeply. The returned `implementation_route` names the framework/native boundary, concrete replay actions and primary implementation sources. Match the project's installed versions before editing APIs.

The topic catalog contains titles and URLs discovered from Apple's own category pages. It does not label an unvisited topic as reviewed. Focused entries retain their own source inspection dates; actual reads carry a separate current timestamp.

| Surface | Review the actual experience |
|---|---|
| Widgets | Use the actual timeline data; inspect supported family sizes, rendering/tint modes, long content and a tap/action returning to the corresponding app object. |
| Live Activities | Operate start, update, stale, end and dismissal; inspect compact, minimal, expanded and lock-screen presentations for supported devices. |
| Materials | Identify the functional navigation/control layer and the content layer. Inspect the supported system material in light/dark and reduced-transparency/high-contrast settings. |
| Menus | Use concise action labels, meaningful grouping and state marks; operate commands against the current selection and focused window. |
| Flutter / React Native | Verify adaptive navigation, text editing, keyboard avoidance, Dynamic Type and VoiceOver in the target runtime. Native extension targets own WidgetKit/ActivityKit surfaces. |
| Tauri / Electron | Separate webview content from native menu, window and document behavior. Verify two-window command targeting, draft close/reopen and native file dialogs. |

For widgets, Live Activities, materials and menus, start with their current HIG topic through this lookup. A source inspection supplies the applicable rule; the product replay supplies the observed finding.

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

## Audit the concrete capability in source

Read the actual source and supported framework before a specialist review. Start with the app's exposed capability: payment, document editing, navigation, widgets, live state or a custom material. Trace its visible control to the owning implementation and read the matching current Apple article.

For Apple Pay, use the focused routes:

~~~sh
python3 scripts/apple-guidance.py --id apple-pay --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id native-payment-button --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id swiftui-payment-button --framework SwiftUI --article --cache-dir project/.tools/apple-sources
~~~

Inspect the actual payment control, icon/image asset and SDK wrapper. Apple's [button guidance](https://developer.apple.com/design/human-interface-guidelines/apple-pay#Using-Apple-Pay-buttons) routes Apple Pay-branded buttons through its native API. [PKPaymentButton](https://developer.apple.com/documentation/passkit/pkpaymentbutton) supplies UIKit/AppKit controls; [PayWithApplePayButton](https://developer.apple.com/documentation/passkit/paywithapplepaybutton) supplies the SwiftUI view. For cross-platform code, inspect the installed payment SDK's real native wrapper and current supported API.

Use [Apple's supplied mark](https://developer.apple.com/apple-pay/marketing/) for availability messaging. Trace a manually drawn branded button or altered mark to the source owner and replace it through the applicable native control or official asset. Keep the implementation appropriate to the actual capability and supported runtime.

Review availability, missing required options, cancellation, correction and confirmation in the project's test checkout. Tie each finding to the exact source location, official article heading, visible consequence and corrected operation. For another specialist capability, apply the same source-to-native-control route using its current HIG and framework articles.

## Keep the current review sources available locally

Use a project-local source directory when the review spans several sessions or continues without network access. The existing lookup can save the complete official article, original URL, API metadata and actual read time:

~~~sh
python3 scripts/apple-guidance.py --id accessibility --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id layout --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id typography --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id color --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id designing-for-ios --article --cache-dir project/.tools/apple-sources
~~~

Select the actual platform introduction and the topics exposed by the screen. A Mac document editor also needs windows, menus, keyboard and document guidance; a phone intake form needs text input, navigation and the relevant controls. Save those selected articles through the same command. The project's local files contain the full original wording for detailed review and source headings for citations.

~~~sh
python3 scripts/apple-guidance.py --id typography --platform iPhone --framework Flutter   --offline --article --cache-dir project/.tools/apple-sources
~~~

Offline mode makes no network request. Its output identifies a saved source and the original read time. A later live `--read` or `--article` with the same directory refreshes that selected article. Keep these source files with the project's working reference material. Report the actual source time when it affects an API or platform decision.

### Prepare the offline review scope

Before an offline review, populate the existing cache for the actual foundation, platform and capability topics. Keep those complete articles with the configured project or installed review environment. Use the same `--id ... --article --cache-dir ...` operation for every selected topic, then read the actual text with `--offline --article`.

For a requested broad offline HIG corpus, the existing index can be populated without adding another cache format:

~~~sh
python3 scripts/apple-guidance.py --limit 250 --article \
  --cache-dir project/.tools/apple-sources --format json > project/apple-source-read.json
~~~

Inspect the command status and its per-source results. Record the topics whose articles were saved. During offline work, cite their source headings and actual read times. Refresh only the sources needed by a later version-specific decision.

## Review through four useful perspectives

Read the relevant source, inspect the current implementation, then operate the exposed task. Work through these perspectives in the same review; use independent reviewers when the requested scope benefits from them.

| Perspective | Question to settle | Concrete observation |
|---|---|---|
| Person and task | Does navigation follow the person's objects and return paths? | Open a real object, change it, follow the adjacent task and return with the same selection and unfinished work. |
| Platform behavior | Do commands, windows, menus and input behave as the target platform expects? | Use the system back/close action, keyboard commands, active window, context menu and native file picker that the task exposes. |
| Inclusive operation | Does the complete task survive the person's actual text, input and display settings? | Use the supported largest text setting, VoiceOver or the platform's reader, software keyboard, reduced motion and contrast/transparency settings on the relevant runtime. |
| Visual character | Is there a deliberate, coherent relationship between the content and its controls? | Inspect the first useful frame, active control and completed output; choose one specific improvement in type, spacing, material or hierarchy and render it. |

Keep findings tied to the exact observed control or state. Separate an Apple rule with its source heading from a design choice with its task-based reason. Give the current behavior, consequence, concrete source edit and replay; finish the authorized corrections in the product.

## Translate the principle into the project's framework

Use the actual installed framework version and deployment targets. The CLI's `implementation_route` supplies the primary framework documentation; read the specific API before editing.

| Needed behavior | Native implementation boundary | Cross-platform implementation boundary |
|---|---|---|
| Selection and adaptive navigation | SwiftUI navigation/split-view state; UIKit or AppKit selection and controller/window state | Flutter Navigator/Router or React Native navigation state; webview route/selection state in Tauri/Electron. Preserve the selected object while changing the visible panes. |
| System text and keyboard | Dynamic Type/text styles, supported layout guides and native focus | Respect the framework's system text scaling and keyboard/inset API. Keep an operable scroll owner around the entire editing task. |
| Desktop commands and documents | AppKit/SwiftUI menu, key-window and document lifecycle | Tauri/Electron native menu, window and file-dialog APIs around web content. Target the actual focused document and retain each window's draft. |
| Native system surfaces | WidgetKit/ActivityKit or other supported native targets | A platform extension target owns the system surface; send the product's real data across the existing framework bridge. |
| Materials and state | Supported semantic system material and appearance | Use the supported platform/native material where available, with legible content and actual reduced-transparency/high-contrast behavior; keep webview content and control layers distinct. |

Translate the responsibility and the runtime behavior before choosing a similarly named widget. Reopen the corrected task on the target runtime and record its actual result beside the source.

## Index ownership and maintenance

The focused index is **data/apple-guidance.json**: 26 reviewed entries covering HIG, SwiftUI, UIKit, AppKit and payment-control source audits. **data/apple-topics.json** contains 166 official topic links; **data/apple-frameworks.json** carries implementation boundaries and primary routes. Preserve each entry's own inspection time. The three payment entries were read from current Apple sources on 2026-12-10; older entries retain their original dates. Catalog discovery and live article reads retain their own dates.

Update the relevant entry after reading its current primary page. Store concise original guidance and source metadata. Current source reads happen on demand. The optional project-local source directory supports complete offline article reading; the installed Skill carries the focused index and framework routes.
