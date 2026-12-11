# A working screen, a native component and a real walkthrough

[Open the React Native Web screen](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/demo) · [Watch the walkthrough](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/walkthrough.mp4) · [Inspect the complete handoff](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86)

The source is an actually operated [頁邊 bookshop refinement3](../../../studies/plain-brief-bookshop/refinement-3/) pickup flow. One complete book and a four-field bilingual pickup note travel into a controlled React Native screen. The user can edit, save, reopen, export and import the full record. The browser preview uses the same native component through React Native Web.

## Files

| File | Use |
|---|---|
| [PickupScreen.tsx](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/PickupScreen.tsx) | Controlled React Native screen: native primitives, StyleSheet, complete data and callbacks. |
| [WebHarness.tsx](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/WebHarness.tsx) | Executable browser host with local persistence, JSON import and export. |
| [inputs.json](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/inputs.json) | Original complete book, draft, observed source and semantic palette. |
| [source-capture/](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/source-capture) | Actual filled source screen, embedded HTML, DESIGN.md and offline value comparison. |
| [demo/](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/demo) | Portable compiled preview. Open index.html directly while offline. |
| [video.tsx](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/video.tsx) | Editable Remotion composition using four actual operated screens. |
| [walkthrough.mp4](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/walkthrough.mp4) | 720 × 1280, 30 fps, 16 seconds; rendered and actually played. |
| [execution.json](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/execution.json) | Exact executed targets, commands and results. |

The host owns persistence. A native product imports PickupScreen and supplies its existing storage, navigation, transfer callbacks and bundled image source. The component's cover prop accepts React Native ImageSourcePropType.

## What was executed

| Target | Observation |
|---|---|
| Original web app | A real book selection, complete form entry and reservation save; full original browser state retained. |
| React Native 0.88.1 | Typecheck of the native component and host completed with exit0. |
| React Native Web 0.21.4 | Real input, middle edit, native keyboard Undo/Redo, save, reload, complete JSON export and fresh-context import. |
| Small phones | 390 × 844 and 320 × 568, editing and saved states, normal and true2× text: 8/8 checks pass. Root font16px; all non-root text including controls doubled; native appearance unchanged. |
| Portable HTML | Entire browser context offline before first file navigation; imported record, reload and complete re-export match. Cover image loads locally. |
| Remotion 4.0.548 | Actual render exit0; MP4 duration16s, video dimensions720 × 1280, playback observed and late frame opened. |
| Stitch remote operations | Empty operation list; this example's input is the operated local source. |
| Android / iOS runtime | Not executed in this environment. |

Full evidence is under [evidence/v08/screen-handoff-86](https://github.com/susuky/productive-ui/tree/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/screen-handoff-86). The original and edited records are separate. Middle-edit and Undo/Redo checks compare the complete string. Transfer compares the complete saved record, including the original book's descriptive fields.

## Reproduce

From this directory:

```sh
npm install
npm run check
npm run build
npx remotion render video.tsx PickupWalkthrough walkthrough.mp4 --public-dir video-assets --concurrency=2
```

The committed package pins the versions actually used. The source capture and browser verification scripts use the project preview at port19544 and the recorded Chromium executable; adjust these two local environment paths when replaying elsewhere. The reusable capture helper lives in the installed skill.

To use the compiled preview, open demo/index.html. Import the provided original/edited JSON from the evidence directory, edit any field and save. Export preserves the complete record. Every action stays in that browser unless you explicitly import its file elsewhere.

## Source and assets

The book-cover artwork and screen layout come from this project's original 頁邊 example. The display font is bundled with its [SIL Open Font License](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/screen-handoff-86/FONT-LICENSE.txt). The movie uses screenshots of the actual local source and the actual native-component browser host. Source palettes and selected content are recorded in inputs.json. No provider screen ID or native-device result is fabricated.

Workflow reference: [Screen outputs](../../../../skills/productive-ui/references/screen-outputs.md).
