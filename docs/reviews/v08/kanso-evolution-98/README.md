# Kanso 98 — predictable notebook creation and readable document identity

The Notebook section now creates a top-level notebook regardless of the currently selected notebook. The document toolbar grows with its title and breadcrumb when text is enlarged. The two changes address the independent [review 92](../kanso-cold-92/phase1.md), whose original **97/100** score remains attached to build 89.

## Matched native observations

| Operation or state | Before: integrated 89 | After: 98 |
| --- | --- | --- |
| Select the Inbox notebook through its tree heading; use the plus beside Notebook | Parent defaults to Inbox; exported parent_id is inbox | Parent defaults to top level; exported parent_id is null |
| Desktop, true 2× text: toolbar height | 48px | 78px |
| Desktop, true 2× text: upper title glyph position | y −13px, visibly cropped | y 2px, fully inside the toolbar |
| Complete imported note | 6,061 characters retained | 6,061 characters retained |
| Original document/history/Markdown archive members | 21 directly byte-equal | 21 directly byte-equal |

Both notebook observations import the same complete native ZIP into fresh runtimes. They operate the same Inbox tree heading, section plus and Save control, then download the native workspace again. Every original note, link and version remains field-for-field equal.

[Notebook creation measurements and native records](../../../../evidence/v08/kanso-evolution-98/notebook-section-comparison.json) · [Native replay](verify-notebook-section.py)

| Before | After |
| --- | --- |
| ![Notebook section inherits Inbox](../../../../evidence/v08/kanso-evolution-98/baseline-inbox-notebook-section.png) | ![Notebook section creates at top level](../../../../evidence/v08/kanso-evolution-98/candidate-inbox-notebook-section.png) |

The toolbar comparison covers **16 matched before/after states**: 1440×960, 390×844, 320×568 and 390×480 at normal size and true 2× text. Every non-root element, including SVG, participates in the enlargement measurement; the root remains 16px with zoom 1. The complete note remains equal at every candidate state, document width fits, and the title and trigger fit inside the toolbar.

[Complete measurements](../../../../evidence/v08/kanso-evolution-98/verification.json) · [Matched replay](verify-matched.py) · [Original archive member comparison](../../../../evidence/v08/kanso-evolution-98/candidate-native-members.json)

| Before | After |
| --- | --- |
| ![Desktop title cropped at true 2× text](../../../../evidence/v08/kanso-evolution-98/baseline-1440x960-2x.png) | ![Complete enlarged title and breadcrumb](../../../../evidence/v08/kanso-evolution-98/candidate-1440x960-2x.png) |

## Actual product

The actual Kanso source passed type checking and its production build. The two changed frontend paths were published into the existing service on **2026-12-06 at 17:50 UTC**. All twelve referenced assets match the built bytes. The existing container, process, environment and mounts remained the same.

The public entry returned HTTP 200 and displayed its existing “Kanso 登入” access page. The upstream application served the expected compiled entry and assets; both observations are recorded with their actual scope.

[Source patch](source.patch) · [Changed frontend paths](frontend-manifest.json) · [Deployment](../../../../evidence/v08/kanso-evolution-98/deployment/deployment.json) · [Public browser observation](../../../../evidence/v08/kanso-evolution-98/deployment/public-browser.json)

## Reproduction history

The notebook default depends on how Inbox was selected. The initial all-notes scope and the top-level Inbox filter already defaulted to top level in both builds. Three initial probes used those scopes and failed the expected-before assertion; their source, screenshots and logs remain intact. The passing comparison selects the Inbox notebook through its own tree heading, reproduces its inherited parent in build 89, and verifies the top-level parent in build 98.

Fresh review 99 receives only the frozen build for its first phase. Its eventual score belongs to that separate operation and preregistered rubric.
