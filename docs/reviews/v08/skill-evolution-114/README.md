# Skill evolution 114 — framework versions and Chinese intake briefs

**The shipping catalog now keeps an installed framework version attached to the named framework and recognizes the observed Chinese community-repair brief.** Eleven before/after requests and the same eleven installed CLI requests pass. The repository check also passes.

The input is the frozen [Kanso106 package review](../kanso-cold-106/phase2.md), which tested commit `3984ce8105401f9104e05fb9cf739c2d2356697c`. Its original three judgments remain **Conditional / Yes / Conditional** in the order sole-skill adoption, autonomous product evolution, and novice world-class output.

## Observed problem and behavior

| Actual request | Before | Integrated behavior |
| --- | --- | --- |
| `search react keyboard form --kind stack --version 19` | The React match also applied version 19 to React Native and returned `https://reactnative.dev/docs/19/accessibility`, observed HTTP404. | React receives project version 19. The related React Native match keeps its unversioned official source and receives no React project version. |
| Explicit React Native 0.82 or 0.75 | The CLI manufactured a versioned documentation URL. | The CLI points to the official version index and tells the host to follow the provider's published release link, then its Accessibility guide. |
| Generic keyboard/forms query with version 19, or `react vue` | An otherwise matching framework could inherit the version. | The result asks for one named stack and leaves individual matches unversioned. |
| Chinese community-repair intake request, with or without spaces | No catalog result. | The civic intake composition matches the observed repair, volunteer, receiving, and handoff vocabulary. Unmatched terms remain visible. |
| Existing Chinese bookshop request | Field-notes match. | Same match retained. |
| Unrelated `急診病床分流` | No result. | No result retained. |

Version binding uses the most specific explicit framework name in the query; equal-specificity ambiguous names remain unbound. The existing JavaFX installed-version route remains available for an explicitly named JavaFX request. No framework version is inferred from another stack's match.

The civic catalog entry describes a concrete working surface: urgency, item identity, ownership and an editable handoff note. It extends the existing intake composition and bilingual search vocabulary. The query's unrecognized requirements remain in `unmatched_terms` for the host to resolve in the product.

## Official source observations

The actual HTTP observations retained the original React Native19 **404** and confirmed **200** for the React reference, React Native's version index, the published React Native0.82 Accessibility guide, and JavaFX21 TableView reference.

The [official React Native version index](https://reactnative.dev/versions) publishes [0.82 documentation](https://reactnative.dev/docs/0.82/getting-started) on its current documentation host and [0.75 documentation](https://reactnative-archive-august-2025.netlify.app/docs/0.75/getting-started) on its archive host. The CLI therefore follows the provider's index instead of constructing an archive location. [React's version policy](https://react.dev/versions) is available separately for React projects.

- [Complete before/after CLI outputs](../../../../evidence/v08/skill-evolution-114/cli-comparison.json)
- [Original HTTP observations, including the404](../../../../evidence/v08/skill-evolution-114/official-source-observations.json)
- [Retained official version-index HTML](../../../../evidence/v08/skill-evolution-114/native-versions-source.html)
- [Resolved provider-published release links](../../../../evidence/v08/skill-evolution-114/verification.json)

## Verification and retained failed attempt

The matched replay executes **22 CLI invocations across11 requests**. After exact preimage comparison and integration of the two source files, another **11 installed CLI invocations** match their staged results completely.

The first verification run printed `CLI114_PASS11`, then failed while extracting the official version table. Its parser expected version values in `td`; the provider uses `th` and omitted table closing tags. The original script, failed log and empty extraction remain intact. The bounded follow-up reads the actual published Documentation anchors from the retained source HTML and verifies both current-host and archived-host links. It reuses the already recorded CLI and HTTP observations.

- [First verification script](verify.py) and [original failure](../../../../evidence/v08/skill-evolution-114/verification.log)
- [Source-index follow-up](verify-source-index.py) and [successful result](../../../../evidence/v08/skill-evolution-114/verification-v2.log)
- [Installed CLI results](../../../../evidence/v08/skill-evolution-114/installed-cli-probes.json)
- [Repository check](../../../../evidence/v08/skill-evolution-114/repository-check.log)
- [Exact integration record](../../../../evidence/v08/skill-evolution-114/integration.json)
- [Source patch](source.patch) and [integration script](integrate.py)

The frozen Kanso106 score and package judgments are unchanged. This record establishes the concrete source correction and its replay; subsequent cold reviews assess the integrated package.
