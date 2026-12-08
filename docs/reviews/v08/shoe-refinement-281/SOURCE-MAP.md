# 281 source map

CHANGES.patch is the exact unified diff from the untouched before/ directory to the final source/ directory. The patch replay result records reconstruction of all six final files. frozen-source/ is the reviewer-facing copy. source-map.json gives exact final-file line anchors.

| Change | Final source anchor | Native evidence |
|---|---|---|
| No-op saves preserve record/history/updatedAt | app.js: saveEditor, fieldsOf comparison before Object.assign/history push | observations/stage-edit-undo.json; after-003-before-unchanged.json; after-003-after-unchanged.json |
| Stage correction survives later editing | app.js: stageEventIndex, undoStage; remove the applicable stage event with splice and restore its field | after-003-after-note.json; after-003-undo-after-edit.json; final-stage-matching-and-touch.json |
| Restore equivalent editor trigger | app.js: restoreEditorFocus, saveEditor, discard | keyboard-media-urgency.json; final-matched-original-layout.json |
| Settle queued draft state before closed-editor redraw | app.js: async closeEditor; retain a newly opened editor or user-selected focus | close-race-observed.json; keyboard-tab-raw.json; keyboard-media-urgency.json |
| Full repair/customer commitments precede progress | app.js: renderDetail, working-copy/customer-commitments/stage-actions order | paired original record and stage screenshots at 1440/390/320 |
| Pending editing uses the existing header action | app.js: renderDetail hasPending and resume/edit button | paired pending/normal screenshots; original drafts unchanged |
| Within-24-hours/overdue inline dates | app.js: pickupPriority, pickupLabel; styles.css: due.soon/overdue | keyboard-media-urgency.json; after-320-queue-*.png |
| Concise identifiable customer notification | app.js: notificationText | stage-edit-undo.json (69→53 characters) |
| Accurate download-start wording | app.js: exportAll | completed native download events and cold transfer |
| Visible compact Save, full accessible name | app.js: openEditor; index.html: editor-close SVG/name | actual full-font measurements; keyboard and rendered audits |
| Keep workshop identity while shortening header and reading measure | styles.css: work-ticket, customer-line, facts, working-copy 64ch, mobile rules | final-matched-original-layout.json; native gallery |
| 16px input text and full 200% usable footer | styles.css: editor fields, dialog head/footer; final fixed padding/nowrap rules | after-200-full-root.json; after-200-fixed-root.json; text200-summary.json |
| Final precache requests reload source | sw.js: CACHE and Request cache:reload | full server/Chrome cold offline runs, cold-transfer-final.json |

## Root candidate and subsequent observations

The root candidate is preserved in evidence/v08/shoe-refinement-281/root-candidate-source. Its provisional apply-refinement.py remains untouched for provenance.

The exact patch includes these root additions that were not written back into that provisional script:

- styles.css: `#editor .dialog-foot>div{display:flex}`.
- sw.js: `c.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))`.

The implementation pass then added:

- notificationText using ticket number instead of repeating the complete shoe-condition prose.
- Fixed editor field/footer padding and nonwrapping visible action labels after actual 200% inspection.
- async closeEditor settling the existing queued writes before redraw, while respecting a newly opened editor or a different active control.

manifest.webmanifest and server.cjs remain unchanged. No application dependency or data format was added. Full original data remains outside the source directory.
