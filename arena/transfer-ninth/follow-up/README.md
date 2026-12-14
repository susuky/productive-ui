# Reviewed SVG corrections

Six first submissions needed a correction to the native drawing workflow. Each corrected version below passed a fresh independent review on desktop, 390 px and 320 px touch screens. The original first submissions, scores and ninth-study release decision remain unchanged.

| First submission | Corrected product | Independent review | Source and complete evidence |
|---|---|---|---|
| [j12](../firsts/j12) | [Open](https://susuky.github.io/productive-ui/arena/candidates/ninth-j12-corrected/) | [Review](j12/independent/review.md) | [Rebuild and evidence](j12/README.md) |
| [j15](../firsts/j15) | [Open](https://susuky.github.io/productive-ui/arena/candidates/ninth-j15-corrected/) | [Review](j15/independent/review.md) | [Rebuild and evidence](j15/README.md) |
| [j21](../firsts/j21) | [Open](https://susuky.github.io/productive-ui/arena/candidates/ninth-j21-corrected/) | [Review](j21/independent/review.md) | [Rebuild and evidence](j21/README.md) |
| [j24](../firsts/j24) | [Open](https://susuky.github.io/productive-ui/arena/candidates/ninth-j24-corrected/) | [Review](j24/independent/review.md) | [Rebuild and evidence](j24/README.md) |
| [j33](../firsts/j33) | [Open](https://susuky.github.io/productive-ui/arena/candidates/ninth-j33-corrected/) | [Review](j33/independent/review.md) | [Rebuild and evidence](j33/README.md) |
| [j36](../firsts/j36) | [Open](https://susuky.github.io/productive-ui/arena/candidates/ninth-j36-corrected/) | [Review](j36/independent/review.md) | [Rebuild and evidence](j36/README.md) |

The corrections cover keyboard continuation after export, pending text, undo after reopening, selection scope and a single touch after drawing. The individual reports record original limitations and the first failed attempts. j33 also includes the separately reviewed Escape fix for focus left on the outer export button.

## Edit a corrected product

From the repository root, run `python3 arena/transfer-ninth/prepare-corrected.py j33 --output .work/my-asciiflow`. Follow the generated BUILD.md to install the pinned dependencies and build the complete editable source. CORRECTION.md links the review and full raw evidence. Choose any ID in the table.

[Public rebuild verification](../publication/corrected-rebuild/README.md) records the exact preparation, dependency installation, build and native SVG download for every correction. [Ninth-study research](../README.md) preserves the anonymous first comparisons.
