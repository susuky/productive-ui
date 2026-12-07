# Phase 1 sealed product assessment

Sealed at 2026-12-07 16:30:03 UTC. This score will not be revised after reading the Skill, builder rationale, manifest, or first-version evidence.

## Verdict

**90/100. First impression passes. I would use this for the stated small-studio workflow every day. The exact complete-workspace portability condition in the pre-observation world-class gate is not fully met.**

The tool is visually coherent and operationally strong. It feels like a real framing workbench: artwork, customer, due date and quote stay connected; the four live material prices make a customer conversation easy; the original-image viewer is useful on a phone; offline cold reopening genuinely works. The strongest evidence is the successful next action after each transition, including completing an imported draft and completing the same unfinished intake after a cold offline start.

The remaining portability difference is precise: all seven full record objects and the full draft survive by identity, with exact original-image bytes; the exported record-array order changes, and the exported settings.selected value changes from the unfinished draft to sample-101 while settings.id is omitted. The imported draft was visibly displayed immediately after import. This is a partial workspace-context round trip, with the work itself retained. The raw complete-object comparison and the separate identity comparison are both preserved.

## Fixed rubric result

| Dimension | Score | Reason for the deduction |
|---|---:|---|
| Visual quality and first impression | **19/22** | A distinctive warm-paper/forest-green studio identity, balanced desktop split and credible customer quote. Long titles receive nearly the same typographic emphasis everywhere; in narrow lists one job becomes a tall text block. The customer quote exposes intermediate amounts to three decimals, adding small avoidable visual noise. The finish is strong, with more room for deliberate long-content hierarchy. |
| Task comprehension and operational efficiency | **16/18** | New intake, material comparison, next production stage and saving are clear. A status confirmation repeats the entire long work title in a separate queue row; it pushes useful work down even after moving on to another case. The narrow detail view expresses current status through the next-action label and the collapsed customer/status section. |
| Native work correctness and editing | **21/22** | Two exact price calculations, native text Undo/Redo, stage Undo, Save/reload, revisions, quote download and next editing succeed. App-level Undo offers no visible Redo action after the observed status reversal; repeating the stage action is the available route. |
| Durability, recovery and portability | **18/20** | Drafts, all full records, record IDs/codes, original image bytes and subsequent saves survive. Cold offline reopening and offline completion succeed with the server stopped. Record-array ordering and exported selection/settings metadata do not round-trip exactly. |
| Responsive and reading resilience | **10/12** | 390px touch, 320px width and actual browser 200% zoom remain usable without page-wide horizontal overflow. Long-title rows and one-column material options require substantial vertical travel at 320px; notes use a short inner scrolling field. These are recurring efficiency costs rather than blocked actions. |
| Accessibility and feedback | **6/6** | Visible focus, native fields, useful saved/draft messages, native modal keyboard travel, Escape returning to the trigger, accessible essential controls and touch image panning all worked in the observed journeys. |
| **Total** | **90/100** | No observed unresolved P0/P1 core task defect. |

First-impression gate: 19/22 visual and 16/18 task comprehension exceed the sealed 18/22 and 14/18 thresholds. Initial desktop and phone had no blocking clipping.

Daily-use gate: passed. I accept the documented P2/P3 costs because prices and work data were retained and the next visit remains productive.

World-class gate: the numerical and per-dimension thresholds pass, as do the required daily operations and cold offline test. The pre-registered complete portability condition includes ordering and workspace context, so the overall gate is recorded as **not fully passed**. The reason is the observed exact-state difference, not a missing speculative enterprise feature.

## Native evidence

