# Current case defaults and README spacing — integration 318

The public case entry now starts with Atlas 314 in its initial HTML and JavaScript state. Selecting Kanso starts the existing 323 normal-size view. Desktop and phone defaults select their own original dimensions; Chrome 200% remains an available comparison, outside the defaults.

Changed only the isolated W318 `docs/cases/index.html`, `docs/cases/product-data.js` and `README.md`. Atlas and Kanso current publication metadata now points to their current frozen reports, source lineage, operation evidence and views. Historical evidence links are retained. Every original view object across all products is unchanged. The initial Atlas selector contains all 259 views, and Kanso retains all 244 views.

README changes are restricted to spacing and labels in the new Latest operated results paragraphs. The complete numeric sequence remains unchanged, and all earlier sections remain untouched. Original reports and sealed scores were not edited.

## Actual DOM results

| Navigation | Selected view | Decoded image |
| --- | --- | --- |
| No query, desktop | atlas-refinement314-today-desktop-normal | iteration-314/after-today-normal-1440x900.jpg, 1440×900 |
| Select Kanso, desktop | kanso-refinement323-desktop-normal | iteration-323/after-1440-normal-reading.png, 1440×900 |
| No query, phone | atlas-refinement314-today-phone-normal | iteration-314/after-today-normal-390x844.jpg, 390×844 |
| Select Kanso, phone | kanso-refinement323-phone-normal | iteration-323/after-390-normal-reading.png, 390×844 |

Installed Chrome/CDP recorded zero page errors, zero failed responses and zero external requests. The browser, server and controller are closed and their outputs drained; ports 26420–26439 are closed.

Before/after files, parse results, four screenshots, complete DOM values and cleanup are under `evidence/v08/release-checks/integration-318/presentation-fixes/`. `apply-presentation.py` records the exact bounded edits; `verify-defaults.mjs` records the four-state browser procedure. Existing full benchmarks were not rerun.

Durable task: c00fd57d2c4b473b92e86f5a14172016. No commit or push.
