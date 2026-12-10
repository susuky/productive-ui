# Published result — 434

The reviewed release is [6e43f20](https://github.com/susuky/productive-ui/commit/6e43f20aefb164fc88d1bfe668d8d5d65397388d). The normal main push completed with exit 0.

| Public workflow | Observed result |
| --- | --- |
| [Check 48446396521](https://github.com/susuky/productive-ui/actions/runs/48446396521) | Success |
| [Publish site 48446396568](https://github.com/susuky/productive-ui/actions/runs/48446396568) | Success |
| [Publish install branch 48446396616](https://github.com/susuky/productive-ui/actions/runs/48446396616) | Success |

## Actual public installation

A new Codex project installed from the public skill branch using the documented Skills CLI. The command completed in **4,954 ms, exit 0**. All **60 files / 705,228 bytes** equal the frozen 429 package in full, with no missing or extra files. [Command result](../../../../../evidence/v08/release-checks/completed-reviews-434/28-public-install-result.json) · [Complete file comparison](../../../../../evidence/v08/release-checks/completed-reviews-434/29-installed-complete-values.json).

## Actual published pages

All six observed public URLs return HTTP 200 with complete responses: homepage, Training Atlas study, Kanso study, comparison viewer, llms.txt and sitemap.

Both new studies, the viewer, llms.txt and sitemap match the local final build in full. The homepage's one archived MEND image URL uses the exact release revision where the local prepublication build used main; after this expected build-parameter substitution, its complete response also matches. The original comparison and this one exact substitution remain in [33-public-values.json](../../../../../evidence/v08/release-checks/completed-reviews-434/33-public-values.json).

- [Training Atlas study](https://susuky.github.io/productive-ui/cases/training-atlas/)
- [Kanso study](https://susuky.github.io/productive-ui/cases/kanso/)
- [Full public responses](../../../../../evidence/v08/release-checks/completed-reviews-434/32-public-after-http.json)
- [AI Discoverability before/after case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/product-studies-436)

The public sitemap contains 28 entries, including both new studies. The unchanged AI Discoverability auditor records all three examined pages as HTTP 200 and listed in the explicit project sitemap, with zero findings at each one-page scope. The original default-discovery coverage is retained alongside those runs.

## Runtime closure

The publication controller completed with **exit 0**, fully drained to cursor **112182**, has_more false. Both owned local servers were terminated and no owned child remained. [Runtime closure](../../../../../evidence/v08/release-checks/completed-reviews-434/30-runtime-closure.json) · [Terminal receipt](../../../../../evidence/v08/release-checks/completed-reviews-434/31-terminal-receipt.json).

The product refinements and ordinary-brief review continue in their separate scopes. The original 430/431 product scores and 430 source assessment stay attached to their reviewed versions.

Google rank one remains unmet in the retained completed observation: eight organic results, owned targets absent. This release makes no new Google query. AI-answer citations remain unobserved.
