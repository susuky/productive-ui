# Productive UI discoverability

Observed and implemented on 5 December 2026 (Asia/Taipei).

## Result at this checkpoint

The source now provides a consistent Productive UI identity, ten canonical maintained pages, an XML sitemap, and server-readable product, installation and evidence pages. Release 9ad24df is public and its GitHub CI and Pages deployment passed. The live audit, all ten canonical page responses and actual post-release Google results are retained under [published/](published/). An additional [comparison page](../compare/) adds the original nine-skill results and later independent judgments for the next release.

The actual Google baseline does **not** meet the first-organic-result acceptance target. Productive UI appeared in neither query's eight standard organic web results on the observed first page.

| Actual Google query | First organic result | Productive UI observation |
|---|---|---|
| productive-ui | Dribbble — Productivity UI | Absent from the eight standard organic results |
| productive ui skill | UI Skills for Design Engineers — ui-skills.com | Absent from the eight standard organic results |

These observations came from actual Google Search in cloud Chrome, with hl=en, gl=tw, pws=0, and a visible Sign in link. The page footer identified Taiwan / Taipei City from the browser's IP. AI Overviews, image/video modules and sitelinks were excluded from organic position counting. The brand query was unquoted and used no site operator. The separate remote Playwright attempt received Google's unusual-traffic challenge; it yielded no rank observation.

[Google page transcription and query context](baseline/google-browser-observation.json) · [Remote browser challenge record](baseline/google-serp.json) · [Brand challenge capture](baseline/brand.jpg) · [Category challenge capture](baseline/category.jpg). The successful cloud-browser screenshots were emitted in the originating conversation; the JSON identifies its transcription status.

## What changed

| Area | Before | Implemented source |
|---|---|---|
| Project identity | Homepage title led with the slogan | Productive UI — UI/UX Design Engineer Skill; a clear category in the existing hero kicker |
| Canonical URLs | No homepage canonical | Self-referencing canonical, matching Open Graph URL and unique description on ten maintained pages |
| Product information | Guide and review details chiefly in repository Markdown | Static HTML [About](../about/), [Install](../install/) and [Evidence](../evidence/) pages with ordinary navigation links |
| Structured data | No homepage JSON-LD | Truthful SoftwareSourceCode identity and relevant AboutPage, CollectionPage or WebPage descriptions |
| Sitemap | Public URL returned 404 | [sitemap.xml](../sitemap.xml) contains ten absolute canonical URLs |
| Agent navigation | Public llms.txt returned 404 | A short [llms.txt](../llms.txt) navigation index |
| Mobile command | At 390 px, the two hyphens of --skill split across lines | Individual tokens remain intact; wrapping happens at spaces |
| MEND entry | Linked to the continued generation | Linked to the latest completed fourth generation and its actual preview |

The hero headline, product preview, installation placement and existing interactions retain their layout. The kicker stays in its original 19.19 px band at all three tested widths.

No robots.txt was placed in the project directory. The actual origin policy URL is https://susuky.github.io/robots.txt; it returned 404 at baseline. A project-path file would not control crawling. No restriction was observed at the origin policy location.

## Verification and before/after evidence

- [Before rendering](before/render-checks.json), [after rendering](after/render-checks.json): 1440 × 1000, 390 × 844 and 320 × 780 homepage captures; exact clipboard text; unbroken tokens; no page or command overflow.
- [Before mobile installation](before/install-390.png) and [after mobile installation](after/install-390.png) show the corrected flag wrapping.
- [Desktop after](after/home-1440.jpg) and [320 px after](after/home-320.jpg) show the retained composition and in-place category label.
- About, Install and Evidence retain readable content with JavaScript disabled. All ten maintained pages serve successfully in the local fixture and expose the expected canonical, description and social URL.
- [About phone](after/about-390.jpg), [installation at 320 px](after/install-page-320.jpg), [evidence phone](after/evidence-390.jpg).
- [Static checks](after/static-checks.json): the repository's scripts/check.py passes maintained links and skill structure; retained broken links in frozen benchmark submissions are reported separately. Added JavaScript syntax checks pass.
- [Sitemap checks](after/sitemap-checks.json): ten unique URLs, existing maintained HTML and exactly one matching canonical per page.
- [Public HTTP baseline](baseline/public-http.json) records the published homepage and missing sitemap/index endpoints before release.
- [GitHub metadata baseline](baseline/github-metadata.json) records the existing description, homepage and topics.

Run from the repository root:

    node scripts/verify-discoverability.mjs after

A Google observation records the actual Google interface, query, locale, time, result order and owned result. Search-service provider ordering is not used as Google position.

## Source-grounded decisions

Official documentation checked on 5 December 2026:

