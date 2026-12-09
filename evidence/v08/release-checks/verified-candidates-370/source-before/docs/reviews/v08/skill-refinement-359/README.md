# Productive UI Skill — candidate 359

359 is a complete 60-file candidate from the frozen 357 after snapshot. It changes nine existing files and includes the operated Soundings implementation, complete original data, matched before/after evidence, two rendered compositions and runnable tools.

## Entry points

- [Complete candidate Skill](after/) and [unchanged before snapshot](before/).
- [Changed files](changedfiles.json) and [complete Skill source diff](source.diff).
- [Neutral ordinary-task reviewer entry](reviewer-entry.md).
- [Selected Soundings source](../../../../.artifacts/skill-refinement-359/soundings-after/), [second composition](../../../../.artifacts/skill-refinement-359/soundings-route-b/) and [exact original 14-file source](../../../../.artifacts/skill-refinement-359/soundings-before/).
- [Complete runnable source archive](../../../../.artifacts/skill-refinement-359/soundings-359.tar.gz) and [complete Soundings diff](Soundings-source.diff).
- [Complete original records, history and pending work](../../../../.artifacts/skill-refinement-359/original-full-day-with-pending.json).
- [Full evidence directory](../../../../evidence/v08/skill-refinement-359/) and [archival source designation](../../../../evidence/v08/skill-refinement-359/ARCHIVAL.md).

This builder report records implementation and observed outcomes. It assigns no self-score.

## Source and attribution

The starting Skill is [capture-precision-357/after](../capture-precision-357/after/), including the previously measured 0.001 CSS px SVG geometry handling. All 60 before files were compared to that source using complete bytes. The after tree has the same 60 paths. [The comparison record](../../../../evidence/v08/skill-refinement-359/skill-source-comparison.json) lists both full trees.

The builder read the sealed [353 report](../kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md), [353 score record](../kanso-cold-353/phase2/PHASE2-SCORE-SEALED.json) and [354 adoption review](../atlas-cold-354/phase2-skill-adoption-review.md). Those evaluations remain unchanged.

Soundings is the fictional field-log product made by reviewer 353 while using the Skill. Its original source comes from .artifacts/kanso-cold-353/phase2/harbour-original/. The later narrow revision in harbour/ was also inspected. Its saved work comes from final-full-day-with-pending.json. Findings about Soundings belong to that reviewer-built product. The formal Kanso and Training Atlas repositories were read-only.

The added capture case uses the original [354 portable HTML](../../../../evidence/v08/atlas-cold-354/phase2-active-editor-capture/screen.html). Its complete original bytes were compared again after replay. The separate 353 portable replay and existing 357 negative controls remain prior evidence.

## Skill changes

| Existing file | Concrete change |
|---|---|
| scripts/apple-guidance.py | Match complete normalized terms and common inflections; avoid matching “text” inside “context.” |
| data/apple-guidance.json | Add five inspected text-view/Undo entries and ordinary keyboard-obscuration vocabulary. |
| data/apple-frameworks.json | Add native AppKit, UIKit and SwiftUI implementation routes. |
| references/apple-guidance.md | Show ordinary multiline queries, native routes and actual source-read dates. |
| SKILL.md | Carry Redo, pending drafts and the return-to-record sequence into existing interaction guidance. |
| references/interaction.md | Explain native editing versus committed history, full immutable values and visible commands. |
| references/charts.md | Explain the rendered size of scaled SVG labels and responsive plotting at reading size. |
| references/brand-production.md | Develop the existing harbour example with independent measurements, a staff/brass identity and two compositions. |
| scripts/capture-design.mjs | Preserve sampled textarea content width before restoring caret and scroll. |

Existing art-direction rules already required two materially different compositions and active-state comparison. The concrete example and working product were improved within those rules.

## Apple lookup: actual official reads

The original natural query was operated against both versions:

~~~sh
python3 scripts/apple-guidance.py multiline text editing \
  --platform macos --framework appkit --limit 2 --read --article \
  --cache-dir <owned-source-archive>/apple-official-cache --format json
~~~

Before returned context-menus/photo-editing and a null implementation route. After returned nstextview/text-views and a concrete AppKit route. Both actual articles returned HTTP 200. The NSTextView source response contained 48,894 bytes; the full article, HTTP response and command output are archived.

The implementation guidance was read: NSTextView handles selection and editing; allowsUndo and the document/responder UndoManager provide the applicable implementation path. The HIG Text views source covers long multiline content, selection, scrolling and legibility. Additional direct primary reads include allowsUndo, NSDocument undoManager, SwiftUI TextEditor and environment UndoManager.

Ten matched cases used the real CLI entry point and complete source reads:

