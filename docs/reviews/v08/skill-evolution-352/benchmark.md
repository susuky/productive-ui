# Same-input benchmark and first failures

The actual 345 minimal HTML and 343 material-preview/C resources were copied into `fixtures/`. The exact 313- and 754-character input notes retain leading/trailing newlines and multilingual content. Frozen 342 and the candidate receive the same visible control actions, values and viewport. Every source and recipient has a separate fresh profile. The recipient is offline before its first file navigation.

| Capture case | Frozen 342 | Final 352 |
|---|---|---|
| minimal345-320-after | 7 differing fields; complete | 0 differing fields; complete |
| minimal345-1440-after | 7 differing fields; complete | 0 differing fields; complete |
| atlas343-1440-after | 10 differing fields; complete | 0 differing fields; complete |
| atlas343-320-after | 12 differing fields; complete | 0 differing fields; complete |
| atlas343-normal-1440-after | Adjacent after case | 0 differing fields; complete |
| atlas343-normal-320-after | Adjacent after case | 0 differing fields; complete |
| minimal345-range-320-after | Adjacent after case | 0 differing fields; complete |

[Original same-input results](../../../../evidence/v08/skill-evolution-352/first/capture-summary.json) and [final results](../../../../evidence/v08/skill-evolution-352/verified/capture-summary.json) retain full observations. The final seven cases have exact complete values, geometry, scroll, selection, modal/backdrop and focus; unchanged sources; offline recipients; no external network requests; and only inert JSON plus fixed presentation replay. The internal comparison additionally checks every surviving element.

## Preserved first failures

- 345 before: full value retained; scrollTop 491 → 0, caret 313 → 0, modal true → false, backdrop 0.5 → transparent. The tool falsely reported complete.
- 343 before: desktop scroll 259 → 0, caret 754 → 0, missing modal/backdrop/focus and 1/64 px geometry changes. At 320 px, window scroll 337 → 0 and textarea scroll 617 → 0. The tool reported complete.
- Candidate first: presentation state restored, but new exact verification correctly returned partial for CSSOM's shortened pixel dimensions. `first`, `second`, `third` and `fourth` preserve those precise differences. Final code retains sampled dimensions and compares exactly.
- Extra normal case: a closed dialog's backdrop CSS was omitted. `final` preserves it; the code now captures that pseudo-style.
- Source check: a full-page mobile screenshot changed window scroll 337 → 322. `final2` records it. The helper restores source scroll; `final3` and `verified` have unchanged sources.
- Motion before: repeated arrival resets opacity 0.903365 → 0 and y 0.579812 → 6. Reorder reversal jumps x 266.87481689453125 → 292 (25.12518310546875 px). After retains exact arrival values and x; jump 0 px.
- Demo first: inherited body typography flattened display/prose contrast. First images remain in `demo-first`; final CSS applies the real display role.
- Demo observer correction: DOMMatrix parses a translate list with float rounding (520.4099731445312) while computed matrix text says 520.41. `demo-final` and `demo-verified` preserve that failed assertion. The final observer compares all serialized CSS numeric values directly and checks the full latest note plus zero remaining animations. Product code did not change for this observer correction.

## Platform retrieval

`search winui "focus keyboard navigation" --kind stack` returns SwiftUI/JavaFX/Avalonia before and WinUI after. Fourteen cases cover explicit `--stack`, WinUI 3, Windows App SDK, WPF, Avalonia, OpenJFX/21, React Native/0.88, React with a native browser dialog, Next.js, an intentional comparison, an unsupported target, unchanged generic style output and generic Windows wording. [Raw CLI cases](../../../../evidence/v08/skill-evolution-352/catalog/summary.json).

## Operated production example

The same `demo/input.json` drives chart/ledger at 1440 × 900 and 320 × 844, plus a fresh reduced-motion phone case. Each operates all complete notes, edits one, saves, reloads, reopens, dismisses with Escape and downloads real JSON. Full exports match the intended object. Focus returns to Edit. All five have no axe violations, horizontal overflow, page errors or failed requests.

The desktop chart retargets morning → evening → noon, records identical before/start transforms, inspects 0.1 playback speed and switches reduced motion mid-flight. The selected full note and committed endpoint remain current. [Complete motion/demo observations](../../../../evidence/v08/skill-evolution-352/demo-complete/summary.json).

## Actual gates

- `capture-verified-process.log`: exit 0, seven exact cases.
- `catalog-final-process.log`: exit 0, fourteen cases.
- `demo-complete-process.log`: final process outcome recorded in cleanup.
- `package-check.json`: complete 60-file package, changed-script syntax and all owned relative links.
- `repo-check-first.log`: exit 1, all 252 messages in the earlier frozen 345 upstream-source collection; no 352 message. Prior files remain unchanged.

The builder inspected the acquired preview, two composition screenshots, empty/loaded/active desktop and phone states, and source/recipient capture images. Separate viewport screenshots show the actual scrolled state beside the full-document images. These are builder observations; independent adoption follows integration.
