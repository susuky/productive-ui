# Product review — visual cold review 452

## Decision

**Choose A.** A scores **8.0/10** and B scores **7.7/10**. Both are visually credible daily-note products in the supplied states. Neither reaches exceptional or world-class quality.

A has the more coherent attention hierarchy for repeated reading and revision: a quiet shell, a clear text column, sturdy body text, and expressive headings. B has a more forceful identity through dark navigation and a paper-like document, but the shell and heavy headings outweigh the delicate body text. The gap is small; the daily reading surface decides the choice.

| Independent question | A | B |
| --- | --- | --- |
| Absolute visual/product quality | 8.0/10 | 7.7/10 |
| Would I choose it for daily notes, considered alone? | Yes | Yes |
| Exceptional? | No | No |
| World-class? | No | No |
| Choice after independent evaluation | Selected | Not selected |

These are holistic visual judgments. The scores are not measurements of interaction performance.

## What already works

### A

The pale sage sidebar and warm main surface are related without flattening the layout. The green text, thin separators, and restrained line icons make the application feel quiet. The serif titles add character while the body stays plain and readable. The overview uses a continuous list rather than a stack of containers, so the notes remain the subject.

At 1440 pixels, the note's central text column is comfortable to read and leaves a useful gutter for the editor controls. On the phone frames, the single-pane layout preserves the title and body without horizontal clipping of prose. The correction frames remove the bottom navigation from the visible screen, giving the edited document more room.

The structured note is the strongest evidence of A's typography: the title, section headings, and body have distinct roles without unrelated visual devices.

Key frames: `a-overview-1440.png`, `a-reading-390.png`, `a-correction-320.png`, `a-structured-1440.png`.

### B

The dark green navigation is deliberate and immediately recognizable. The pale green workspace and cream document frame create a clear document surface at desktop size. Bold sans-serif titles give both the overview and the structured note strong scan points. The mobile layout carries the identity into the top bar without preserving desktop columns.

B's native headings make the structured content clear. The comparison does not reveal a need to manufacture extra cards, badges, or section summaries. The hierarchy is already available in the actual editor.

Key frames: `b-overview-1440.png`, `b-overview-390.png`, `b-structured-1440.png`, `b-structured-390.png`.

## Prioritized findings

Priority here means importance to visual/product refinement. Each reference is under `evidence/v08/ordinary-refinement-443/visual-444-v3-settled/`.

### 1. Make mobile editor grips look intentionally placed

**Priority: P2. Both directions.**

The pale block grip sits in the first few pixels of the phone viewport. It reads as an edge artifact rather than a comfortably placed control. In the desktop frames, the plus and grip have a clear gutter; that spatial logic is lost on the phone. The especially exposed grip beside a section heading makes the problem easier to notice.

Exact frames:

- `a-reading-390.png`: grip at the extreme left beside the first paragraph under 場地觀察.
- `a-reading-320.png`: grip at the extreme left above the 場地觀察 section.
- `a-structured-390.png`: grip at the left edge beside the bold 場地觀察 heading.
- `a-structured-320.png`: grip appears against the left edge above the same heading.
- `b-reading-390.png`: the same edge-hugging grip beside the first section paragraph.
- `b-reading-320.png` and `b-structured-320.png`: grip at the left edge beside the goal paragraph.
- `b-structured-390.png`: grip beside the 場地觀察 heading.

**Next revision:** place the visible grip wholly within an intentional mobile gutter, or reveal it only in a deliberate block-selection state. Keep the text column intact. A screenshot should show a control with clear separation from the viewport edge.

This finding concerns its rendered placement and appearance; the screenshots do not establish its hit area.

### 2. Preserve meaningful title breaks at 320 pixels

**Priority: P2. Strongest in B; a related punctuation issue appears in A.**

In `b-reading-320.png`, the title reads:

`河岸修繕工作`  
`坊｜十二月計畫`

Splitting 工作坊 puts a single character at the start of the next line. The break is visually awkward even though every character is visible. A's corresponding reading title preserves 工作坊 but starts the second line with the separator. The first overview item in both 320-pixel frames similarly begins its second line with the separator.

Exact frames:

- `b-reading-320.png`: phrase split between 工作 and 坊.
- `a-reading-320.png`: separator at the start of the second title line.
- `a-overview-320.png` and `b-overview-320.png`: first-row title wraps with a leading separator.

