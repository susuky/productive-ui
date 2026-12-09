from pathlib import Path
import shutil
root=Path(__file__).resolve().parent
after=root/'after'
shutil.copyfile(root.parents[3]/'.artifacts/skill-evolution-352/motion-guide.md',after/'references/motion.md')
p=after/'references/brand-production.md';s=p.read_text()
start=s.index('## Give brand work a complete finish')
end=s.index('## Materialize a coherent product system',start)
s=s[:start]+"""## Compose the first useful frame from the working object

Start with the complete source material: exact records, dates, units, authored notes, photographs or offers, plus the action that changes or delivers them. Choose one relationship that belongs to that material. A harbour log can make the day's observations a plotted line on a ruled sheet; a collection can let actual objects establish scale and rhythm; a reading product can make the typography and annotation its main image. Keep that relationship recognizable in empty, loaded and active work.

Write the first screen's content before decorating it. Give the principal object most of the useful area, put its deciding values beside it, and attach its correction to the selected object. A brand name, one strong type relationship and an intentional surface can establish identity without a descriptive banner. Use the existing header for secondary actions.

The [Tide room study](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-352/README.md) is a complete small example. It acquires Hallmark's actual Almanac reference, preview, tokens and MIT license through this route:

~~~sh
python3 scripts/design-catalog.py theme --id almanac --out project/design-sources/almanac
python3 scripts/design-catalog.py materialize --style field-notes \\
  --intent project/design.intent.json --out project/public/brand
~~~

The original input contains three observations with times, measured water levels, observers and full bilingual notes. The first composition gives the day's chart the large pale sheet and places the selected reading beside it. The second gives a vertical observation ledger priority, with the chart below. Both retain every value and paragraph at the same desktop and 320 px viewports. Choose by the product's purpose: the chart makes the day's shape and moving selection immediately visible; the ledger gives repeated record scanning more space.

Carry the acquired material's relationships into production: cool paper, a lighter working sheet, dark ink, two rule weights and one magenta selection accent. The example chooses available system sans for navigation/headings, Georgia for the observation prose and a monospace face for measured values. It keeps the original font recommendations in the source record and records this local-font choice. Inspect computed fonts and the actual first frame: inherited body styles can flatten the intended type contrast even when the tokens are correct.

Develop the three moments together:

| Moment | Concrete production decision |
|---|---|
| Empty | Keep the date, working sheet and direct entry action; use an honest known-empty state with the eventual object's geometry. |
| Loaded | Render the real chart/records and complete selected note. The accent identifies the selection in both the object and its control. |
| Active correction | Reuse the sheet, type, rule and accent in a bounded editor. Keep the whole note, native selection, caret and Save action usable. |
| Recipient result | Export the complete current records, IDs, times, units and authored text from the same state that was saved. Open and compare that output. |

Make the composition work before adding motion. In the study, the selected note updates immediately; only the marker moves from its current painted position. An interrupted move can retarget to a third observation. The [motion](motion.md) reference shows the implementation and a slow-motion inspection. Save, reload and export remain available when motion is reduced.

Use the materialized system's actual roles (`--type-display`, `--type-body`, semantic colors and scoped controls) in the new composition. Inspect inheritance when combining a theme's token names with the generated CSS. Render the first frame again after applying the real fonts; inspect the active native control, long note and phone composition with the same care. The theme preview is a material source; the product's actual data and action determine its arrangement.

Have a fresh reviewer operate the same empty → loaded → correction → saved result journey from the ordinary brief. Ask which decision they remember and what prevents them from choosing the product. Preserve that first assessment, correct the consequential issue and replay the same complete input. Use [art direction](art-direction.md), [typography](typography.md) and [refinement](refinement.md) for the remaining specific decision.

""" +s[end:]
s=s.replace('small arrival/reposition helpers','small arrival, reposition and retarget helpers')
s=s.replace('Import `animateArrival` only after committing a usable new item or feedback message. `animateReposition` accepts the previous bounds after the product has changed its order. Animate a wrapper if an element already owns a transform. Reduced motion cancels these presentation effects; actions and saving continue normally.',
'Import `animateArrival` after committing usable new content or feedback. `animateReposition` takes the painted bounds measured before changing DOM order; it removes the earlier offset before measuring the new destination. `animateTo` commits a new presentation endpoint and continues from the current painted value when retargeted. Use a wrapper for a component that already animates its own transform. The [motion recipes](motion.md) include interruption, slow inspection and a live reduced-motion change.')
p.write_text(s)
p=after/'references/platforms.md';s=p.read_text()
start=s.index('## Query the implementation stack')
s=s[:start]+"""## Query the implementation stack

Read the project's actual SDK/runtime, then bind that platform while looking up its task:

~~~sh
python3 scripts/design-catalog.py search "focus keyboard navigation" --kind stack --stack winui
python3 scripts/design-catalog.py search winui "focus keyboard navigation" --kind stack
python3 scripts/design-catalog.py search "Windows App SDK keyboard focus" --kind stack
python3 scripts/design-catalog.py search "OpenJFX table focus" --kind stack --version 21
~~~

An explicit `--stack` ID or recognized name constrains the result before task ranking. A framework named in the query also binds it. `WinUI 3` and `Windows App SDK` resolve to WinUI; `Windows Presentation Foundation` resolves to WPF; `Avalonia UI` and `OpenJFX` retain their own platform routes. A longer framework name such as React Native takes precedence over its embedded React word. Use `--stack react` when “native dialog” describes a browser control in a React project. An unknown explicit stack produces an error; unmatched task words remain visible in the result.

When a query deliberately names two frameworks, inspect both returned routes. Generic words such as “Windows” leave framework choice open. `--version` selects versioned JavaFX and React Native documentation when one platform is bound. Keep the current installed-version check with every source read.

For WinUI keyboard work, read the returned Microsoft keyboard, dialog and back-navigation references. Operate Tab/Shift+Tab order and the relevant AccessKey commands. Use `ContentDialog` with the correct `XamlRoot`, inspect initial/default-button focus and dismissal, and wire the actual `NavigationView.BackRequested`/Frame back-stack behavior. Exercise the controls in the project's native runtime. The catalog returns those concrete Windows routes instead of allowing general keyboard words to outrank the explicit platform.
"""
p.write_text(s)
p=after/'references/stitch-workflow.md';s=p.read_text()
s=s.replace('current form values, canvas images, visible pseudo-elements and readable type-role metadata.',
'complete current form values, canvas images, visible pseudo-elements and readable type-role metadata. Its fixed presentation replay restores native dialog/popover state, backdrop, focus, caret/selection and element/window scroll at the captured viewport.')
s=s.replace('- `capture.json`: source route, viewport, actual asset reads and incomplete items.',
'- `capture.json`: source route, viewport, actual asset reads, exact offline presentation comparison and incomplete items.')
old='Inspect `status`, `failed` and `warnings`. An inaccessible resource, iframe or open shadow component needs a component-specific export. Capture again after fixing the actual missing asset. Open the HTML with network requests disabled and compare its image, text, control values and bounds at the same viewport. The static file represents the captured screen; the product source retains its behavior.'
new="""Inspect `status`, `verification`, `failed` and `warnings`. Before reporting complete, the helper opens the file in an independent browser context with offline mode set before its first navigation. It compares every captured full form value, element bound, scroll position, focus/selection, native top-layer state and backdrop style. A mismatch or unexecuted verification returns `partial` with the exact difference. Small CSS pixel-serialization errors are corrected to the sampled geometry and then compared exactly.

The exported executable code is a fixed presentation routine using inert captured data. Original application scripts and event handlers are removed. The source application continues to own editing and saving. Open the result in a fresh profile already offline, at the recorded viewport, DPR and scale; inspect its screenshot beside the source and compare the complete operated values. Preserve leading/trailing newlines and non-empty selections in the input.

An inaccessible resource, iframe or open shadow component needs a component-specific export. Multiple open top-layer surfaces report their unresolved stacking-order check. Resolve the reported item, recapture and inspect the actual recipient result. Desktop and phone captures have their own sampled geometry."""
assert old in s;s=s.replace(old,new);p.write_text(s)
p=after/'references/screen-outputs.md';s=p.read_text();s=s.replace(
'Keep its HTML, PNG, DESIGN.md and resource report. Open the exported HTML offline and compare complete form values, text and images at the recorded viewport.',
'Keep its HTML, PNG, DESIGN.md and capture report. `capture.json` includes the independent offline presentation comparison; `complete` requires the full captured values and operated geometry/state to match. Open the exported HTML in a fresh profile with offline mode enabled before the first file navigation. At the recorded viewport, DPR and scale, inspect text/images and compare complete form values, element/window scroll, focus, caret or selected range, native modal/popover state and backdrop. Read [capture behavior](stitch-workflow.md#capture-the-actual-state) for the fixed presentation replay and exact differences.');p.write_text(s)
p=root/'demo/style.css';s=p.read_text()
s=s.replace('*{box-sizing:border-box}body{','*{box-sizing:border-box}body.pui-root{font-family:var(--type-display)}body{')
s=s.replace('textarea{display:block;', '.pui-root textarea{display:block;')
s=s.replace('textarea{font-size:16px;', '.pui-root textarea{font-size:16px;')
s=s.replace('.dialog-actions{display:flex;', '.pui-root textarea:focus-visible{outline:3px solid var(--color-focus);outline-offset:2px;box-shadow:none}.dialog-actions{display:flex;')
p.write_text(s)
print('Updated five references and demo typography; core routing remains unchanged.')
