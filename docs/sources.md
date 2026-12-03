# Sources and design influences

Productive UI combines task-oriented review, deliberate visual decisions, and reproducible comparisons. The chapters in the installable skill are original guidance with links to the relevant primary documentation.

Public repository descriptions and the primary references below were reviewed on December 4, 2026. Use each project's current release and invocation when including it in an evaluation.

## Project map

| Project | Relevant contribution | Productive UI application |
|---|---|---|
| [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) | Browser capabilities, compatibility, platform implementation | Choose native behavior against the supported runtime |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | Design extraction, screen generation, visual variants | Understand the existing system and compare coherent directions |
| [Jakub Krehel's Skills](https://github.com/jakubkrehel/skills) | Focused typography, color, layout, motion, and interface review | Connect precise visual decisions to exercised workflows |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Art direction, reference imagery, rendered review | Give a product recognizable character and inspect the result |
| [Impeccable](https://github.com/pbakaus/impeccable) | Product context, visual-system documentation, focused design passes | Keep decisions consistent across existing product surfaces |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Design-system generation and targeted retrieval | Retrieve the knowledge that fits the product and implementation |
| [Hallmark](https://github.com/Nutlope/hallmark) | Distinct visual directions and rendered independent review | Explore substantially different compositions when needed |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | Editorial diagrams and purposeful visual relationships | Make flow, ownership, and dependencies legible |
| [Apple Design Skill](https://github.com/dickwu/apple-design-skill) | Platform-aware HIG review across implementation frameworks | Match navigation and input behavior to the target device |

The evaluation protocol uses the same task and acceptance gates for every candidate. See the installed [evaluation reference](../skills/productive-ui/references/evaluation.md).

## Primary references

| Topic | Source | Skill chapter |
|---|---|---|
| Text contrast | [W3C WCAG 2.2 contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | [Color](../skills/productive-ui/references/color.md) |
| Control and graphical contrast | [W3C non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) | [Accessibility](../skills/productive-ui/references/accessibility.md) |
| Target size | [W3C target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | [Layout](../skills/productive-ui/references/layout.md) |
| Enlargement and reflow | [Resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow) | [Accessibility](../skills/productive-ui/references/accessibility.md) |
| Modal behavior | [WAI-ARIA dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | [Accessibility](../skills/productive-ui/references/accessibility.md) |
| CJK text | [W3C Chinese layout requirements](https://www.w3.org/TR/clreq/) | [Typography](../skills/productive-ui/references/typography.md) |
| Numeric typography | [MDN font-variant-numeric](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric) | [Typography](../skills/productive-ui/references/typography.md) |
| Perceptual palette controls | [MDN OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch) | [Color](../skills/productive-ui/references/color.md) |
| Motion preference | [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) | [Motion](../skills/productive-ui/references/motion.md) |
| Composition input | [MDN isComposing](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing) | [Interaction](../skills/productive-ui/references/interaction.md) |
| Apple controls and text | [Apple accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [typography](https://developer.apple.com/design/human-interface-guidelines/typography) | [Platforms](../skills/productive-ui/references/platforms.md) |
| Android controls and adaptation | [Compose accessibility](https://developer.android.com/develop/ui/compose/accessibility/api-defaults), [adaptive apps](https://developer.android.com/develop/ui/compose/layouts/adaptive) | [Platforms](../skills/productive-ui/references/platforms.md) |
| Wear OS interaction | [Wear OS accessibility](https://developer.android.com/training/wearables/accessibility) | [Platforms](../skills/productive-ui/references/platforms.md) |

## Applying sources

Use official standards for measurable requirements and platform documentation for current behavior. Treat the skill's suggested type sizes, transition durations, and composition examples as starting choices to test in the actual product.

The comparison fixtures use original sample data. Public course links can serve as reading references; use original examples, licensed material, or permission-cleared excerpts for redistributed fixtures and screenshots.

When adapting upstream code or text, retain its applicable notices and identify the adaptation in the contribution. The upstream repositories publish their own licenses; this source map credits ideas and links to their implementations.

Productive UI's own distribution terms are in [LICENSE](../LICENSE).
