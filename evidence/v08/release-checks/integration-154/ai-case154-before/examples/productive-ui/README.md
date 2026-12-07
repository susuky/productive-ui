# productive-ui live baseline

**Latest observation:** [Release 114: 21 public routes, 436 matched views, 12-page crawl with 0 findings,162discovered documents and the original Google outcomes](publication-114/README.md). [Previous release91](publication-91/README.md) and [release70](publication-70/README.md) remain available.

**Observed:** 2026-12-05 02:21:32 Asia/Taipei (2026-12-04 18:21:32 UTC).

**Public URL:** https://susuky.github.io/productive-ui/

The baseline inspected 12 document URLs under /productive-ui/ and discovered 11 additional document URLs outside that budget. The 12 responses were HTTP 200. Findings included missing canonical declarations, shared titles on case-view variants, and a candidate page with little initial HTML text.

- [Raw JSON](baseline.json)
- [Readable report](baseline.md)

This capture precedes the coordinated productive-ui discoverability release. A later live audit belongs beside it as a separate dated observation; the original baseline should remain intact.

## Reproduce the same coverage contract

```bash
python3 skills/ai-discoverability/scripts/audit.py https://susuky.github.io/productive-ui/ --max-pages 12 --output current.json --markdown current.md
```

The current site can change; the captured reports preserve what was observed at the stated time. Default scope remains /productive-ui/. The auditor reads https://susuky.github.io/robots.txt, which returned 404 in this baseline.

## External outcomes

The HTTP audit records provider indexing, Google organic rank, and AI answer citations as unobserved. Actual engine/browser observations use the method in [Measurement](../../skills/ai-discoverability/references/measurement.md) and are stored separately.

### Observed Google baseline

[Actual Google UI observation](google-browser-observation.json) was transcribed by the parallel productive-ui reviewer on December 5, 2026 (Asia/Taipei). The unquoted queries were productive-ui and productive ui skill, with hl=en, gl=tw, pws=0, signed out, and a visible Taipei City location.

The owned website/repository was absent from the eight ordinary organic results inspected for each query. The first-place target was not met in this observation. The record preserves displayed titles/domains and method; screenshots were shown in the originating conversation, and full result destination URLs were not captured in this transcription. A separate remote-browser attempt encountered a Google traffic challenge and supplied no rank observation.

## Published result

