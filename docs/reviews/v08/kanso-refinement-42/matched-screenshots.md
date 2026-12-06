# Matched screenshot pairs — Kanso refinement 42

These two existing pairs use the same original canvas, viewport, fit-all view, closed menus, collapsed drawing tools, and standard text size. The image files are unmodified.

| Pair | Before | After |
|---|---|---|
| Narrow phone, 320 × 640 | `evidence/v08/kanso-refinement-42/before-02-phone-canvas.png` | `evidence/v08/kanso-refinement-42/v3-phone-canvas.png` |
| Short phone, 390 × 480 | `evidence/v08/kanso-refinement-42/before-03-short-canvas.png` | `evidence/v08/kanso-refinement-42/v3-short-canvas.png` |

## Provenance and state

Before is the captured actual-source baseline. After is the third mobile revision of the earlier candidate, captured before the final literal clipboard implementation. The two relevant files, `src/components/CanvasEditor.tsx` and `src/components/canvas-focus.css`, were compared directly: the earlier frozen `source-final` and the final `source-final-v2` versions are byte-for-byte equal. The earlier whole candidate remains rejected for its trailing-line-break paste failure; its Canvas revision is the same revision shipped in final-v2.

All four frames show note `17a39832-a059-4ffc-b875-30a62081bd43`, “北岸路線圖｜Route canvas・会場”, imported from `evidence/v08/kanso-refinement-42/inputs/original-workspace.zip`. Its complete native canvas content is equal in the original archive and the mobile checkpoint `native/final-before-workspace.json`. The baseline and mobile scripts both invoke “顯示全部內容” before the matched captures.

The after header shows a 3-device connection badge; the baseline has no count badge. That ambient difference also shortens the title ellipsis. The content, viewport, canvas framing, menu state, and drawing state match.

The before toolbar exposes icon-only controls. The after toolbar shows the zoom percentage and the drawing label within the existing row. It exposes the additional creation actions through the existing More menu. At 320 pixels, fit-all is 30%; at 390 pixels it is 37%.

Full absolute paths, the original snapshots and text, the source equality results, and the action-script paths are in `evidence/v08/kanso-refinement-42/matched-screenshot-pairs.json`.

## Narrow phone

| Before | After |
|---|---|
| ![Before, 320 by 640](../../../../evidence/v08/kanso-refinement-42/before-02-phone-canvas.png) | ![After, 320 by 640](../../../../evidence/v08/kanso-refinement-42/v3-phone-canvas.png) |

## Short phone

| Before | After |
|---|---|
| ![Before, 390 by 480](../../../../evidence/v08/kanso-refinement-42/before-03-short-canvas.png) | ![After, 390 by 480](../../../../evidence/v08/kanso-refinement-42/v3-short-canvas.png) |

The baseline filename frame and the final literal-paste frames have different scroll/state composition. The implementation report retains them as independent evidence alongside the complete text, real clipboard, and native comparisons.