| Ordinary request / platform | Before IDs | After IDs |
|---|---|---|
| multiline text editing / macOS AppKit | context-menus, photo-editing | nstextview, text-views |
| multiline text editing / iOS UIKit | typography, context-menus | uitextview, text-views |
| multiline text editing / iPadOS SwiftUI | typography, context-menus | swiftui-texteditor, text-views |
| undo saved changes / macOS AppKit | undo-and-redo, nsdocument | undo-and-redo, nsdocument |
| keyboard covers the text field / iOS UIKit | text-fields, virtual-keyboards | keyboard-layout-guide, text-fields |
| search sidebar compact / iPadOS SwiftUI | search-fields, sidebars | search-fields, sidebars |
| save document close window / macOS AppKit | nsdocument, file-management | file-management, nsdocument |
| edit a photo / iOS UIKit | photo-editing, edit-menus | photo-editing, uitextview |
| live activities / iOS ActivityKit | live-activities, live-photos | live-activities, live-photos |
| 多行文字編輯 / macOS AppKit | no result, exit 2 | nstextview, text-views |

All ten final after cases returned successfully and included their expected applicable topics. The photo query's second result is retained in the table. The first implementation attempt still missed the keyboard layout guide for “covers the text field”; that failed run remains in apple-matched-full/.

[Complete final cases](../../../../evidence/v08/skill-refinement-359/apple-matched-final/results.json) retain every exact command, complete stdout/stderr, raw HTTP body, headers/status and full article cache. [Direct official responses](../../../../evidence/v08/skill-refinement-359/apple-official-http/) preserve the source inspection. These are archival snapshots; maintained links remain official Apple URLs in the Skill.

## Soundings: complete native and saved-action history

The original app supported native textarea Undo. Its saved correction could be undone but offered no Redo. The original failure record preserves native typing success, saved Undo, the missing Redo control and the ineffective saved Redo shortcut.

The implementation keeps complete immutable note strings in per-observation history/redo arrays. A saved action changes its intended note and retains other records, historical values and unfinished work. Unchanged Save keeps the redo branch; a new committed edit after Undo starts a new branch.

Native typing commands stay in the focused textarea. Touch Undo/Redo lives in the existing editor group; correction Undo/Redo lives beside Edit note. Application shortcuts apply outside editable fields. Fresh and existing storage both retain the complete original day, its historical morning/midday notes and its unfinished evening note.

The [main journey record](../../../../evidence/v08/skill-refinement-359/journeys/full-results.json) and traces cover desktop 1440, touch 390 and touch 320:

1. Open all original work and Save unchanged.
2. Insert a meaningful bilingual correction through native keyboard input.
3. Use native toolbar and keyboard Undo/Redo; compare full values.
4. Save, Undo, Redo, Undo again, then correct another observation.
5. Return, reload and Redo the first correction.
6. Save unchanged after Undo and use the saved Redo shortcut.
7. Open the full original evening draft, reload and preserve it.
8. Download the complete day and compare all records, drafts, history and redo values.

A separate [selected-replacement journey](../../../../evidence/v08/skill-refinement-359/selected-replacement/results.json) replaces the original phrase “north edge of the landing,” uses native keyboard Undo and touch Redo, then saves. After Undo, it saves a different complete version. The old redo branch becomes unavailable; original history, other observations and the evening draft remain equal.

All comparisons use full values. Archives contain the complete input, every resulting state and complete exports.

## Composition and legibility

Two working compositions use the same complete observations and selected record.

**A, selected:** a dark green measuring instrument beside an open field note. Separate staffs preserve independent measurements. A brass selection ring repeats the reading-staff identity. Aligned numeric tabs keep all three values together; serif prose carries into native editing.

**B:** a narrow observation ledger beside a wider white reading sheet, with the chart below the ledger and a stronger sans-serif title. This composition gives sustained annotation more area.

A was selected because comparing observations and correcting the selected note is the recurring task. B remains runnable. Initial and final photographs are preserved separately.

- [A desktop](../../../../evidence/v08/skill-refinement-359/final-screens/soundings-after-1440.png) and [B desktop](../../../../evidence/v08/skill-refinement-359/final-screens/soundings-route-b-1440.png).
- [A 390](../../../../evidence/v08/skill-refinement-359/final-screens/soundings-after-390.png) and [A 320](../../../../evidence/v08/skill-refinement-359/final-screens/soundings-after-320.png).
- [Complete matched measurements](../../../../evidence/v08/skill-refinement-359/final-composition-observations.json).

The original effective axis size was 7.8515625 CSS px at 390 and 6.3984375 CSS px at 320. Both final compositions retain 14 CSS px at 1440, 390 and 320. Actual rendered SVG dimensions, stable text nodes and measured label widths retain enlargement and arrange full labels. The layout explains the relationship without an extra descriptive banner.

