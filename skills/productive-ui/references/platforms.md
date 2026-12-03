# Platforms: adapt the task to its device

## Establish the target

Identify the framework, supported OS or browser range, input devices, and window sizes from the project. Read the relevant current official documentation when adopting an unfamiliar control or capability.

Share task meaning across platforms. Adapt navigation, target size, density, and feedback to how people operate the device.

| Platform | Default direction | Exercise |
|---|---|---|
| Web | Semantic HTML, usable URLs and history, responsive layout | Reload, Back, keyboard, zoom, browser range |
| Desktop | Stable panes, menus, shortcuts, resizable windows | Focus, text selection, window resize, multiple windows |
| iOS/iPadOS | Familiar navigation, safe areas, Dynamic Type, platform controls | Back navigation, keyboard, larger text, split view |
| Android | System Back, window insets, adaptive panes, Material semantics | Back, rotation, font scale, keyboard, compact and expanded windows |
| Wear OS | One glance or short action, round-screen layout, rotary input | Edge clipping, scroll, touch, reconnect, completion feedback |

## Web and desktop

Use native links for navigation and buttons for actions. Preserve browser Back and a useful URL when users expect a shareable location. Keep ordinary selection, copying, and browser shortcuts intact.

Prefer established dialog and popover implementations. Inspect browser support before using a newer platform API. Native controls can remove custom code while preserving expected keyboard behavior.

In desktop wrappers, check actual window behavior and platform shortcuts. Keep application shortcuts out of editable fields unless they are familiar editing commands. Exercise window activation and native menus in the desktop runtime.

[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) provides current browser-oriented implementation guidance.

## Apple platforms

Use system text styles and colors where they fit, and accommodate Dynamic Type. The current HIG lists 44 × 44 pt as the default iOS/iPadOS control size. Use that comfortable default for important touch actions; inspect actual spacing and hit areas.

Keep top-level navigation stable and details reachable through familiar back behavior. Check safe-area handling, keyboard overlap, modal dismissal, and VoiceOver names in the actual implementation.

Sources: [Apple accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [typography](https://developer.apple.com/design/human-interface-guidelines/typography), [navigation](https://developer.apple.com/design/human-interface-guidelines/navigation-and-search).

## Android

Prefer the project's Material components and semantics. Compose guidance recommends at least 48 dp interaction targets; keep expanded hit areas from overlapping. Let layout adapt to available window size and posture rather than assuming every device is a portrait phone.

Keep system Back consistent with the task, preserve state across configuration changes, and apply insets to the actual scrolling and action regions. Test with the keyboard visible and increased font scale.

Sources: [Compose accessibility defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults), [adaptive apps](https://developer.android.com/develop/ui/compose/layouts/adaptive).

## Wear OS

Choose one short task per view. Put the most important value and action where a glance can find them. Use round-screen-aware components, keep labels clear of curved edges, and make lists work with touch and rotary scrolling.

Android recommends 48 dp targets, with some 40 dp exceptions on Wear OS; start with the larger target for frequent actions. Keep device connection, recording, and sync states accurate. After a phone or network interruption, show the real state and the next available action.

Test on the target watch or emulator for rotary behavior, screen shape, font scale, and app lifecycle. For physical keyboard, gesture, or sensor-dependent behavior, name the exact observed device in the evidence.

[Android: Wear OS accessibility](https://developer.android.com/training/wearables/accessibility).

## Report device evidence precisely

Use desktop viewport checks for layout, mobile browser contexts for responsive interaction, emulators for platform behavior, and physical devices for hardware-dependent flows. Keep each result attached to the device and action actually exercised.
