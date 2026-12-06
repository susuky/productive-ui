# Skill evolution121 — actual viewport in an operated design capture

The shipping capture utility reads `page.viewportSize()`. A page attached through Chrome DevTools Protocol may have no Playwright-configured viewport even while a complete screen is visible. In the actual reproduced CDP case, that API returns null while the rendered page is1440×817.

The candidate records `innerWidth` and `innerHeight` in the same DOM observation that captures the operated state, then writes that value into capture.json and DESIGN.md. The change preserves the report's existing width/height shape.

## Observed comparison

| Actual operated browser | Configured viewport | Shipping report | Candidate report |
| --- | --- | --- | --- |
| Existing Chrome through CDP | null | null |1440×817, equal to actual page |
| Playwright context |1440×960 |1440×960 |1440×960, equal to actual page |

Both cases use the same complete native Stillwork116 workspace imported with its actual file chooser and confirmation action. The selected document’s complete original title and multilingual body are read through the editor before capture. The native inputs stay exact afterward.

The candidate's static HTML is reopened offline at the observed dimensions. Its complete title and note remain equal. Observed type roles, embedded resource records, failed-resource records and warnings remain equal to the corresponding shipping capture. The replay uses actual Chrome and the unchanged current canonical app.

- [Two-line candidate change](candidate.patch)
- [Actual native replay](replay-capture.mjs)
- [Complete before/after results and original document](../../../../evidence/v08/skill-evolution-121/viewport-native-replay.json)
- [Original capture source](../../../../evidence/v08/skill-evolution-121/capture-before.mjs)
- [Candidate capture source](../../../../evidence/v08/skill-evolution-121/capture-candidate.mjs)
- [Original CDP metadata](../../../../evidence/v08/skill-evolution-121/cdp-before/capture.json)
- [Candidate CDP metadata](../../../../evidence/v08/skill-evolution-121/cdp-candidate/capture.json)
- [Configured-context metadata](../../../../evidence/v08/skill-evolution-121/configured-candidate/capture.json)

The replay exits0 and the candidate passes node syntax checking. Both owned browsers close and the owned temporary CDP profile is removed. The original null metadata and complete before/after outputs remain retained.
