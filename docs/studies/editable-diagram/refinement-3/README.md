# Editable document-reader diagram — refinement 3

[繁體中文](README.zh-TW.md)

**Candidate:** http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/  
**Frozen refinement 2:** http://127.0.0.1:5840/studies/editable-diagram/refinement-2/output/

This candidate identifies repeated service instances and provides a compact route from native download to official Excalidraw. Its SVG, native file, responsive page and real editor save/reopen were operated.

## Changes

The existing second-section heading reads **“02   Ask & cite · same API, web app & index”**. The explanation travels with the exported diagram. The Requests edge into the ingestion API now belongs to Upload; selecting Ask fades it with the ingestion API.

The existing **Excalidraw** header entry opens a native details menu containing **Download file** and **Open editor ↗**. The latter opens https://excalidraw.com/ in a new tab. Escape closes the menu and returns focus; clicking outside closes it. Enlarged text wraps within the viewport.

The diagram retains **79 native elements, 14 node instances, 14 arrows and 14 bound arrow labels**. [source.patch](source.patch) records the two source changes and the measured heading width, 507.25390625 px at 26 px Arial before the existing 0.65 native scale. The existing composition remains in use.

## Download and maintain

- [SVG for a README](output/document-reader.svg)
- [Editable Excalidraw file](output/document-reader.excalidraw)
- [Architecture data](output/architecture.json)
- [Preview](output/index.html)

Use the Excalidraw menu to download and open the editor. In the official editor, open the file, edit, then save a native file for the next session.

Verification used that actual download and the official file-picker and Save to file workflow. **Worker → PDF extractor** was edited through the native text UI. **Google** was dragged **80 px right and 20 px up**, with grouped labels and attached authentication connection. The saved file was reopened in a fresh browser context.

| Artifact | Actual result |
| --- | --- |
| SVG download | **19,336 bytes**, 1000 × 1180 |
| Native download | **77,682 bytes**, 79 elements |
| Actual edited Save to file download | **85,054 bytes**, 79 elements |
| Fresh-context reopen | New text, moved Google group and connections preserved |

The official editor normalized legacy binding fields during import/save. [native-roundtrip-changes.json](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/native-roundtrip-changes.json) retains element-level changes.

| Native step | Evidence |
| --- | --- |
| Header handoff | [Both actions](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/handoff-download-then-editor.png) |
| Open actual native download | [Imported](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/native-imported.png) |
| Change text and move component | [Edited](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/native-edited.png) |
| Save and fresh-context reopen | [Reopened](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/native-reopened.png) |
| Saved editable artifact | [native-edited.excalidraw](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/native-edited.excalidraw) |

## README and responsive evidence

Actual SVG downloads were embedded by relative image links at **680 px**, in matched **900 × 1100** browser viewports. Both loaded with natural width 1000 px.

| Frozen refinement 2 | Candidate refinement 3 |
| --- | --- |
| [README before](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/readme-680-before.png) | [README after](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/readme-680-after.png) |

The Ask state is recorded in [desktop-ask.png](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/desktop-ask.png).

The page was operated at **390 × 844, 320 × 568 and 390 × 480**, normally and with true 2× text. All current computed font sizes, including html, were snapshotted before mutation, then each original absolute px value was doubled. No page zoom was used.

At 2×, the summary measured **163.72 × 57 px**, and each menu link **207.66 × 63 px**. All had 25/25 reachable samples and no horizontal document overflow. Each mobile case actually downloaded SVG and native. The 320 px case also followed Open editor to the official site.

Desktop keyboard operation completed: Enter opens; the first and second Tab reach Download file and Open editor; Escape closes and restores summary focus; outside click closes. [keyboard-results.json](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/keyboard-results.json) records this.

Mobile records: [390 × 844](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/390x844-results.json), [320 × 568](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/320x568-results.json), [390 × 480](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/390x480-results.json).

## Rebuild

From the repository root:

    python3 docs/studies/editable-diagram/refinement-3/source/build-diagram.py

The generator reads [composition.py](source/composition.py) and [native-text-metrics.json](output/native-text-metrics.json), then writes the static preview, SVG, native file and architecture data. No layout engine was added.

Python compilation and the preview JavaScript's node --check passed. [syntax-and-health.json](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/editable-diagram-refinement-3/syntax-and-health.json) records these checks and HTTP responses.

## Status

**Ready for a fresh independent review.** This feedback-informed candidate receives no new score. Refinement 2 stays frozen at **96/100**, with a positive world-class judgment for the operated architecture explanation, README and native maintenance scope.

[provenance.json](provenance.json) records origin and official-editor operation; [verification.json](verification.json) indexes completed tasks.
