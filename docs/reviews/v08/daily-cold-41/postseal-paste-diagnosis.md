# Post-seal paste diagnosis

This investigation started after the original rubric, UI verdict and raw review report were written. The original 93.5 / 89.5 scores are unchanged.

## Observed failure

Actual ClipboardItem types: **text/plain only**. A real Ctrl+V paste of the complete supplied 2,921-character document produces 2,919 editor characters. Original offsets 847 and 858 are the deleted underscore characters in **市場入口_2026-12-12_雨棚下的對話**. The date acquires italic styling. The second reproduction's complete text is identical to the first paste output.

Evidence: `kanso-paste-clipboard-mime-full.json`, `kanso-paste-original-full.txt`, `kanso-editor-after-paste.txt`, `kanso-paste-reproduction-full-after.txt`, `kanso-45-paste-filename-altered.png`, and `native/kanso-paste-reproduction.zip`.

## Exact entry and cause

Frozen source: `.artifacts/kanso-refinement-40/source-final/src/components/BlockEditor.tsx`, line 752:

```ts
pasteHandler: ({ editor, event, defaultPasteHandler }) =>
  pasteEditorFiles(editor, event) ||
  pasteMath(editor, event) ||
  defaultPasteHandler(),
```

The first branch returns false without clipboard files. The second returns false when the entire text is not a recognized standalone math formula. This complete prose document reaches BlockNote's default handler.

Installed dependency: **@blocknote/core 0.57.0**. Its types at `types/src/editor/BlockNoteEditor.d.ts`, lines 153–164, declare these defaults:

- `prioritizeMarkdownOverHTML: true`
- `plainTextAsMarkdown: true`

The installed implementation at `dist/src-DksfoQmN.js`, under the source marker `src/api/clipboard/fromClipboard/pasteExtension.ts`, dispatches text/plain to `editor.pasteMarkdown()` when that default is true. Its final false branch uses `editor.pasteText()`. Explicit blocknote/html, text/markdown, files and HTML have their own branches.

## Smallest repair

Change only the fallback call:

```ts
defaultPasteHandler({
  plainTextAsMarkdown: false,
  prioritizeMarkdownOverHTML: false,
})
```

The second option prevents Markdown detection from preempting the literal-text choice for other Markdown-looking plain text. Existing file and standalone-math branches remain. Explicit text/markdown still invokes Markdown handling; real HTML retains the HTML path.

No product source was edited by this reviewer.

## Acceptance case

Use the complete original input, not only the short filename. Record text/plain MIME, Ctrl+V into an empty document, and compare every editor character with the original. Then reopen, export, import into an empty workspace and compare the full document, block identities and relationships. Keep separate cases for actual HTML, text/markdown, attached files and the existing standalone math behavior to check the changed fallback boundary.

Raw source/API/implementation excerpts are in the evidence directory as `postseal-*`.
