# Seat our winter supper guests

I’m hosting our community supper at Maple Hall. I need a seating plan that shows who’s at each table, where the empty places are and who’s still waiting. Two guests have the same name. Help me tell them apart by their group. Let me seat people, change places, swap two seated guests or take someone off a table while keeping them on my list. I need to undo the last change if I make a mistake, including after a reload.

Use the fictional supper in `supper.json` with its current placements. Each table seats four. Guests marked `needsAisle` can sit only at one of the listed aisle places. Everyone else can sit anywhere. Check both guests on a swap. A waiting guest needs an empty place. Never displace another guest, assign two people to one place or seat someone twice. Help me see why a move is unavailable.

Remember my changes in this browser as I work. Another host should be able to download the plan, open that file on a different device and carry on seating people there. Use the supplied JSON structure, keeping event details, tables, places, guests, notes and the original order of the lists intact. Only the guest’s `place` changes, with `null` for people still waiting. Undo history can stay on my device.

Choose the design yourself. Make the workflow usable by touch and keyboard with clear control names and visible focus. Use local assets and native HTML, CSS and JavaScript. Deliver a working `index.html` and its files in this directory for a static HTTP server. It needs to work at 1440 × 900, 390 × 640 and 320 × 480 without page-wide horizontal scrolling.
