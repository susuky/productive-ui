# Anonymous visual evaluation 36 — original rubric

Status: FIXED BEFORE FIRST IMAGE OPEN.
Reviewer task: 08d97490fafe41009cf4972909fc1a4a.
Input: the supplied TASK.md, screens.json and 66 original PNGs in .artifacts/visual-blind-36/input.

## Objective
Choose the release-queue interface I would want to begin operating, judging the immediately visible desktop and phone experience. The task is locating a blocked deployment, inspecting it, assigning a colleague, saving and returning to a useful queue. Search, status filtering, archive/undo and export matter where visibly expressed.

## Dimensions and weights
Each viewport receives seven independent ratings, from 0 to 10 in 0.5 increments.

| Dimension | Weight | What earns a high score |
| --- | ---: | --- |
| First-impression attraction | 20% | Immediate visual appeal and the desire to engage; deliberate balance, polish and confidence. |
| Composition | 15% | Spatial relationships, proportion, alignment, balance and framing fit the viewport. |
| Typography | 10% | Readable size and contrast; purposeful weight, rhythm and line length; coherent labels and data. |
| Hierarchy | 15% | Current context, critical status, queue items and primary next action are perceived in useful order. |
| Character | 10% | A recognisable, coherent visual voice that feels designed for this work rather than an arbitrary skin. |
| Information density | 15% | Useful visible work per unit of space while retaining scanning ease; neither inflated chrome nor crushed data. |
| Visible task clarity | 15% | I can tell what to inspect and where to search, filter or act, including obvious row/item affordances and status. |

Anchors: 0 = absent or unusable visible treatment; 2 = severe visible breakdown; 5 = competent but ordinary or compromised; 8 = strongly resolved; 10 = exceptionally compelling and clear at this viewport. Intermediate scores express observed gradations, not predicted execution.

## Aggregation
- Viewport total = sum(dimension score × weight), expressed on a 0–100 scale.
- Sample total = 60% desktop total + 40% phone total. Desktop is the principal all-day workspace; the narrow phone view has substantial independent weight.
- Group total = arithmetic mean of its three sample totals. No sample is dropped.
- Rank all 11 groups by unrounded group total, descending. Exact ties use phone mean, then weakest sample total.
- Report the three-sample range and desktop/phone means so a polished outlier does not hide variation.
- Separately state the group and exact sample I would first choose to operate, with direct reasons from the images. This is a declared preference, not an inferred behavior result.
- Preserve original scores and notes. Do not revise after learning source identity or other reviewers' judgments.

## Viewing protocol
Inspect all 66 original images as native image content, pairing each desktop with its phone. No source, implementation, identities, benchmark scores, other reviews or parent-directory content is consulted. The connector's automatic workspace metadata is not an evaluation input.

Preselected viewing order to avoid alphabetical primacy:
G3, G1, G2; C2, C3, C1; J1, J3, J2; A2, A1, A3; H3, H2, H1; E1, E2, E3; K2, K1, K3; B3, B1, B2; F1, F3, F2; D2, D3, D1; I3, I1, I2.

For each sample, record a concrete first impression; composition, type, hierarchy, character, density and task-clarity observations; a phone observation; original image references; and any explicit visible generator identity. Application/product branding alone is not classified as generator disclosure. First-impression notes are made before the next group is opened.

## Seal
Before any identity lookup, write per-viewport/per-sample scores, group aggregates, all-group ranking, narrative and an explicit sealed status into the assigned output paths. Sealing means preserving the original evaluation records and declaring the evaluation complete; it introduces no checksum, fingerprint or integrity mechanism.
