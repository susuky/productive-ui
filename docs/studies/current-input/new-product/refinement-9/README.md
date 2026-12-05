# Aftertaste — refinement 9

Ready: http://127.0.0.1:5840/studies/current-input/new-product/refinement-9/app/

Opening and closing a saved cup now keeps **記一杯** available. Drafts are retained when editable values differ from the saved cup, or when a new cup contains entered work. Reverting fields to their saved values clears that draft. Existing genuine drafts survive closing, reload and resume; inspecting another unchanged cup preserves a new draft already in progress. Old unchanged A8 drafts are retired on opening A9, while actual A8 edits remain available.

The existing custom-flavor action stays horizontal. Origin and roaster use wrapping text fields in the existing form grid; they reflow to one column when the available width cannot support both. Their values and backup field names are unchanged.

## Observed before and after

The actual cold19 authored backup was imported through the product's file input in private contexts for both versions. At 320 px the origin and roaster fields change from 133 px to 278 px wide. At exact 2× typography, the 390 px Add action changes from a two-line 86 px box to a horizontal 56 px box. The 320 px roaster field grows to 185.22 px high and displays its full value without an internal clipped line. Short-phone screenshots show the full bilingual roaster value above the existing footer.

Matched viewports: 1440 × 900, 390 × 640, 320 × 568 and 390 × 480. The frozen ordinary-cold-19 method snapshots body and every descendant before any mutation, then assigns 2× absolute font px and resolved line-height px. All 408 font samples are exact in each before/after state. The browser verifies 403 numeric line heights; five native SELECT controls continue to report computed normal after receiving the doubled inline value. No page-width overflow occurred.

## Operated continuity and files

- Unchanged edit and change-then-revert return to the new-note action.
- Real edit drafts and new drafts survive close/reload/resume with exact text.
- Inspecting another saved cup preserves a pending new draft.
- New save, edit save, reload, archive and Undo completed.
- Keyboard Tab/Enter adds a custom flavor; touch removes it and closes a clean form.
- The actual downloaded JSON contains eight notes. All original seven records remain exactly equal by ID; the extra note is the explicitly authored refinement test.
- A fresh context imported that actual download and restored every record exactly, including paragraph breaks and the full origin/roaster values.
- Actual A8-to-A9 navigation verifies both unchanged-draft retirement and genuine legacy-draft retention.

The active editor audit reported zero findings at its documented scope. Portable workspace measurements use explicit selectors in paired-meter-final.json, with equal 1440 × 900 viewports, imported data, open editor state and zero page scroll. The form's workspace height is unchanged. Python repository checks and changed JavaScript syntax checks passed.

Source changes: app/app.js, app/index.html and app/styles.css. Source patch, verification.json and provenance.json are frozen alongside this report. Raw attempts, exact font snapshots, actual downloads and screenshots are in evidence/v08/current-input-new-product-refinement-9/. No new score, commit or push was made; A8 and its frozen verdict remain unchanged.
