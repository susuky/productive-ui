# Lantern Rail

Entry is `candidate/index.html`. The other implementation files are `candidate/app.js`, `candidate/style.css` and `candidate/night.svg`. The starter timetable is unchanged. Serve `candidate/` over static HTTP.

The first train list shows connection counts before selection. Selecting a train filters onward departures using full calendar times and the inclusive 12-minute rule. The two-leg ticket saves automatically under `lantern-rail-trip-v1`. The Timetable view keeps the original `lantern-rail-v1` data and whole-file export.

I drew the night train and used a perforated ticket to separate the legs at North Cross. After inspecting the phone renders I shifted the moon off the heading, surfaced the zero-connection warning in the list and tightened the row spacing.

I ran `check.cjs` in Node with headless Chrome 152.0.7977.82, mouse, emulated touch and keyboard at 1440 × 900, 390 × 640 and 320 × 480. All ten valid pairs and transfer times passed at each size. M43 excludes S06 at 11 min and includes S08 at 12 min. M47 gives no connection and offers earlier trains. Tests covered both edits, keeping or clearing the onward leg, reopening, favorite changes, filters, legacy notes, both JSON downloads and page width. Captures include `1440-first.png`, `390-onward.png`, `320-reopen.png` and `320-keyboard.png`. The browser and loopback server exited with the test.

The coordinator staged inputs before timing. No implementation help. An initial Chrome desktop capture failed and I reran with software rendering after waiting for paint. No work remains. Host generation metrics were unavailable.