**Next revision:** give title separators a considered wrap treatment, and use a sensible narrow-screen title measure or size. The successful `a-structured-320.png` and `b-structured-320.png` titles show a useful visual target: complete title segments on separate lines. Preserve the authored words.

### 3. Retain one useful recency cue in the mobile overview

**Priority: P2. Both directions.**

The desktop overview includes notebook and time metadata at the right. Both phone widths omit these visible cues. Several notes have near-identical workshop titles and matching excerpts, so recency would help decide which version to open. The work-copy suffix helps distinguish the two top notes, but it does not convey their recent activity.

Exact frames:

- Desktop reference: `a-overview-1440.png`, `b-overview-1440.png`.
- Affected mobile views: `a-overview-390.png`, `a-overview-320.png`, `b-overview-390.png`, `b-overview-320.png`.

**Next revision:** retain a compact time or date within the existing row, using the title/action area or excerpt line. Do not add a dedicated metadata row or restore every desktop field. Keep the current list's clean density.

### 4. Rebalance B's shell and body text

**Priority: P3. B-specific design judgment.**

B combines a large dark sidebar, bold sans-serif headings, a framed page, and fine serif body text. The strongest visual signals sit around the note and at its headings. The long Chinese prose has much less visual weight. At phone size, the dark top bar still pulls attention before the lighter body.

Exact frames:

- `b-reading-1440.png` and `b-correction-1440.png`: dark navigation and paper frame dominate the surrounding field.
- `b-reading-390.png` and `b-correction-320.png`: body strokes look fine relative to the title and top bar.
- `b-overview-390.png`: the bold title / fine serif excerpt contrast is stronger than needed for small repeated rows.

**Next revision:** strengthen the body text's rendered weight or use a sturdier body face, then reduce one competing shell signal. Preserve B's distinctive green identity. The decision criterion is whether the eye enters the note body naturally after identifying the title.

This is a visual-weight judgment, not a measured contrast-ratio finding.

### 5. Tighten the association between desktop note text and metadata

**Priority: P3. Both directions.**

In the overview, title/excerpt information stays far left while notebook and time sit near the far right. The row separators maintain association, but the wide empty interval makes the information feel like two separate reading zones. The effect is most visible on short notes such as 入口觀察.

Exact frames: `a-overview-1440.png`, `b-overview-1440.png`.

**Next revision:** test a slightly tighter overview measure or a less distant metadata column. Preserve the broad, uncluttered list. This is a finishing opportunity, not a request to fill the white space with more content.

## Authored content versus interface

The supplied original note is paragraph-only. The plain lines 場地觀察, 分工與時間, and 材料與原始紀錄 in reading/correction are therefore authored structure. They were not scored as a failure to style semantic headings.

The structured screenshots show a separate full-content copy with native headings. Both A and B give those headings clear size, weight, and spacing. A uses the serif heading voice established by its title; B uses bold sans-serif headings established by its title. Both systems are internally coherent.

The workshop line repeated within the body is part of the note. The length of the original content is also part of the note. Text continuing below the viewport was assessed as normal scrolling content. The visible correction title suffix was treated as an editing-state detail.

## Quality threshold

An 8-level result here means coherent and pleasant enough to choose for daily use, with a small set of visible finishing issues. Exceptional quality would require the phone typography and editor affordances to feel as deliberately finished as the desktop composition, and the overview to retain the few cues that materially help repeat retrieval.

A is closer because its core reading surface already feels settled. The next useful work is narrow and concrete: mobile title wrapping, grip placement, and one recency cue in the existing note row.

## Viewed scope

- 24 actual compiled-app screenshots.
- A and B, each with overview, reading, correction, and structured states.
- 1440-, 390-, and 320-pixel frame variants for each state.
- All A frames were viewed before B. A's independent judgment was recorded before B was opened.
- Source task: `ce04fa56211544d0812369089eb547c1`.
- Review task: `569f84b75aa24c708f2911c79cce9ee0`.
- No implementation, author rationale, previous reviews, or grades were inspected.
- Interaction behavior was not exercised; no functional pass/fail result is asserted.

The exact native-image render order and job records are in `evidence/v08/visual-cold-452/VIEWS.json`.
