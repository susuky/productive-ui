# Apple guidance lookup — executed handoff

## Delivered capability

A concrete Apple guidance lookup/review route now exists in the skill. It contains an executable standard-library Python CLI, an 18-entry self-authored index and a concise review reference. A two-sentence link in platforms.md makes the route discoverable from the existing Apple section.

The retained phase 2 installation judgment remains sealed. This task implements the specific previously retained capability: locating current Apple rules by platform, framework and concrete question, then carrying applicability and source-linked review actions into an actual product review.

## Exact source scope

- skills/productive-ui/scripts/apple-guidance.py
- skills/productive-ui/data/apple-guidance.json
- skills/productive-ui/references/apple-guidance.md
- skills/productive-ui/references/platforms.md — small Apple-section link only

SKILL.md, package files and root documentation were not edited. No commit was made by this agent.

The CLI accepts iPhone/iOS, iPad/iPadOS or Mac/macOS; SwiftUI, UIKit or AppKit; and navigation/windows/input/system topics. English and Traditional Chinese issue terms work. Results include original Apple URLs, readable URLs, applicability conditions and three concrete review actions. The --read option reads the current official Markdown page and returns source metadata and API availability.

## Actual source inspection

All **18 official sources returned HTTP 200** and a parsed Markdown article on 2026-12-05. The public [source-inspection record](../../../../evidence/v08/apple-guidance-29/source-inspection-initial.json) contains URLs, timestamps, titles, HTTP outcomes, read sizes and Apple-provided availability. Full Apple article bodies were read in memory and are not included in the repository.

The sources cover:

| Area | HIG route | Framework route |
|---|---|---|
| Navigation/search | Search fields, Sidebars | SwiftUI searchable and NavigationSplitView; UIKit UISearchController |
| Windows | Windows | SwiftUI WindowGroup; AppKit NSWindow and state restoration |
| Input | Virtual keyboards, Keyboards, Typography | UIKit UIKeyboardLayoutGuide, automatic font scaling and UIFontMetrics; SwiftUI DynamicTypeSize |
| System documents | File management | AppKit NSDocument and restoration |

The current official pages have useful distinctions that the index retains. [Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) separates cross-column search from local sidebar filtering and considers compact iPad windows. [Virtual keyboards](https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards) covers software input semantics; the separate [Keyboards](https://developer.apple.com/design/human-interface-guidelines/keyboards) page covers hardware commands and access. [Automatic font scaling](https://developer.apple.com/documentation/uikit/scaling-fonts-automatically) covers live content-size adjustment as well as initial font selection. [AppKit restoration](https://developer.apple.com/documentation/appkit/restoring-your-app-s-state-with-appkit) supplies a concrete route for window, selection, tab and editor-state continuity.

## Executed real requirements

The complete original briefs and exact argv are in [query-requirements.json](../../../../evidence/v08/apple-guidance-29/query-requirements.json). Every executable invocation exited 0.

| Requirement | Actual returned entries | Current official reads |
|---|---|---:|
| iPad library search across sidebar/list/detail, compact resize and discovery focus | search-fields, sidebars, navigation-split-view, swiftui-search, physical-keyboards | 5/5 HTTP 200 |
| iPhone UIKit journal with software keyboard and maximum accessibility text | uikit-font-scaling, typography, keyboard-layout-guide, virtual-keyboards, font-metrics | 5/5 HTTP 200 |
| Mac document windows: resize, key-window commands, close and restore | nswindow, nsdocument, file-management, appkit-restoration, windows | 5/5 HTTP 200 |
| SwiftUI WindowGroup and independent state | window-group | 1/1 HTTP 200 |
| Traditional Chinese: 鍵盤 最大字級 | keyboard-layout-guide, uikit-font-scaling, physical-keyboards, typography, virtual-keyboards | Local indexed lookup |

The [complete executable run record](../../../../evidence/v08/apple-guidance-29/query-run-initial.json) verifies expected entries, platform filtering, framework filtering and the requested current source reads. Every output retains full applicability/review-action text and source metadata. These results demonstrate lookup and primary-document retrieval. The returned native-app actions are prompts for the next actual app review.

No failed query or source fetch was suppressed; this initial set passed as recorded.

## Review decisions enabled by the outputs

For iPad search, the entry prompts the reviewer to identify the searched collection before choosing a field location, then preserve that relationship through compact resizing and discovery focus. The SwiftUI entry directs the reviewer to inspect the actual searchable owner and query binding.

For iPhone editing, the result combines the software keyboard container route with Dynamic Type behavior. The reviewer checks the real final line and completion action while typing at the largest text setting, then verifies persisted content. UIKit custom-font scaling appears only with its custom-font applicability condition.

For Mac windows, the result joins UI behavior to the existing AppKit window/document objects. The reviewer records which window receives commands, how document changes are saved or cancelled, and which context is restored on relaunch.

The original source URL is available on every entry so the resulting finding can cite the exact Apple page. User-facing conditions and review actions are original writing; no third-party corpus was copied.

## Reproduce

From skills/productive-ui:

~~~sh
python3 scripts/apple-guidance.py search sidebar compact --platform iPad --framework SwiftUI --read --format json
python3 scripts/apple-guidance.py keyboard maximum "Dynamic Type" editor --platform iPhone --framework UIKit --read --format json
python3 scripts/apple-guidance.py document windows close restore key --platform Mac --framework AppKit --read --format json
~~~

The script was executed directly through its executable shebang in the recorded tests. It resolves its data index relative to its own path and needs no package installation.

## Handoff

[Exact public manifest](../../../../evidence/v08/apple-guidance-29/public-manifest.json) lists the four source deliverables and public evidence. [Source patch](../../../../evidence/v08/apple-guidance-29/apple-guidance.patch) includes the small platforms.md edit against the recorded baseline. Source files, query outputs and HTTP/source metadata are public; full Apple article snapshots are not distributed.

Root owns review, commit and publication. All invoked inspection and query processes completed and their output was drained.
