# Kanso 49 — reading surface, complete clipboard content, and portable child links

## Result

The integrated frontend was published at **2026-12-06 08:28:13 UTC** to [Kanso](https://kanso.learning-shelf.workers.dev/). Seven precise source changes preserve the actual application's concurrent search-state and property-control work.

The final replay used Chromium 159, the browser used by the preceding independent review. **All seven native notes and their relationships survived a complete browser restart and a native export/import into a genuinely empty workspace.** Both native rich clipboard content and ordinary `text/html` paste preserved the full copied text and the child-page block. The actual child-page navigation was exercised before and after the fresh-workspace transfer.

The previous independent **86/100** review remains attached to its reviewed version. [Independent daily55](../daily-cold-55/kanso-ui-verdict-sealed.md) sealed this integrated build at 90/100, daily adoption Yes and world-class Conditional. [Refinement59](../kanso-refinement-59/REPORT.md) implements its subsequent search and creation findings.

## What changed

| Observed issue | Implemented behavior | Evidence |
|---|---|---|
| Reading surface and navigation competed for attention | Light navigation, a clear active note index, one title and a continuous reading surface; secondary tools adapt to enlarged text | [Visual refinement 48](../kanso-refinement-48/) |
| Newly created canvas notes felt cramped | New notes begin at 360 × 516 with 20 px type and left/top alignment; existing native canvas records retain their values | Visual refinement 48 source and native comparisons |
| Pasting into an empty note introduced leading blank paragraphs | Replace the truly empty initial paragraph with parsed native blocks and place the caret at the actual end | [Matched Chromium 159 replay](03-matched-browser-replay.py) |
| Literal filenames and multilingual prose were altered by rich-editor paste rules | Preserve the complete literal input, punctuation, whitespace and paragraphs; retain the explicit rich-content path | [Final replay](11-native-links-roundtrip.py) |
| A pasted child-page label looked correct but pointed to the current page | Export a portable block wrapper with its real note ID and destination; parse it back as the native page-link block | [Portable link correction](09c-portable-external-page-links.py) |
| Concurrent actual-repo work changed while integration was being prepared | Re-read the actual files and merge only this change; preserve both the property control and SearchPanel state additions | [Integration evidence](../../../../evidence/v08/release-integration-49/kanso/source-integration.json) |

## What the final replay actually did

1. Started a blank, isolated application runtime and browser profile.
2. Imported the preceding reviewer's complete four-note native archive.
3. Read the complete original multilingual note at 1440 × 1000, 320 × 640, 390 × 480 and 200% text.
4. Copied the entire note and pasted it into a genuinely new note through the native clipboard path. Compared full text and the native child-page block.
5. Repeated the operation through the ordinary HTML clipboard path. Followed the pasted link and compared the destination's actual full title and body.
6. Created a further note from the complete original literal text, performed an actual middle-paragraph replacement and copied the whole result into an external plain-text field.
7. Closed and reopened the entire owned browser, exported the workspace, imported it into another empty workspace, closed and reopened that browser, and exported again.
8. Compared all seven notes recursively, including all native fields and relationships. Followed both pasted child links again after the transfer.

Only the native export timestamp and the explicitly recorded source origin changed between the final exported workspace files. The note records themselves were equal. The four original notes were retained in full.

[Final result and full comparisons](../../../../evidence/v08/release-integration-49/kanso/native-links-roundtrip/result.json) · [Replay source](11-native-links-roundtrip.py) · [Final desktop](../../../../evidence/v08/release-integration-49/kanso/native-links-roundtrip/final-desktop.jpg) · [Final short phone](../../../../evidence/v08/release-integration-49/kanso/native-links-roundtrip/final-390x480.jpg)

## Preserved failed attempts

The original failures remain available. Chromium 152 did not reproduce the leading-paragraph defect; Chromium 159 did, producing three extra leading newlines. An intermediate literal-paste fix still invoked unwanted rich-editor transformations. An earlier HTML serializer emitted an empty destination and a subsequent parser treated the child link as ordinary inline content. One early replay also reached an old cached bundle before a correct reload.

The successful fix was selected from these observations. The failed replay artifacts, original clipboard payloads, wrong destinations and initial prepared integration remain alongside the final result. No original note was shortened or rewritten to make the comparison pass.

[First integrated replay](08-integrated-native-replay.py) · [Failed native-link replay](10-final-native-links-replay.py) · [Earlier raw result](../../../../evidence/v08/release-integration-49/kanso/native-replay/result.json)

## Actual deployment

The actual application build completed successfully. Every JavaScript preload and stylesheet referenced by the served HTML returned HTTP 200 and matched the built bytes. The public phone entry loaded successfully. The existing container, process, start time, environment and mounts remained unchanged.

[Deployment record](../../../../evidence/v08/release-integration-49/kanso/deployment.json) · [Public browser observation](../../../../evidence/v08/release-integration-49/kanso/public-browser.json) · [Seven-file source patch](../../../../evidence/v08/release-integration-49/kanso/source.patch)

## Skill learning

The shipping Productive UI interaction reference now requires both native and ordinary HTML clipboard paths, full-original comparisons, actual internal-link destination checks, and repeating those checks after transfer into a fresh workspace. This follows the observed failure in which a readable label concealed a broken relationship.

Implementation reference: [BlockNote custom blocks — external HTML, parsing and parser priority](https://www.blocknotejs.org/docs/features/custom-schemas/custom-blocks).
