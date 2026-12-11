# 回甘 — refinement 2

Feedback-informed continuation of [refinement 1](../refinement-1/), following the frozen [ordinary review 11](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-final-cold-11/first-verdict.md).

The header now grows with enlarged text. At 390 px and 200% computed text, the creation button stays within the 142.20 px header and the notice starts at y152.20; the previous fixed 70 px header let the button extend to y129.20 over the notice at y80. The same 320 px and desktop checks pass without horizontal overflow.

The list keeps one useful total in the existing filters. A filtered result gets its count beside the existing clear action; the repeated heading and default footer totals are removed. Metadata is at least 13 px in the affected roles, and long detail titles use balanced wrapping.

[Working app](app/) · [Source changes](source.patch) · [Matched captures and real observations](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/ordinary-refinement-2/README.md)

This iteration preserves the original output and refinement 1. Review 11's 91/100 describes refinement 1; it is not assigned to this revision.