- New F-0107: full long Chinese/mixed-script title, customer, contact, due date, 64.5 × 91.2 cm, original 2048 × 1365 PNG and customer notes. Wood + low-reflection glass yielded NT$2699; aluminum + standard glass yielded NT$2042. These match the supplied perimeter/area formula with final whole-dollar rounding.
- Save/reload: every native form field matched before and after the initial save and the later revision.
- Native text Undo/Redo: a single IME-like text insertion undid and redid exactly. An earlier per-character typing experiment undid one character, as the browser grouped it; this was recorded and not counted as a product failure.
- Native status Undo: making → ready → Undo returned to making. An immediate read briefly preceded rendering; after the UI settled and the status section was expanded, both the form and row showed making, and the next Save retained it. The misleading diagnostic filename is retained with this correction.
- Native customer quote: downloaded HTML was independently opened and visually inspected. It includes the full title, artwork, customer, dimensions, frame/glass, due date, exact price breakdown, final total and complete notes.
- Second intake F-0108 remained unfinished with its original portrait image and missing height. Its native export contained seven records plus one full draft.
- Independent restoration: a brand-new persistent browser profile was verified to lack the review work, then the six demo cases were removed through the UI. Its native export contained zero records and zero drafts. Native import restored the seven records and draft. Identity-keyed full objects, IDs/codes, draft object, and all decoded original image bytes matched exactly. The raw ordered-object comparison reports the ordering/settings differences.
- Next Save after restore: the imported draft was opened, height 61.3 cm entered, and Save/reload completed. The only changed draft fields were height and updatedAt. Eight records, zero drafts; all seven previous full records unchanged.
- Original image on an emulated touch phone: fit-to-screen, 100% natural 2048 × 1365 pixels, native touch pan (scrollLeft 330, scrollTop 445), native original download of 31,352 bytes, byte-for-byte equal to the input. The first tap immediately after the pan did not trigger a download; the settled second tap did. Both results remain in the evidence.
- 320 × 640: document and body width both 320, essential form and saved quote reachable, with visible screenshots of top, bottom and list.
- Real browser zoom: Chrome tabs.setZoom in automatic mode returned factor 2; innerWidth 720, innerHeight 450, devicePixelRatio 2 for the 1440 × 900 outer viewport. No CSS scaling or DPR-only substitute was used. The final scrolled view was captured with native CDP Page.captureScreenshot because Playwright's scrolled screenshot crop at browser zoom was inconsistent. Both original captures are retained.
- Cold offline: every owned Chrome context closed, owned server PID 4040882 exited 0, port 24440 refused connection (111). A newly launched Chrome at about:blank was placed offline before its first product navigation. The full unfinished draft reopened exactly, including original photo. Completing height and saving offline produced eight records, zero drafts and a usable quote download; existing records stayed exact.

## Reproducible issues and costs

**P2 — exported workspace context differs after native restore.** Create a saved case and an unfinished second intake, select the draft, export all, import into a separate empty profile, export again. Full objects match by ID but record order changes; settings.selected and settings.id differ. Evidence: native-workspace-baseline.json, native-workspace-blank.json, native-workspace-restored.json, native-complete-restore-comparison.json, native-restore-identity-and-relations.json. Practical impact observed: the export is not an exact complete-state round trip; the imported draft itself was visible and editable.

**P2 — no visible application Redo following status Undo.** Select a making job, complete production, activate the native Undo control. Making is restored; the Undo notification becomes a restored message and no Redo control is shown. The operator can repeat Complete Production. Evidence: 06-native-action-undo.png, 07-undo-status-mismatch-expanded.png and native-action-undo-partial.json plus undo-save-observation.json. Text-field native Undo/Redo works.

**P3 — long status confirmations consume queue height.** Use the sealed long work title, advance its status and then create another intake. The queue keeps a multi-line message repeating the entire prior title with Undo. Evidence: 09-unfinished-draft-desktop.png.

**P3 — narrow long-content density.** Search the long work title at 390px and 320px, open it and reach the price/options/notes. Full text remains visible, but the title is tall, material choices become one column, and notes require inner scrolling. Evidence: 15-phone-long-search.png and 20–22 narrow screenshots. This is the main daily ergonomic improvement opportunity.

## Tested version and source boundary

URL: http://127.0.0.1:24440/studies/frame-studio/; owned setup helper served docs/.
Chrome 159; observed from 2026-12-07 16:13:55 through 16:27:00 UTC.
Product content read during Phase 1: **none**. Only rendered UI/DOM, native exported files and served-file byte lengths/mtimes were observed.
Key served files:
- docs/studies/frame-studio/index.html: 3913 bytes, modified 2026-12-07T15:12:57.544534+00:00
- docs/studies/frame-studio/style.css: 17361 bytes, modified 2026-12-07T15:41:16.459460+00:00
- docs/studies/frame-studio/app.js: 31474 bytes, modified 2026-12-07T15:48:16.878155+00:00

Full requested-resource metadata is in tested-resource-version.json. No hashes were introduced. Screenshots 01–29 were all actually opened; the separate image ledger distinguishes diagnostic captures from valid visual evidence. The owned server and browser contexts were stopped at the end of Phase 1. The single managed reviewer driver remains alive for evidence/report work.
