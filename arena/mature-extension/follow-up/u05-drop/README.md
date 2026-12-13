# Keep the draft when a file drop is cancelled

The original u05 extension handled JSON imports after CodeMirror had already received the file drop. Cancelling a valid import or dismissing an invalid file left its raw text in the draft. One native Undo restored the entire earlier workspace. The original Open-button path preserved the workspace.

The separate correction handles file drops during capture and leaves drops without files to the editor. Original first submissions and anonymous judgments remain unchanged.

[Original source](../../firsts/u05/site/) · [Corrected source](site/) · [Patch](changes.patch) · [Before/after observations](checks-first.json) · [Neighboring actions](neighbors-fixed/checks.json) · [First test adapter correction](adapter.md)

Two independent drag delivery methods reproduced the original problem. The correction preserved the whole workspace for all eight button/drop cancellation and rejection checks. Valid imports, Markdown files, plain-text drops, native Undo and the original Browser Save reload were also exercised before and after. Fresh independent acceptance is recorded separately when complete.

Run from the repository root, using a new output name each time:

```sh
node arena/mature-extension/follow-up/u05-drop/replay.cjs before-replay-dom
node arena/mature-extension/follow-up/u05-drop/replay.cjs after-replay-dom
node arena/mature-extension/follow-up/u05-drop/replay.cjs after-replay-cdp
node arena/mature-extension/follow-up/u05-drop/neighbors.cjs neighbors-replayed
```

The scripts use the preserved original, corrected site, frozen inputs and real downloads. Existing observed outputs stay in their named directories.

The subsequent [independent local review](https://github.com/susuky/productive-ui/tree/main/research/publication/joint-release/repairs-independent) covers the ready-state, cancelled-drop and coordinate-overlay fixes with first observations, native outputs and replay scripts. Deployed verification follows this checkpoint.
