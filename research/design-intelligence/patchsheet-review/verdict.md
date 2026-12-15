# Patchsheet independent verdict

**The crew can make, undo, reopen and export the requested changes. Revise keyboard visibility, scope feedback and stability before adopting the interaction as a reference.** The group selection and exception workflow is worth testing in an unfamiliar domain.

This judgment was recorded from the [brief](../patchsheet/request.txt), supplied input rows and [rendered entry](../patchsheet/index.html), before reading implementation logic, author replay or design conclusions. The reviewed product stayed read-only.

## What the crew could do

I ran independent Playwright journeys in Chromium 159.0.8154.6 at 1440 × 900, 390 × 640 and 320 × 480. The small viewports used Chromium mobile and touch emulation. I used real taps, clicks, Tab, Shift+Tab, Space, Enter, arrows and the native select controls. I doubled the root text size from 16 to 32 CSS px at the same viewports. Each journey used a temporary loopback server and a clean browser context. No app data was injected.

- Night Relay's V7 control selected 03, 07, 10 and 12, leaving V7 S at 11 alone. I exempted 12, changed the remaining three to V7 S, accidentally changed 06 and undid it. I switched to Low Tide, changed C8 to M57 on 07 and 08 while retaining Cello on 05, reloaded, then returned to Night Relay. Both saved sets were correct.
- Keyboard-only runs removed 08 from M57 after choosing V7, then applied to 02 and 09. Low Tide's 05, 07 and 08 changed separately. Undo on Night Relay restored its original 12 rows and preserved Low Tide. A separate mixed selection included a row already at the destination. Five selected produced four changes. Undo remained available after reload.
- I parsed 15 actual CSV downloads covering 156 data rows. Every field matched the original stage, artist, set time, two-digit channel, source, expected microphone and stand. This includes the untouched second set, exceptions, both reopened sets, keyboard and doubled-text runs. The two mixed-selection downloads are outside this count.
- The desktop view exposes all 12 rows at once. The microphone shapes, names, counts and checked rows make exact matches easy to distinguish. Normal-size selection kept the first Night Relay row at y = 266, 316 and 315 px respectively. The short view keeps Apply reachable while scrolling at ordinary text size.

## Observed interaction gaps

1. **A focused channel is hidden under the toolbar.** At 320 × 480 or 390 × 640, use Tab to reach M57, Space to select, choose V7 with the keyboard, Tab to Guitar L (08), Space to exempt it, then Shift+Tab seven times to Kick (01). The sticky toolbar ends at y = 57. The focused checkbox spans y = 36–60 or 42–66, and its center hits the toolbar at both sizes. The source name is obscured, leaving only part of the focus outline. Space can change a channel the operator cannot identify. Keep the focused checkbox and its source fully in view on backward navigation.
2. **Selection can hide the row needed for review.** At 320 × 480 with 200% text, scroll until M57 and the first two inputs are visible, then tap M57. Clear appears and New mic moves to another line. With scroll unchanged at 475 px the first row moves from y = 285 to 354. The selected Snare row moves below the readable area. The document positions change from 760 to 829 px. The same operation at 390 px leaves the document position unchanged. Keep the control area stable so the selected rows remain readable. Separately, on desktop, changing all three Low Tide C8 inputs to M57 removes the C8 control and shifts the first row from 311 to 268 px. Undo moves it back.
3. **A count can lose its referents.** Select C8, exempt 04, add 12 and choose D4 on desktop. Shrink to 320 × 480. The tool shows “2 selected” and “Apply 2” with only 01–03 readable. Neither 05 nor 12 is visible. On a fresh Low Tide list, selecting C8 also leaves every selected row (05, 07, 08) offscreen at 320. At the bottom of Night Relay, the sticky bar shows a count and destination while the artist and original group are offscreen. After a mistaken change on 06, Undo returns to the top and says “Restored 1 input” without identifying 06 or its microphone. Provide a compact way to see the affected channels at the point of action and the restored result. Do not add a permanent second toolbar.

## Evidence

The independent run directory is `.artifacts/design-intelligence-independent/patchsheet/` at the repository root. The focused scripts are `phone.cjs`, `keys.cjs`, `zoom.cjs`, `edges.cjs` and `focus.cjs`. Run them with Node from the repository root, then run `python3 .artifacts/design-intelligence-independent/patchsheet/compare.py`. Each script closes its browser and server. Matching JSON includes DOM observations and downloaded content. The local evidence includes:

- `focus-320-x1-Shift+Tab-01-28.png` and `focus-390-x1-Shift+Tab-01-28.png`
- `touch-320-x2-before.png` and `touch-320-x2-after.png`
- `1440-edge-low-selected.png`, `1440-edge-low-applied.png`, `320-mixed.png`, `320-except12.png` and `320-undo.png`

For a transfer test, keep the same task pressure in an unfamiliar domain with similar names, one protected exception and disjoint rows. Check whether the operator can identify specific targets before applying and after undo, with a small viewport and backward keyboard navigation. These observations support testing that hypothesis. They do not establish cross-domain benefit.

