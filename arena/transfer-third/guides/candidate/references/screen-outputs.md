# Turn an operated screen into a native component and a walkthrough

Use this route when the delivery includes a React Native screen or a rendered product video. Start with the user's working state, its complete data and the actual assets. Keep one input manifest across the source screen, implementation and movie.

## Collect a concrete screen

For a connected Stitch project, read the available tool schemas and follow [Stitch workflow](stitch-workflow.md). The current official [React Native workflow](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-native/SKILL.md) and [Remotion workflow](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/remotion/SKILL.md) describe reading project screens, design files and downloaded assets. Use returned IDs and file paths. A v2 connection exposes canvas/project/file operations; a v1 connection exposes its actual screen/download operations. Inspect the live connection instead of assuming the same tool names across versions.

For an existing local app, operate its real form or saved state and use `captureDesign` from `scripts/capture-design.mjs`. Keep its HTML, PNG, DESIGN.md and capture report. `capture.json` includes the independent offline presentation comparison; `complete` requires exact captured values and operated state; bounds use the declared 0.001 CSS px precision, with raw subpixel differences retained in the report. Open the exported HTML in a fresh profile with offline mode enabled before the first file navigation. At the recorded viewport, DPR and scale, inspect text/images and compare complete form values, element/window scroll, focus, caret or selected range, native modal/popover state and backdrop. Read [capture behavior](stitch-workflow.md#capture-the-actual-state) for the fixed presentation replay and exact differences.

Write a small input manifest with:

- Source route or connected project/screen IDs, actual retrieval operations and viewport.
- Complete selected records and authored text. Preserve IDs and relationships required by the task.
- Semantic colors, type roles, spacing, image source/license and interaction states.
- The exact output being built, its persistence owner and the checks already executed.

Use descriptive source records. A local browser capture has a local source; record unexecuted provider operations as an empty list.

## Build the native screen

Extract a controlled React Native component. Use `View`, `Text`, `Image`, `Pressable`, `TextInput` and `ScrollView` with `StyleSheet.create`. Keep authored values and callbacks in props so the product supplies its existing persistence, navigation and import/export mechanisms. Keep browser DOM and localStorage adapters in a separate host.

Translate layout decisions, not CSS selectors. Preserve the primary object, readable type, selected state, task order and visual identity. Choose platform font families or bundle the licensed font. Accept React Native image sources so native callers can supply bundled assets. Keep input labels, visible focus where supported, accessibility roles and complete content. Let longer text wrap and screens scroll; compact secondary actions into existing toolbars.

Implement the task's complete states: initial, filled, invalid, saved, editing and transfer where those states belong to the product. A Save action must preserve the full authored values. Map local status to local persistence and remote status to an observed remote result.

Validate against the actual target:

1. Typecheck with the project's React Native version.
2. Operate the component with full multilingual data; edit in the middle, Undo/Redo, save and reopen.
3. Test the small phone and text enlargement without changing native control appearance.
4. Export and import the complete record through the host's actual controls.
5. For an iOS or Android deliverable, run the native app on its available simulator/device and record that runtime. A React Native Web host provides an executable web review of the same component; name that runtime in the evidence.

The worked [pickup-screen example](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/screen-handoff-86/README.md) includes a typed component, an isolated browser host, complete original data, real native-control edits, fresh-context transfer and a portable offline build.

## Render the walkthrough

Build the video from operated states and their actual screenshots or captured footage. Define the story through the user's task: choose an item, enter complete information, save and return to the result. Keep status copy consistent with the live product.

Use a Remotion composition with explicit width, height, frame rate and duration. Use `Sequence` or frame-based scene boundaries and `staticFile` for downloaded local assets. Preserve screenshot aspect ratio. For a screen taller than the video viewport, pan enough to show the deciding action or saved result; inspect the beginning and end of each scene.

Add motion only to direct attention. Keep captions short, give the user enough time to read and use real screen content. Ship the composition source and assets with the rendered movie.

Example CLI for an installed Remotion project:

```sh
npx remotion render video.tsx PickupWalkthrough walkthrough.mp4 --concurrency=2
```

Use the actual installed CLI's options and available browser. Record the command and exit status, then open the movie and verify duration, dimensions, playback and a late frame. Rendering progress alone does not close the playback check. The [official render reference](https://www.remotion.dev/docs/cli/render) documents current options.

## Return the complete handoff

Include the editable native component, its host integration contract, the exact input and licensed assets, an executable preview, the video source and rendered result, and concise reproduction steps. Keep before/after comparisons on the same original data and viewport. Attach actual runtime observations and remaining target-specific execution directly to the example.

The reference example preserves one complete book and a bilingual pickup note across source, component, reload and transfer. Its video is 720 × 1280 at 30 fps for 16 seconds. React Native typechecking, React Native Web interaction, portable offline HTML and MP4 playback have separate evidence. Remote Stitch, Android and iOS execution are listed independently in its execution record.
