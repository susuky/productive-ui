# Named versions for the Markdown Editor

I use this editor to revise a release announcement. I want to keep the copy my team approved, try a rewrite, see exactly what changed and take the draft and its versions to another computer.

Extend the supplied application at `site/index.html`, starting from the full upstream copy in `input/app/`. Keep its existing CodeMirror editor, live preview, file opening, Browser Save, sharing, display modes, spell check and Markdown and HTML downloads working. Keep the writing space usable on desktop and on short phones as narrow as 320 CSS pixels. The new workflow should work locally in the browser.

- Let me save the current Markdown as a named version. Each save creates a separate snapshot, even when I reuse a name. I need to tell those versions apart and choose either of them. Later edits leave saved text intact.
- Let me compare any version with my current draft. Show which lines were removed and added, and make it clear when the texts match. Looking at a comparison leaves my draft untouched.
- Let me restore a version into the editor. The live preview and page title should follow it. One normal editor Undo should bring back the exact draft I was working on.
- Keep one version list in this browser across reloads. Browser Save still controls which draft opens on a normal reload. Saving or restoring a version leaves that browser-saved draft alone.
- Let me download the current draft and all versions together as a UTF-8 JSON file, and open that file in another browser. Tell me what will be replaced and let me cancel. Accepting replaces the current editor text and the version list. Browser Save stays separate. Canceling or opening an invalid file leaves my work intact.

## Transfer file

Use this shape with versions in creation order, oldest first. Each version has a stable, unique, nonempty string `id`, a nonblank string `name` and its Markdown `text`. Preserve IDs on transfer. Keep all Markdown exactly as it appears in the editor, including blank lines, trailing spaces and a final newline if present.

```json
{
  "draft": "# Release notes\n\nShipping on Friday.\n",
  "versions": [
    { "id": "v1", "name": "Approved", "text": "# Release notes\n\nShipping on Thursday.\n" }
  ]
}
```
