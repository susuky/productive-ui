# Mend — mobile overlap decisions

**Task.** A repair-café helper uses a phone while running Saturday's six sessions. Tap an overlap, decide where the volunteer should stay, save the assignment, and keep all entered notes and the existing undo history.

**Preserve.** The supplied interface's green masthead, warm paper, date serif, chronological ledger, full times, direct handover editor, local save key, filters and exports. The existing rendered app is the design reference for this refinement.

**Chosen direction.** Paired repair tickets show both full session titles, times, workbenches and resulting crews together. Green identifies the assignment being kept. The suggested selection preserves a sole-volunteer session when one exists; the user can choose either session, with the unstaffed consequence shown before saving. The source volunteer group and overlap text share one large touch target. Session titles now carry the same serif character as the date and comparison sheet.

**Alternatives.** Both phone compositions were rendered and operated with the same Priya/Toasters/Clothes fixture: explorations/paired-tickets.html and explorations/timeline.html. The timeline adds a second representation of the same interval and pushes the save action to the bottom of the 660 px frame. Paired tickets keep the complete decision visible. The selected version uses a stronger green selected surface and preserves the familiar ledger around it.

**Observed gain.** Before: Edit Clothes → uncheck Priya → Save (3 actions), while the other session's crew is absent from the editor. After: tap the overlap → Save assignment → Done (3 actions using the suggested choice), with both resulting crews visible before committing and an immediate Undo afterward. This is a comprehension/control improvement. The final 390 × 660 first frame has 3 complete records; both comparison cards fit within the active sheet. Full names, peer session titles, exact overlap minutes, 44 px primary actions, direct notes and edit controls remain available.

**Verification.** The real browser replay checks initial data equality, single-assignment mutation, both Undo paths, immediate reload, filters and focus after rows leave the view, saved and failed storage writes, deliberate unstaffing, existing suggested moves, handover notes, HTML/CSV downloads, 320 px width and 375 px landscape height. Six auditInterface runs have no findings. Additional checks cover resolving every overlap, two successive Undo operations, long titles, print and opening the standalone export by file URL. Evidence and runnable verification are in evidence/.

**Next opportunity.** An event-day current-time jump would help when Saturday is underway. This pass keeps the complete chronological schedule and concentrates on resolving the two actual entered conflicts.