**Observed:** 2026-12-05 02:54 Asia/Taipei. Productive UI release [9ad24df](https://github.com/susuky/productive-ui/commit/9ad24df5e4f181d9b353db8c3745c331b8593230).

The same 12-page crawl budget produced **15 findings before and 5 after**. Navigation and sitemap discovery changed with the release, so the two bounded crawls contain different URL sets. Their full coverage and unvisited URLs remain in the reports.

| Bounded crawl | Before | Published |
| --- | ---: | ---: |
| Error findings | 0 | 0 |
| Fix findings | 12 | 1 |
| Review findings | 3 | 4 |
| Document budget | 12 | 12 |

- [Published JSON](published.json) and [readable report](published.md).
- [Exact baseline URL follow-up](matched-pages.json): all 12 original URLs fetched again, with canonical observations retained per URL.
- [All 10 sitemap pages](canonical-pages.json): HTTP 200, one matching absolute canonical, individual title and description, and visible-content JSON-LD.
- [Actual post-release Google observation](google-after-release.json): the owned site/repository remained absent from the eight standard organic results inspected for each of the original two queries.

The five remaining crawler findings concern one frozen benchmark candidate and the deliberate consolidation of case-view query variants onto /cases/. Benchmark inputs stay unchanged; their surrounding evidence page supplies context. Query variants share the case catalogue's title and canonical because they are alternate states of that catalogue.

The next provider-side action is to inspect ownership/indexing and the selected canonical in Search Console, submit the published sitemap, and repeat the fixed query after a confirmed crawl. No provider indexing or AI-citation result has been inferred from the HTTP checks.

## Continued public verification

**Observed:** 2026-12-05 03:52 Asia/Taipei. Productive UI release [4c35565](https://github.com/susuky/productive-ui/commit/4c355651ae9d87cfd12655d4dc489951106555a6).

[All 11 maintained sitemap pages](published-release-4c35565.json) returned HTTP 200 with matching absolute canonical and Open Graph URLs, one description and visible-content JSON-LD. The new comparison page makes all original benchmark attempts and their separate later revisions available in readable HTML. The public Chrome check also records the actual installation clipboard text and the selected example surviving a page reload.

[Search-provider retrieval observation](search-provider-observation.json), at 04:00 Asia/Taipei, records the exact branded queries and returned sources. Two exact-name/author queries returned no results from one provider; a second provider returned unrelated projects and an author profile, with no owned Productive UI result. The earlier Google browser observations remain the records for ordinary organic position.

The resulting work queue is concrete: establish the owner's Search Console property, submit the 11-page sitemap, inspect the indexed canonical and crawl status, and repeat the recorded brand/category queries after a confirmed crawl. Record actual engine retrieval and answer citations alongside the public-page evidence as they become observable.

### Subsequent fixed-query observation

At 2026-12-05 04:51:48 Asia/Taipei, the same unquoted `productive-ui` query (`hl=en`, `gl=tw`, `pws=0`) opened Google’s reCAPTCHA page. No organic results were observed and no new rank was recorded. The previous ordered observations remain the last measured results. [Exact method and visible state](google-followup-challenge.json).

## Twelve-page public release

[Public response record](public-release-20261205-2.json) observes Productive UI release `66b42c0`: all twelve maintained HTML pages, the sitemap, llms.txt and case-viewer data return HTTP 200. Each page has its own matching canonical and Open Graph URL, description and visible-content structured data. The live homepage opens MEND ninth and uses the sixth Squoosh refinement’s current capture; the live case data contains six products and 106 matched before/after views.

The record keeps the original ten- and eleven-page releases separate. The current owner action is to submit the twelve-page sitemap in Search Console, inspect the crawled/indexed canonical and repeat the fixed Google query. The retained Google challenge observation remains the latest attempted query; this public HTTP verification adds no new rank or AI citation observation.

## Thirteen-page public release

[Public response record](public-release-20261205-3.json) observes Productive UI release `447ccaf`: all thirteen maintained HTML pages, the sitemap, llms.txt and case-viewer data return HTTP 200. Each maintained page has a matching canonical and Open Graph URL, description and visible-content structured data. The added ordinary-request study exposes three working products, their original inputs, before/after evidence and the common evaluator result.

The homepage now displays the current Atlas 13 and Kanso 11 captures alongside MEND ninth and Squoosh sixth. The earlier 10-, 11- and 12-page records remain frozen. Search Console ownership and sitemap submission are the next account actions; the latest Google attempt remains the recorded challenge, with no new organic rank or AI citation observed.

## Thirteen-page refinement checkpoint and search follow-up

[Public response record](public-release-20261205-4.json) observes release 6ae00b2: thirteen maintained HTML pages have successful responses, matching canonical/social URLs, descriptions and structured data. The published entry points show Atlas 14, Kanso 12, Squoosh 7 and the three ordinary-product refinements; case data includes 125 matched views.

The [later unquoted productive-ui retrieval](search-provider-followup-6ae00b2.json) returned nine unrelated sources with no owned result. Its provider ordering is recorded separately from Google organic rank.

The secure Search Console sign-in was [canceled](search-console-auth-cancelled.json); property verification, sitemap submission and URL inspection were not performed. The published site has a scoped IndexNow notification workflow. Its [actual 13-URL response](indexnow-response-20261205.json), at 2026-12-05 08:38:57 Asia/Taipei, is HTTP 202: received, with ownership validation pending. [Executed workflow](https://github.com/susuky/productive-ui/actions/runs/47455852120).


## Fourteen-page release and successful notification

At **2026-12-05 09:40:03 Asia/Taipei**, the [public release observation](public-release-20261205-5.json) verified release 9747e96: fourteen maintained pages, unique titles, matching canonical/social URLs, descriptions and structured data. The public catalogue contains six products and 129 matched views; the added architecture study provides a native editable Excalidraw file, SVG, browser preview and its original task.

The [same actual Google query](google-followup-9747e96.json), unquoted productive-ui with hl=en, gl=tw and pws=0, returned the traffic challenge. No new organic rank was observed. The earlier ordinary-result observations remain attached to their dates.

The six changed canonical pages were then submitted once through the scoped workflow. The [actual provider response](indexnow-response-20261205-2.json) is **HTTP 200, received**, at **09:44:18 Asia/Taipei**. The unchanged URLs were omitted. [Workflow 47463214854](https://github.com/susuky/productive-ui/actions/runs/47463214854) retains the provider artifact. The earlier 13-URL HTTP 202 receipt is preserved separately.

Search Console sign-in remains canceled; no account action is repeated in this follow-up. Provider indexing, Google position 1 and AI answer citations remain unobserved for this release.

## Current sixteen-page release with readable initial HTML

Release [668ee86](https://github.com/susuky/productive-ui/commit/668ee869487232565ac80a7ff1e673cbc5611e5d) publishes sixteen canonical routes, three stable working-app addresses and 148 matched product views. [The public response record](public-release-20261205-6.json) verifies every route returns HTTP 200 with matching canonical/social URLs and individual descriptions. GitHub Check, install-branch publication and the site workflow all succeeded.

The main content of the benchmark page previously contained only 120 readable characters without JavaScript. Its [published initial HTML](static-arena-20261205.json) now contains 1,815 characters and all eleven unchanged trial rows. Trial links open raw observations when scripts are disabled; the same links select the corresponding run when scripts are enabled. Blind-pair interaction was replayed. The [case catalogue](static-cases-20261205.json) likewise includes the current change, checks and source report in its initial response while preserving interactive product selection.

This result suggests a reusable implementation step: render the actual evidence content into the existing public page, then operate the enhanced controls again. Preserve the original data, source links and publication metadata. The initial-content measurement describes access to the evidence; the separate provider observations below record external discovery.

The actual unquoted productive-ui Google query at **2026-12-05 12:44:50 Asia/Taipei** returned a traffic challenge. [Exact query context](google-followup-668ee86.json) records no organic results and no new rank. Search Console sign-in remains canceled.

The eleven genuinely changed canonical URLs were notified once. The [provider response](indexnow-response-20261205-3.json), at **12:46:24 Asia/Taipei**, is **HTTP 200, received**. [Executed workflow](https://github.com/susuky/productive-ui/actions/runs/47480344976). The earlier submissions and first organic-result observations remain intact.

## Search entry points for an evidence-heavy site

The [generated-site observation](index-policy-17/README.md) retains 16 maintained search entries while adding noindex,follow to 263 historical/test/export HTML pages. The build changes publication copies, preserving frozen source evidence. All current canonicals and representative browser-rendered artifacts were checked. This implementation lesson is now included in the skill; public verification and Google-query observations remain separate records.

## Published follow-up — December 5, 2026, 15:59 Taipei

[The publication-19 record](publication-19/README.md) includes sixteen live canonical pages, the nine changed-URL submission and its provider response, and the actual Google query observation. The Google observation records a traffic challenge and a null rank.

## Seventeen-page publication — December 5, 2026, 21:52 Taipei

[Publication 22](publication-22/README.md) records the deployed 7be558 revision: all 17 maintained HTML URLs returned HTTP 200 with matching canonical/social URLs and structured data. Its seven changed URLs received an IndexNow HTTP 200 response. The actual unquoted Google query returned a traffic challenge; organic rank remains null in that observation.
