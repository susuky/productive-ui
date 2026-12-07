# AI Discoverability

**Give your coding agent a URL. Get a clearer, more discoverable product, implemented in the repository and checked on the live site.**

Traditional SEO · GEO · LLMO · AI answer citations

[繁體中文](README.zh-TW.md) · [Skill](skills/ai-discoverability/SKILL.md) · [Measured example](examples/fixture-benchmark/README.md) · [Independent novice run](examples/novice-run/cold-20261204/README.md) · [Primary sources](skills/ai-discoverability/references/sources.md)

## Use it

Install with the [Skills CLI](https://github.com/vercel-labs/skills), using Node.js 22.20 or later:

```bash
npx skills add susuky/ai-discoverability --skill ai-discoverability
```

Then ask your coding agent:

> Use $ai-discoverability on https://example.com and this repository. Improve how people find the product in Google and AI search. Capture the baseline, implement the best changes, verify the live result, and show the evidence.

Or give it a precise acceptance target:

> For the unquoted query “my-product”, measure Google web results in English for Taiwan. The target is organic position 1 for our website or GitHub repository. Improve the site and repeat the same measurement after release. Keep the full results.

The skill chooses the implementation details from your project. It reads the public site, inspects the code, fixes the highest-impact gaps, checks deployment, and repeats the original measurement.

## What it delivers

| Work | Concrete output |
| --- | --- |
| Discoverability baseline | HTTP, index controls, canonical, public text, identity, links, sitemap, JSON-LD |
| Focused implementation | Repository changes tied to observed problems and reader tasks |
| Useful source material | Installation, examples, comparisons, and original evidence where the audience needs them |
| Live verification | Same URL/scope audit after deployment and browser task checks |
| Search measurement | Exact engine, query, locale, ordered organic results, rank, timestamp, evidence |
| AI measurement | Exact provider/prompt/search mode, answer, cited URLs, and whether the source supports the claim |

Every search result remains an observation. A challenge is recorded as blocked. An absent target gets the inspected count. A field that has not been measured stays unobserved.

## Run the audit directly

Python 3.10 or later; standard library only.

```bash
git clone https://github.com/susuky/ai-discoverability.git
cd ai-discoverability
python3 skills/ai-discoverability/scripts/audit.py https://example.com/product/ --max-pages 20 --output before.json --markdown before.md
```

Repeat after your deployment:

```bash
python3 skills/ai-discoverability/scripts/audit.py https://example.com/product/ --max-pages 20 --output after.json --markdown after.md
```

Useful options:

| Option | Meaning |
| --- | --- |
| --max-pages 20 | Maximum document URLs fetched, between 1 and 200 |
| --scope /product/ | Crawl this path prefix; defaults to the seed's directory |
| --sitemap URL | Read an explicit same-origin sitemap |
| --timeout 10 | Per-request timeout in seconds |
| --output report.json | Save detailed evidence; defaults to stdout |
| --markdown report.md | Save a readable report |

The CLI reports Google's and Bing's index/snippet directives independently, including bot-specific meta tags and response headers. [Bing control regression](examples/bing-controls/README.md) preserves the original three failures and the complete passing test run.

The CLI follows in-scope document links and up to three sitemap documents. It fetches origin-root robots.txt, preserves response headers and redirects, and records unvisited URLs. It reads initial server HTML; use the agent's browser for rendered content and real user tasks.

A successful report exits 0 even when it contains findings. An invalid input or unavailable entry exits 2. Findings use error, fix, and review labels; inspect the actual fact and the page's intended role.

## See the before and after

The repository includes a fictional project served through a real local HTTP server. Its original home has a Google-specific noindex header, invalid JSON-LD, no title/canonical, and a broken documentation link. The revised pages contain clear identity, accurate metadata, working navigation, and crawlable content.

| Controlled fixture | Before | After |
| --- | ---: | ---: |
| Error findings | 2 | 0 |
| Fix findings | 4 | 0 |
| Review findings | 4 | 0 |
| Google organic rank | Unobserved | Unobserved |
| AI citations | Unobserved | Unobserved |

[Reports and reproducible method](examples/fixture-benchmark/README.md)

The [Productive UI live case](examples/productive-ui/README.md) retains its baseline and every later observation. Its [latest public record](examples/productive-ui/publication-114/README.md) verifies 21 maintained canonical pages and 436 matched views, with 0 findings in the same 12-page bounded crawl (162 discovered URLs, 150 unvisited) and 8 readable exact-version replay/report sources. All three site workflows succeeded. The last successful direct Google page contains 8 organic entries with the target absent; the later attempt displays verification. The [previous public record and notification receipt](examples/productive-ui/publication-91/README.md) remain intact.

## Independent novice operation

A fresh-context operator used the task, supplied skill, and two HTML files before inspecting the shipping tests. The first output was frozen after **353 seconds** of actual reading, implementation, HTTP/browser checks, and failure investigation. It repaired the document link, metadata, structured data, and mobile layout. Four review findings remained, and the installation reader task remained incomplete because the input supplied no package or install command.

The [complete run](examples/novice-run/cold-20261204/README.md) preserves the original inputs, source changes, raw responses, desktop/mobile screenshots, a stale-cache failure and its corrected observation, exact timing, and the independent adoption decision. Google ranking and AI citations remain unobserved.

## How the skill works

1. **Observe.** Capture the current HTTP/content state and the exact search or citation task.
2. **Explain the gap.** Pick a small number of changes tied to access, identity, a missing answer, or weak evidence.
3. **Implement.** Edit the existing project and run the relevant build/checks.
4. **Inspect the release.** Verify the public response and the user's primary action.
5. **Measure again.** Repeat the original query/prompt and choose the next change from the evidence.

The core skill is short; detailed implementation, provider, and measurement instructions load as needed. The bundled CLI makes its observations reproducible.

## Current provider guidance

The references link directly to Google, Bing, OpenAI, Anthropic, IndexNow, and the llms.txt proposal. They were researched on **December 5, 2026 (Asia/Taipei)** and instruct the agent to refresh relevant controls during live work.

The workflow preserves training preferences while examining search access, checks current account-level AI settings when available, and treats optional agent navigation as a consumer-specific experiment. [Provider reference](skills/ai-discoverability/references/providers.md)

## Notify participating search engines

The skill also includes an IndexNow sender for pages you actually added, changed or removed. Put those URLs in changed-urls.txt, one per line, and use a key file already hosted under the site's authorized path:

    python3 skills/ai-discoverability/scripts/submit_indexnow.py --key-location https://example.com/product/KEY.txt --urls-file changed-urls.txt --output indexnow-response.json

The response report records HTTP 200 as received and HTTP 202 as received with ownership validation pending. Add --dry-run to prepare the request without sending it. The [provider instructions](skills/ai-discoverability/references/providers.md) describe deployment and scope. The [latest actual Productive UI receipt](examples/productive-ui/publication-91/release/indexnow-response.json) is HTTP 200 for seven changed canonical URLs. Earlier responses remain in the case record.

## Development

```bash
python3 -m unittest discover -s tests -v
python3 tests/run_fixture_benchmark.py
```

Tests exercise actual failure cases through a local HTTP server. The benchmark writes the raw before/after reports and comparison into examples/fixture-benchmark/.

To contribute, supply the observed failure, a small reproduction, the focused change, and the resulting evidence. Keep provider requirements linked to current primary documentation.

## License

[MIT](LICENSE) · Copyright 2026 susuky