The first text200 attempt is retained in text200-first/: all four cases could save the whole note but showed overflow; root enlargement also replaced 22 SVG nodes. The next run solved visible layout and initial enlargement but still replaced one unit node on Save. The final [text200-complete record](../../../../evidence/v08/skill-refinement-359/text200-complete/results.json) covers 320/390 in root and fixed-root 200% modes. All four retain complete enlargement through Save, no overflow/axis overlap, exact save/reload values, zero axe violations and zero rendered findings.

The [six normal audits](../../../../evidence/v08/skill-refinement-359/final-audits/results.json) cover reading and editing at 1440/390/320: zero axe violations and zero rendered findings, with full values and document/client widths retained.

## Native Chrome 200%

The owned extension uses chrome.tabs.setZoom; getZoom reports 2. Browser metrics change from 1440×1000 CSS px / DPR 1 to 720×500 / DPR 2. The complete note is edited, saved, undone, redone and reloaded at native zoom. Full original pending work stays equal, and axe/rendered audits have zero findings.

The first full-page screenshot request produced a cropped 713 px rectangle at native zoom; the original remains in native-chrome200/. The final run stores actual viewport captures and an Xvfb window capture, with exact image dimensions/browser values in native-chrome200-window/results.json. Zoom is reset to 1; the owned context/profile is closed and removed.

## 354 portable capture: a real scrollbar-width difference

The original cold failure was reproduced: scroll Y 236 became 209.

| Measurement | Headed source | Original headless replay |
|---|---:|---:|
| textarea outer width | 672 | 672 |
| client width | 655 | 670 |
| text width after padding | 623 | 638 |
| scroll height | 494 | 467 |
| restored scroll Y | 236 | 209 |

The additional 15 px text width changed wrapping by one 27.2 px line. Value, selection, focus and outer geometry stayed equal. A scrollbar-gutter: stable trial still failed and is retained.

359 records the textarea's sampled text width. When the replay has extra available width, equivalent right padding restores the content width before caret/scroll replay. The [complete benchmark](../../../../evidence/v08/skill-refinement-359/capture354/benchmark.json) records:

- Original frozen capture: scroll mismatch 236 → 209.
- Capture made with before Skill: the same mismatch.
- Capture made with after Skill: verified, zero actionable differences, scroll 236 retained.
- Negative control removing scroll replay: fails, 236 → 0.
- Original 354 HTML remains equal in complete bytes.

The existing 0.001 CSS px geometry handling is unchanged. Scroll tolerance is unchanged. Complete source/replay receipts, full textarea values, focus, selection, screenshots and the failed trial remain available.

## Run and reproduce

From the repository root:

~~~sh
python3 -m http.server 26960 --bind 127.0.0.1 --directory .artifacts/skill-refinement-359
~~~

Open http://127.0.0.1:26960/soundings-after/. The alternative is http://127.0.0.1:26960/soundings-route-b/?composition=ledger.

[Verification tools](tools/) use the repository's installed Playwright/axe packages. CDP tools connect to owned port 26969. The headed launch uses two separate processes:

~~~sh
Xvfb :359 -screen 0 1600x1200x24 -nolisten tcp
~~~

~~~sh
DISPLAY=:359 /usr/bin/google-chrome --no-sandbox --disable-dev-shm-usage \
  --no-first-run --no-default-browser-check --remote-debugging-port=26969 \
  --user-data-dir=.artifacts/skill-refinement-359/chrome-profile \
  --window-size=1440,1000 --force-device-scale-factor=1 about:blank
~~~

Run the chosen tool with node or python3 from the repository root. Soundings journeys, selected-replacement, text200-complete, final-audits, render-final-compositions and capture354-benchmark operate the actual browser. Native-chrome200-window launches its own context on :359 and removes its profile. Apple-matched-final operates both CLI versions and archives every actual source read.

The apply-* and refine-soundings-layout Python files are archived construction operations using ROOT, D, E and A from the single JSONL worker. Final source already contains those edits. Worker-input.jsonl and worker-runs preserve the exact operations and complete output. The matched original-app journeys seed the full saved 353 work while keeping its original 14 source files unchanged.

## Validation and handoff

The evidence directory includes benchmarks.json, final-validation.json, repository-check.log, cleanup.json and worker-completion.json. The repository's maintained-link checker runs unchanged. Python is compiled without generated bytecode, changed JavaScript is syntax-checked, JSON is parsed, and original before snapshots are compared directly to complete source bytes.

Cleanup records the owned child exits, closed ports, Xvfb socket removal and deleted runtime profiles/caches. Explicit archival Apple responses remain evidence. The single persistent worker receives EOF and its output is drained through completion.

No shipping Skill, original evaluation, formal product source or root checker is changed by this candidate. The complete 60-file after tree is the integration boundary.

The final repository checker returned exit 1 for the single external WIP link docs/reviews/v08/actual-refinement-358/gallery.html → README.md. That complete output is preserved. All 359 source, syntax, data, UI and benchmark checks passed. The parent accepted this external finding and will run the full checker in its integration checkout.