| Primary source | Applied decision |
|---|---|
| [Google Search Essentials](https://developers.google.com/search/docs/essentials) and [technical requirements](https://developers.google.com/search/docs/essentials/technical) | Clear product/category wording, accessible HTML, ordinary links and successful responses. |
| [Google generative AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) | Original first-party work, accurate facts, useful content and clear technical structure. Google explicitly ignores llms.txt for its Search visibility and ranking; this index is supplementary navigation for other consumers. |
| [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) | Absolute canonical URLs. Omit artificial priority, change frequency and invented last-modified dates. |
| [Google robots.txt location guidance](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt) | Evaluate the origin-root policy. Unspecified paths are allowed; a project subdirectory policy has no origin authority. |
| [Google structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) | Describe the actual source project and visible pages. No ratings, fabricated reviews or unsupported affiliation claims. |
| [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots) | Treat OAI-SearchBot search eligibility and GPTBot training preferences independently. ChatGPT-User describes user-requested access, not automatic search discovery. |
| [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/bing-webmaster-guidelines-30fba23a) and [sitemap guidance](https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/) | Crawlable links, canonical URLs, useful HTML and a maintained sitemap support discovery and grounding. |

The llms.txt index is an explicit experiment for consumers that choose to use it. No ranking or citation gain is attributed to it.

## Published observations and account actions

The same 12-page crawl budget recorded 15 findings before and 5 after release; navigation changes mean the URL sets differ. The new AI Discoverability repo also fetched the exact original 12 URLs again: 11 now declare their intended canonical; the one frozen benchmark candidate stays unchanged. All ten maintained sitemap pages return HTTP 200 with individual metadata and matching canonical URLs. [Live audit](published/audit-published.json) · [Canonical responses](published/canonical-pages.json) · [Google post-release observation](published/google-browser-observation.json).

The same unquoted Google queries still show no owned result among the eight standard organic results inspected per query. The Search Console workflow reached the Google owner-account sign-in page. Authenticated property verification, sitemap submission and URL inspection await that login.

## Next indexing actions

1. Completed for release 9ad24df: source publication, CI, Pages deployment, all ten canonical responses and social image. Recheck the added comparison page after the next release.
2. In an owned Search Console property for URL prefix https://susuky.github.io/productive-ui/, submit https://susuky.github.io/productive-ui/sitemap.xml. Inspect the homepage, About, Install and Evidence URLs, Google's selected canonical and indexed-page state. Request indexing for new or changed URLs through the normal interface.
3. Inspect **Settings → Search generative AI**. Record the actual Include, Exclude or Inherit state and effective parent setting. The [official control documentation](https://support.google.com/webmasters/answer/16908024) describes it. This session did not access an owned Search Console account.
4. Repeat the same ordinary Google brand query after publication and retain result order, time, locale and rendered evidence. Acceptance is the owned homepage or repository at the first standard organic position.
5. Use Search Console impressions, clicks, queries and generative-AI performance when account data becomes available. Record query-specific AI citations from their actual engine interface separately.

Provider outcomes remain recorded individually: Google target absent in the inspected results; Search Console actions awaiting the owner login; AI citations unobserved.

## Published repository identity

The GitHub homepage already points to the correct public origin. Published description:

> A UI/UX design engineer skill for coding agents. Build distinctive interfaces, evolve real product workflows, and inspect working examples, browser checks and independent reviews.

Existing topics already cover agent-skills, design-engineering, ui-ux, accessibility, design-systems, codex, claude-code, cursor and playwright. Keep these relevant terms.

The README explains the same product workflow:

> Productive UI is a UI/UX design engineering skill for coding agents. Describe what you want to build or improve; the agent chooses a visual direction, implements the complete journey, and checks the result on desktop and phone.

Public navigation: [Use the skill](../install/) · [Working products](../) · [Evidence and reviews](../evidence/).

## Owned files

Metadata edits:

- docs/index.html
- docs/arena/index.html
- docs/cases/index.html
- docs/demo/index.html
- docs/studies/margin/index.html
- docs/studies/festival/index.html
- docs/studies/squoosh/index.html

New resources:

- docs/about/index.html
- docs/install/index.html
- docs/evidence/index.html
- docs/reference.css
- docs/reference.js
- docs/sitemap.xml
- docs/llms.txt

Approved homepage refinements: docs/index.html and appended rules in docs/home.css.

Evidence and reproducer: docs/discoverability/ and scripts/verify-discoverability.mjs.

README, installable skill source, frozen candidates and independent review scores were not edited by this discoverability change.

## Extracted installable workflow

[AI Discoverability](https://github.com/susuky/ai-discoverability) contains the reusable SEO/GEO/LLMO skill, a standard-library HTTP audit, twelve tested cases, a fresh-context implementation experiment and this live Productive UI case. Its public install completed in 3.151 seconds using an existing npm cache and a fresh target directory.
