# Recall in use

[Original request and usage](README.md) · [Desktop](preview.jpg) · [Phone](phone.jpg) · [Browser journey](../../../scripts/verify-recall.mjs)

## First deck from a CSV

Download the [two-card CSV](french.csv) with JavaScript off. Open Recall with JavaScript enabled at 320 × 480, choose **Import CSV**, enter a name, load the file and reload. Preview and import both rows. Press Space, 1, Space to see *la clairière* and 林間空地. The earlier version required creating an empty deck before importing.

## Daily review

Both captures show the same fourth card in **French outdoors**. Choose **Try sample decks**, reveal and mark the first three cards **Got it**, then reveal *la clairière*. No progress is seeded.

| Chromium viewport | Visible card height | Both rating buttons fully reachable |
| --- | ---: | --- |
| 1487 × 1058 | 518 px | Yes |
| 390 × 844 | 405 px | Yes |
| 320 × 480 | 183 px | Yes |

The bundled workspace meter intersects `.sheet` with the viewport at default zoom. For `.ratings` it checks clipping and hit-tests a 5 × 5 grid. Heights are rounded to the nearest CSS pixel.

A blind comparison favored the deck index and single card over a two-column notebook. The first phone toolbar pushed the rating controls 23 px below a 320 × 480 viewport. Compact tools brought both choices into view. The reviewer also found the large word distracting behind the editor. Opening the editor now hides that card text.

## Two tabs

In Chromium at 390 × 640, creating different decks in two tabs at the same time and immediately refreshing both used to lose one deck. Writes now run in sequence under a Web Lock. The browser journey checks that the saved deck stays intact and that the [other tab can still export its own deck](conflict.png) after refreshing. An ordinary rating from an idle tab also preserves a deck added elsewhere.

## Reproduce

Run `node scripts/verify-recall.mjs` from the repository root with the project’s Playwright Chromium installed. Use `RECALL_CAPTURE=1` to refresh the desktop and phone images or `RECALL_EVIDENCE_DIR=.artifacts/recall` to capture every tested view, including the conflict.

The browser journey creates Chinese cards, corrects malformed CSV, imports quoted fields and line breaks, repeats a missed card, undoes a rating and advances the device date. It compares the complete downloaded JSON with a clean browser’s stored workspace before making another edit. It also exercises an interrupted draft, failed browser writes, invalid backups and a cold offline restart. Rendered checks include keyboard focus, axe and two 200% text settings.
