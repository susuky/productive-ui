# Platforms: route the task to the actual device

[Current web guidance](#retrieve-current-web-platform-guidance) · [Desktop](#desktop-keep-commands-attached-to-the-task) · [Apple](#apple-use-native-hierarchy-and-sizing) · [Android](#android-respond-to-the-current-window) · [Stack lookup](#query-the-implementation-stack)

## Identify the implementation target

Read the project manifest, runtime, supported browser or OS range, and available input surfaces. Start from the platform already in use. For a new product, infer the device from the requested routine and deployment environment. Choose a native capability when the task depends on it; use the project's supported web runtime for browser-delivered work.

Share task language and brand roles across platforms. Adapt navigation, layout, target geometry, and feedback to the available window and input.

| Target | Start with | Decisive replay |
|---|---|---|
| Browser | Semantic controls, existing router, responsive CSS | Deep link, Back, reload, keyboard, zoom |
| Chrome extension | [Extension surfaces, lifecycle and store preparation](chrome-extensions.md) | Actual toolbar/popup/panel entry, worker restart and continued saved work |
| Desktop app | Existing window framework, menus, shortcuts, stable panes | Resize, activate, switch windows, edit and save |
| iOS/iPadOS | System controls, navigation, safe areas, text styles | Back, modal dismissal, keyboard, larger text, multitasking |
| Android | Existing Material components, system Back, insets, adaptive layout | Back, rotation, font scale, keyboard, window resizing |
| Wear OS | Wear components, glanceable content, short actions | Round edges, rotary input, font size, recording or sync state |

## Web: preserve browser behavior

Use links with real destinations for navigation, including open-in-new-tab behavior; use buttons for actions and forms for submission. Keep shareable task state in the existing router. Push a destination that should be reached with Back; replace a repeated adjustment within the same location. Read [History API behavior](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API) for a custom router.

Prefer the project's accessible overlay primitives. If starting without one, inspect the native [dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) and supported browser range. Exercise actual focus, dismissal, and scroll behavior. Use [frontend-engineering.md](frontend-engineering.md) for state, requests, saving, and performance.

Choose layout changes where content stops fitting comfortably. A source list and editor can share a wide window; a narrow window gets one useful pane with a visible return route. Test the selected item through the transition, including an open keyboard and enlarged text.

## Retrieve current web-platform guidance

Before changing a browser primitive, translate the task into one capability and inspect the project's browser policy. Use the maintained [Modern Web Guidance CLI](https://github.com/GoogleChrome/modern-web-guidance#quickstart) as a project tool. Its current [package](https://github.com/GoogleChrome/modern-web-guidance/blob/main/package.json) requires Node 22+:

~~~sh
npm install --prefix .tools/modern-web-guidance --no-package-lock --ignore-scripts --no-audit --no-fund modern-web-guidance@latest
web_guidance=".tools/modern-web-guidance/node_modules/modern-web-guidance/skills/modern-web-guidance/modern-web.mjs"
node "$web_guidance" search "dismiss modal dialog"
node "$web_guidance" retrieve "ID_RETURNED_BY_SEARCH"
~~~

Choose the ID from its matching description. Use a short capability query; rephrase once if needed. Read the complete retrieved guide, including any output file it names. For an uncovered capability, read the relevant current specification, MDN or browser-engine documentation.

Apply the project's actual support range. With no custom policy, follow the guide's Baseline Widely available policy; inspect its prescribed fallback for newer features. Adapt the selected primitive through the existing framework and state owner. Replay its keyboard, dismissal, focus return and applicable reduced-motion behavior in the target browsers.

Keep one decision in the existing task note: **capability → source URL/date and tool version → supported browsers → chosen primitive or fallback → observed result**. Use the [accessibility pass](accessibility.md#finish-with-exercised-evidence) and [viewport pass](measure.md#inspect-the-changed-layout-across-widths) for the changed surface.

Use `node "$web_guidance" legacy-scan path/to/source --json` for an explicitly requested broad modernization scan. Inspect each finding's `keepWhen`/`dropWhen`, retrieve its guide, and retain justified compatibility code.

## Desktop: keep commands attached to the task

Use the runtime's normal menu and shortcut facilities. In Electron, [menu accelerators](https://www.electronjs.org/docs/latest/tutorial/keyboard-shortcuts) support local commands and `CommandOrControl` across operating systems. Put a shortcut beside its visible menu action. Scope application commands around focused editors so typing, copying, and undo remain predictable.

Keep resize handles, text selection, and window dragging distinct. Preserve the active document, useful pane sizes, and focus when another window becomes active. Test close behavior with an unsaved draft and an in-progress save using the product's established rules. Inspect menus and file interactions in the desktop runtime.

## Apple: use native hierarchy and sizing

For platform-, framework- and question-specific official rules, use [Apple guidance lookup and review](apple-guidance.md). Its CLI returns applicable conditions, concrete review actions and current Apple source reads for SwiftUI, UIKit and AppKit.

Use familiar top-level navigation and detail transitions. A sidebar can organize leading navigation in a wide layout; preserve its hierarchy when space becomes compact. Follow Apple's [sidebars guidance](https://developer.apple.com/design/human-interface-guidelines/sidebars).

Use system text roles and accommodate Dynamic Type through flexible layouts. Check long titles, wrapped field labels, and action reachability with larger text. See [Apple typography](https://developer.apple.com/design/human-interface-guidelines/typography).

Apple's current [accessibility guidance](https://developer.apple.com/design/human-interface-guidelines/accessibility) lists 44 × 44 pt as the default iOS/iPadOS control size. Start with that comfortable target for important touch actions and inspect spacing between neighbors. Check safe areas, software keyboard overlap, VoiceOver names, and focus after modal dismissal.

### Worked native flow: library → detail → edit

For a SwiftUI library, model selection by the record's stable ID. Use [NavigationSplitView](https://developer.apple.com/documentation/swiftui/navigationsplitview) with a selection-aware list and detail; it coordinates columns and collapses navigation for narrow sizes. Keep the draft with its record, separate from navigation selection. Put creation and occasional commands in the existing toolbar, and record-specific commands beside the record. Use a sheet for a bounded edit with the project's established save/cancel behavior; keep the reading journey in navigation.

Render the same selected record in a wide iPad or Mac window and compact iPhone layout. Enlarge text until title and field labels wrap. Open the keyboard, edit, fail the actual save, retry, dismiss and return. The record, draft, current selection and meaningful focus must remain consistent. For icon-only actions, provide a content/action name with [accessibilityLabel](https://developer.apple.com/documentation/swiftui/view/accessibilitylabel(_:)-1d7jv); use the control's existing trait for its role. Inspect the native rendering and VoiceOver route in the target runtime.

### Keep native writing visible

Type a long original note with the software keyboard open at the normal and largest supported accessibility text sizes. Capture immediately after typing and after the layout settles. The complete last line, native insertion point, selection and Save action should remain usable. Save, reopen and compare the stored note, then resume an unfinished draft after relaunch.

When an editor moves under the keyboard, inspect the actual scrolling owner and its container height. In the operated [Afterlight case](https://susuky.github.io/productive-ui/studies/plain-brief-native/), a Form cell expanded around the editor at the largest text size; replacing that owner with a bounded ScrollView and VStack kept the native editor above the keyboard. Preserve system text roles and the user's selection while correcting the container. A temporary read-only native geometry probe can resolve a screenshot's ambiguous clipping; keep diagnostics outside the normal product flow.

## Android: respond to the current window

Use the existing Material components and semantics. Android's [Compose defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults) recommend 48 dp touch targets. Reserve layout space for expanded hit areas so neighboring controls remain distinct.

Derive pane structure from available width and height using the project's adaptive APIs. Android's [window size classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes) describe available app space; resizing, split screen, or folding can change that space during use. A short landscape window may need a different composition from a tall window of the same width.

Apply insets to the actual scroll and action regions. Use system Back consistently with the current hierarchy. Preserve selected objects and drafts across configuration changes through the existing state mechanism. Exercise rotation or resizing while editing, then save and return.

### Worked adaptive flow: list → selected record

Use the project's supported [NavigableListDetailPaneScaffold](https://developer.android.com/develop/ui/compose/layouts/adaptive/list-detail) when it already uses Material adaptive navigation. Keep selected identity in its navigator, and draft content in the established state owner. Use a saveable content key as the documented API requires. The scaffold adapts list/detail presentation and provides navigation; retain the user's working state as the available window changes.

Choose Back behavior deliberately: returning to the list fits a selection task; stepping through prior records fits a history task. Exercise two record selections, a window resize, system Back, editing and recreation. Inspect the current installed library's API before changing dependencies. Test font scale, TalkBack order, and a keyboard-covered form in the native runtime.

## Wear OS: finish one short action

Choose a single glance or brief decision. Put its value and completion action where the screen shape leaves usable space. Use Wear components, short labels, and rotary scrolling for relevant lists. Keep recording, connection, and sync state faithful to the underlying service.

[Wear OS accessibility guidance](https://developer.android.com/training/wearables/accessibility) recommends 48 dp touch targets, with 40 dp allowed in some watch situations. Check both touch and TalkBack, larger fonts, first/last list items, and curved edges. Use the target watch or emulator for rotary behavior and lifecycle.

## Worked route and device evidence

For a reading app that already ships on web, improve its browser flow first: preserve the source URL, selection, note draft, and return position. Build a two-pane reading view only at widths that support its reading measure; use source → reader navigation on narrow screens. Replay citation lookup and note saving on both.

Attach evidence to the surface exercised: browser viewport for layout, mobile browser for touch interaction, emulator for platform navigation, and physical device for hardware-dependent behavior. Report the exact device and task for those claims.


## Query the implementation stack

Read the project's actual SDK/runtime, then bind that platform while looking up its task:

~~~sh
python3 scripts/design-catalog.py search "focus keyboard navigation" --kind stack --stack winui
python3 scripts/design-catalog.py search winui "focus keyboard navigation" --kind stack
python3 scripts/design-catalog.py search "Windows App SDK keyboard focus" --kind stack
python3 scripts/design-catalog.py search "OpenJFX table focus" --kind stack --version 21
~~~

An explicit `--stack` ID or recognized name constrains the result before task ranking. A framework named in the query also binds it. `WinUI 3` and `Windows App SDK` resolve to WinUI; `Windows Presentation Foundation` resolves to WPF; `Avalonia UI` and `OpenJFX` retain their own platform routes. A longer framework name such as React Native takes precedence over its embedded React word. Use `--stack react` when “native dialog” describes a browser control in a React project. An unknown explicit stack produces an error; unmatched task words remain visible in the result.

When a query deliberately names two frameworks, inspect both returned routes. Generic words such as “Windows” leave framework choice open. `--version` selects versioned JavaFX and React Native documentation when one platform is bound. Keep the current installed-version check with every source read.

For WinUI keyboard work, read the returned Microsoft keyboard, dialog and back-navigation references. Operate Tab/Shift+Tab order and the relevant AccessKey commands. Use `ContentDialog` with the correct `XamlRoot`, inspect initial/default-button focus and dismissal, and wire the actual `NavigationView.BackRequested`/Frame back-stack behavior. Exercise the controls in the project's native runtime. The catalog returns those concrete Windows routes instead of allowing general keyboard words to outrank the explicit platform.
