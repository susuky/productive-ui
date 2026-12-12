# Split pickups at Crumb

I run Saturday pickups at Crumb. A customer might take two buns now and come back for the rest. Our page marks the entire order collected. Let me record how many of one item they take this time, then pick up more later. I still want to finish a whole order in one go. Two customers share a name, so I check the order number and time.

Show how many of each product we still need to have ready across the whole day, even while I search or filter. Count only what’s left to collect. An order stays outstanding until every item has been picked up. Keep search by customer or order number and the status filter working together.

I need to fix the quantity ordered on a line. Never put it below what’s already gone out. Use whole numbers. Don’t let me hand out more than remains. Explain a refused change and keep my records intact. Save changes in this browser and let me undo the last pickup even after reopening the page.

Start with the working page here and keep orders already saved under `crumb_pickup_v1`. Keep the full JSON download, including hidden orders. Another shift should be able to open that file in a fresh browser and carry on. Keep the structure of `orders.json`, including IDs, notes, list order and batch details. Only ordered and collected quantities should change. Undo history can stay on this device.

Choose the design. Keep it local with a working `index.html`, native HTML, CSS and JavaScript and no build step. I use a keyboard and a touch screen. Keep controls clearly named with visible focus at 1440 × 900, 390 × 640 and 320 × 480 without page-wide horizontal scrolling.
