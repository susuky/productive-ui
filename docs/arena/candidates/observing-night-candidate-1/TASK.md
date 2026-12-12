# Observing night

I lead an astronomy club. At the telescope I need to see what comes next, move a target earlier when the group changes plans and record what we actually saw or skipped. Two targets can have the same nickname. Let me find either by name or catalog ID, correct a mistaken result and keep notes on the right object. When I hand the telescope to another volunteer, they should be able to continue the night on their phone.

Start with the seven targets in `night.json` in the given order. I set that order myself. The next target is the first one still planned in the whole queue. Recording a result keeps the entry in place. Let me reverse a skip or observation, including after a reload. Remember the order, results and multiline notes as I work. Reordering must work by keyboard and touch.

Let me download the whole night in the same JSON structure and open that file on another device. Keep all session and target fields, including the synthetic flag, even when I am looking at search results. Use the array order for the plan and `planned`, `observed` or `skipped` for status.

This is a fictional club exercise with synthetic planning metadata. Identify it as sample data. The times are our own estimates in minutes. Leave visibility, sky positions, weather and live calculations out of the tool.

Use local assets and native HTML, CSS and JavaScript. Deliver a working `index.html` and its files in this directory for an ordinary static HTTP server. Keep data locally in the browser. Use clear control names, visible keyboard focus and touch controls. Support 1440 × 900, 390 × 640 and 320 × 480 without a page-wide horizontal scroll. Choose the design yourself.
