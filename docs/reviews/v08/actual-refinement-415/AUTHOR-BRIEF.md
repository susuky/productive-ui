# Kanso refinement 415

Role: author. The earlier cold product and Skill verdicts in `kanso-cold-410` remain sealed, including their original scores and failures. This work produces a candidate for a fresh reviewer; it assigns no new independent grade.

## Goal and working material

The ordinary user's request is to improve the daily work-notes app with agent-chosen design, while retaining complete notes, attachments, history and drafts and continuing normal work. The base is the actual 406 source, with the four disjoint 409 changes: native alias relation picker, server alias normalization and narrow toolbar. The Vite cache remains `.vite-cache`.

Input: `evidence/v08/actual-refinement-415/input-native-410.zip`, copied from the sealed 410 final export (904680 bytes). It contains the full 39-note, 151-version, 25-attachment workspace and retained draft. The title and body used in the comparison are the complete existing `河岸修繕工作坊｜十二月計畫`; no body is shortened to fit a presentation.

## Baseline before edits

`03` through `06` screenshots capture desktop 1440×900 and 390/320×844 reading and active editing, from the actual 406 runtime after native import. `07` and `08` capture the 390×600 draft and formatting states. The initial draft Save bounds were x280.78 y598.23, width72.81 height32.81, beyond a 600px viewport. One attempt to use the mobile dock's exact `草稿` name during active editing timed out; the existing keyboard command opened the same draft. Both attempts remain in operations.jsonl.

## Composition candidates

A — index and document: retain the actual note list beside the current document, use a stronger sans title and denser index hierarchy, and preserve a single writing column on phones.

B — title as page margin: align the full document body with a persistent typographic title in the left page margin on wide writing surfaces. Phone composition returns to one column with a serif heading and full editing tools. This changes the title/body relationship, line measure and reading start, rather than only applying another palette.

Capture both candidates at the same full-content desktop and 390/320 reading and active-editing states. Select after looking at the painted app. Keep the rejected prototype and reasons.

## References actually inspected

- Bear Web's official populated workspace screenshot: https://bear.app/faq/bear-web/ and https://bear.app/faq/images/bearweb_overview.jpg. The visual anchor is its meaningful three-column hierarchy: navigation, document index and continuous document. Inspecting the screenshot makes the selected item/document relationship assessable. It is stored only as review evidence, not shipped as a product asset.
- Bear's editor guide: https://bear.app/faq/how-to-use-bears-editor/ — formatting in the current note, with content, linked notes and attachments kept together.
- Obsidian's official sidebar guide: https://help.obsidian.md/User+interface/Sidebar — desktop panes can remain visible beside the editor while smaller devices collapse the sidebar.

## Focused acceptance work

1. The retained draft's Save, notebook destination and attachment remain reachable at 390×600 without first searching for an offscreen footer.
2. Opening formatting tools preserves a visible selected text line and applies formatting to that selection.
3. Search-result dates use the selected app locale.
4. The merged alias relation picker and 320 toolbar work through UI.
5. Continue a substantive full-length work note, reload it, export the full native workspace, and compare prior records, versions, attachment bytes and draft directly. Reuse the sealed broad native migration evidence; do not repeat the earlier two-recipient audit.

Runtime ownership: task 26806349e0744a81a9bf81e46290a38a; single managed controller 7a09e80e426e40dda37ec84e1002a4b9; X415; ports 28100–28119. All new source, scripts, evidence and temporary state stay under this round's two directories. Formal Kanso and Atlas repositories are read-only.
