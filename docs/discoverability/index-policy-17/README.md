# Published search entry points

The exact staged release builds 279 HTML pages. The 16 sitemap entries keep their own canonical URL and remain eligible for indexing; 263 historical, test and exported HTML pages receive noindex,follow in the generated site. Source studies and frozen evidence remain unchanged.

The Pages build uses an HTML parser and preserves real document doctypes. Original downloadable ZIP archives retain their repository links.

## Observed result

- All 16 canonical URLs returned HTTP 200, their exact sitemap canonical URL and no noindex directive.
- Five artifact routes opened in Chromium with the expected robots directive. Sources with HTML doctypes retained standards mode.
- All 279 generated HTML files were inspected: 16 current entries and 263 noindex artifacts.
- The current Atlas gallery rendered at 390 px without page overflow.
- The packaged audit CLI passed four rendered JSON/SARIF/error-page checks from the staged snapshot.

[Before](before.json) · [Actual observations](verification.json) · [Build output](build-output.txt) · [Gallery](published-cases-390.png)

Google needs crawl access to read noindex. These artifact paths are not blocked with robots.txt. [Google Search Central](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

The first browser probe omitted three app/ path segments and returned HTTP 404. Disk inspection corrected those probe URLs; the successful replay and correction are recorded in verification.json. Two local submission failures occurred before remote execution (JS quoting and input length); neither changed the site.

Actual Google-query observations remain in the [publication records](../published/).
