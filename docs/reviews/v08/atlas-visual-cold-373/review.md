# Training Atlas — independent visual review 373

## Decision

**Choose candidate A. A: 8.1/10. B: 7.3/10.**

A has the stronger first impression and the clearer identity for a training product. Its forest-green field, lime action color, condensed headings and weight-plate-like emblem form a coherent visual language. The populated version turns that language into a clear active-workout hierarchy. B has a considered paper-journal character and a useful desktop arrangement, but its mobile content order and oversized date treatment weaken the daily experience.

The criteria were written before opening either candidate. All twelve supplied screenshots were inspected directly through native `view_image`, in six matching pairs. Source-image references and per-pair observations are recorded in `evidence/v08/atlas-visual-cold-373/inspection-log.json`.

## Scores

| Criterion | Weight | A | B |
| --- | ---: | ---: | ---: |
| First impression and composition | 20% | 8.4 | 7.7 |
| Distinctive training-product character | 15% | 8.6 | 7.5 |
| Daily task entry and hierarchy | 30% | 7.8 | 7.1 |
| Populated-state legibility and usefulness | 20% | 8.1 | 7.3 |
| Empty-state and responsive execution | 15% | 7.9 | 6.8 |
| **Weighted overall** | **100%** | **8.1** | **7.3** |

## What the screenshots establish

### First impression and character

**A is impressive immediately.** The empty desktop screen is bold and recognizably athletic, and the mobile crop of the emblem looks deliberate. The large emblem is an identity device that belongs to this product; the bright primary action is easy to find at both phone widths. The populated screen retains the same colors and typography, so the visual character survives beyond onboarding.

**B is polished and calmer.** The ruled-paper surface and large calendar date produce a training-journal mood. Its empty desktop composition is more restrained and shorter than A. On phones, however, the date becomes a separate 136 px panel above the task, while the page header already displays the date. The treatment adds less useful information than its visual weight suggests.

### Everyday work

**Continuing a workout is clearer in A.** The populated desktop card gives the workout name, progress, action and two exercises one compact horizontal region. On phones the reading order remains workout name → continue action → exercises. The lime button and lime weight figures give the eye an effective route through the dark card.

**B has a real desktop advantage for the journal.** Today’s log begins beside the active workout near the top, and more of the training-trends chart is visible in the first viewport. The active-workout card takes substantially more height and wraps the workout title, though, making the overall hierarchy less direct.

In both versions, recording and reviewing are recognizable through the log, recent-workout and exercise-progress regions. **Planning is the weakest visible daily entrance:** desktop puts it inside “Plan & review,” while phones offer the generic “More.” A person arriving specifically to plan tomorrow has a less direct starting point.

### Empty, populated and screen-size comparisons

| State and width | Preferred | Visible reason |
| --- | --- | --- |
| Empty, 1440 px | A | The emblem, contrast and headline create the stronger first impression. B is quieter and more compact. |
| Populated, 1440 px | A, narrowly | The active-workout hierarchy is stronger. B exposes Today’s log and more of the trends chart earlier. |
| Empty, 390 px | A | Start workout begins around y=299; B begins around y=429 after the repeated date panel. |
| Empty, 320 px | A | A retains its identity and clear action around y=287. B still places the action around y=429. |
| Populated, 390 px | A | A puts the workout title before the action and exercises. B places the title below both exercises. Today’s log begins roughly 65 px later in B. |
| Populated, 320 px | A | The same content-order advantage survives. Both keep the essential bottom navigation readable; A shows more of the recent log above it. |

## Two highest-value improvements

1. **Give planning an explicit place in the existing navigation.** Expose “Plan” within the current desktop navigation and phone bottom navigation. Use the existing “More” area for the remaining secondary destinations. Keep this within the current navigation footprint so planning gains visibility without another row.
2. **Bring progress into the mobile daily overview sooner.** Show the latest three entries in Today’s log, use its existing header link for the complete journal, and follow those entries with Exercise progress. The populated phone screenshots currently devote the rest of the first viewport to repeated journal rows after the active workout; this change would make “What did I do?” and “Am I progressing?” adjacent daily tasks.

## Review record

Task: `c3fe4f73d5944276a1f6c884cdcbdbe1`. Criteria: `docs/reviews/v08/atlas-visual-cold-373/criteria.md`. Evidence: `evidence/v08/atlas-visual-cold-373/inspection-log.json`. This review used the supplied rendered images and created only the two designated review/evidence directories.
