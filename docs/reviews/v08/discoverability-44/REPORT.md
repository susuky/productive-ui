# AI Discoverability — Bing response controls

## Published result

The independent skill repository is published at [055dfee](https://github.com/susuky/ai-discoverability/commit/055dfeeb3a922dea5e241b0f5643f16c20666100). Its [Check workflow](https://github.com/susuky/ai-discoverability/actions/runs/47619101450) completed successfully. The public commit and workflow state were read directly through the GitHub connector.

Install:

```bash
npx skills add susuky/ai-discoverability --skill ai-discoverability
```

## Reproduced gap and repair

The existing audit parsed provider-specific response headers but emitted indexing and snippet observations only for Google. Its existing real HTTP test included `bingbot: noindex`; the Bing exclusion had no corresponding observation or finding.

Three new HTTP regressions failed against the original implementation. The focused implementation change adds independent Bing directive, noindex and snippet fields, their findings, and correct preservation of parameterized AI directives within the Bing header scope. The implementation diff is 9 added lines and 1 removed line.

| Check | Actual result | Evidence |
| --- | --- | --- |
| Original implementation | 3 regression errors | [Original output](../../../../evidence/v08/discoverability-44/bing-before.txt) |
| Revised complete suite | 19/19 pass in 8.966 seconds | [Complete output](../../../../evidence/v08/discoverability-44/bing-after.txt) |
| Controlled HTTP before/after example | 2 error, 4 fix, 4 review → 0 | [Raw before/after example](https://github.com/susuky/ai-discoverability/tree/055dfeeb3a922dea5e241b0f5643f16c20666100/examples/bing-controls) |
| Skill metadata | Valid | [Validator output](../../../../evidence/v08/discoverability-44/skill-validation.txt) |
| Public repository CI | Success | [Run 47619101450](https://github.com/susuky/ai-discoverability/actions/runs/47619101450) |

All 13 published paths belong to this repair, its English/Traditional Chinese documentation and its retained evidence. The original fixture-benchmark reports and all previous Productive UI observations retain their original captures.

## Provider interpretation

Bing's [webmaster guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) describe noindex and content-use controls. Its [snippet announcement](https://blogs.bing.com/webmaster/2020/4/Announcing-new-options-for-webmasters-to-control-their-snippets-at-Bing/) specifies the zero-length snippet setting.

The [AI preference transition](https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d) starts honoring the new AI Training/Grounding settings on 2027-02-01 as Microsoft crawls pages. The updated audit retains their literal response values. Provider references direct the agent to the current dates and the owner's established preferences.

## Google acceptance state

The original target remains the unquoted `productive-ui` query, Google ordinary web results, English/Taiwan, with either the official website or source repository in organic position 1.

The original eight-result observations did not contain either owned target. The later direct browser observation at 2026-12-06T04:52:04.407959Z returned Google's traffic-verification page and retained a null rank with zero organic results observed. [Retained Google record](https://github.com/susuky/ai-discoverability/blob/055dfeeb3a922dea5e241b0f5643f16c20666100/examples/productive-ui/publication-40/google-ui-followup-20261206-40.json).

**The Google first-organic target is not met in the observed record.** The local fixtures record provider indexing and AI citations as unobserved. Productive UI's next public-release search observation remains a separate, dated record under the original query contract.

No new ll1 exec slot or browser session was opened by this subtask. Root's existing worker executed the tests and authorized publication.
