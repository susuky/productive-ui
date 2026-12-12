# Seed Library

I run a neighbourhood seed swap. Build me a small offline tool to find the right seed variety, give packets to visitors, correct a mistaken handout and see what is left. Some varieties share a crop name. Keep my records when I reload and let me download the entire inventory as CSV, even while a search is active. I use a laptop at home and a short phone at the table. Make it feel like a considered tool for a seed library. Choose the design yourself.

## Starting material

- `lots.json` is the original inventory. Keep each ID, crop, variety, year and initial packet count.
- Start with all six records. Track packets given away and packets remaining for each lot. A handout is a positive whole number and must not exceed remaining stock. Undo returns the last handout to its original lot, including after a reload.
- Give the user a named lot chooser or directly named per-lot action, a visible quantity field, a handout action and undo. Every field and action needs a meaningful accessible name. Do not depend on hover.
- The CSV contains every lot with ID, crop, variety, year, initial packets, given packets and remaining packets. Preserve commas and Unicode in text values.
- Deliver `index.html` and any local assets in this directory. Use native HTML/CSS/JavaScript, no build step, paid APIs, remote fonts or remote image dependencies. The app is served by a normal static HTTP server. Browser persistence is local to its origin; no backend is needed.
- Make the main journey usable by keyboard, at 1440×900 and 390×640, and at a short 320×480 phone viewport.

The user has supplied the task and data. Make ordinary design and engineering decisions and finish the working product.
