# Suggested Skill patch — for review, not applied

Read before proposing: current SKILL.md, references/interaction.md and references/refinement.md.

The current instructions already cover contextual correction/Undo, mobile single-pane journeys, returning focus to the stable current control, preserving adjacent drafts and keeping success feedback in an existing footprint. Those rules do not need another copy.

The specific missing prompt is to discover a direct correction path for an already active relationship. In the ordinary V4 run, the loan detail had no direct correction control, both reservation edit-control counts were zero, and the existing edit form exposed only tool metadata. Native evidence: baseline-run1/results.json, “baseline direct correction availability.”

Proposed insertion after the first paragraph of “Editing in decision order” in references/interaction.md:

> For an ongoing assignment or queued request, offer direct correction of its recorded person, contact, location and date. Save to the same native record, retaining its identity, start or creation time, completed history and queue position. Replay a small correction while an untouched, previously valid date is in the past; compare the full ordered records and neighboring drafts after Save, Undo and reload.

This is the complete suggested wording. No canonical Skill file was changed.
