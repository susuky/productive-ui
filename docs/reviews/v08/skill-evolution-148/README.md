# Learning from complete offline work and demanding content

Two existing reference chapters now address the failures observed in independent reviews134–136.

| Observed result | Practical guidance |
|---|---|
| [Atlas134](../atlas-cold-134/phase1-sealed.md): saved offline edits could not leave through the complete native backup | Relaunch fully offline, edit and reload, then export through the native control and import the actual file into a fresh workspace |
| [Kanso135](../kanso-cold-135/phase1-report.md): complete records survived, while an offline parent collection omitted its descendants | Compare online/offline collection membership and ordering, including nested children |
| [Kanso135](../kanso-cold-135/phase1-report.md): repeated complete long titles expanded the tree and list | Give each repeated representation a clear visual role and measure its cost to the working content |
| [Ordinary136](../ordinary-cold-136/report.phase1.md): unused editor height and a tall long-title cover displaced actual work | Measure the editor's bottom edge, bound decorative artwork and keep full identity, deciding facts and action together |

The frontend guidance also asks the implementer to preserve native archive sections beyond the current screen and measure redundant backup work during ordinary saves. The Atlas139 implementation is exercising that exact cost through three actual local edits, remote changes and source imports.

The change adds two paragraphs to the existing frontend-engineering and layout references. The primary Skill entry, installation command, original review rubrics and frozen product versions are retained.

[Exact patch](source.patch) · [Source preimages, resulting text and change record](https://github.com/susuky/productive-ui/tree/main/evidence/v08/skill-evolution-148)

## Validation

The existing maintained-link check passed (exit 0), retaining its 453 historical frozen-submission warnings. The scoped whitespace check also passed (exit 0). [Validation receipt](https://github.com/susuky/productive-ui/blob/main/evidence/v08/skill-evolution-148/validation.json) records both outcomes. Product follow-ups139,140 and141 retain their own concrete implementation, native-data and rendered evidence.
