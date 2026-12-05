# Visible inline ancestor measurement

Squoosh exposed a real measurement failure: its file-drop custom element has display:inline and overflow:hidden, with a 1440×900 bounding rectangle and zero client dimensions. The earlier helper treated the zero client dimensions as a clipping rectangle and rejected the visible workspace.

The helper now skips overflow clipping for HTML inline and display:contents ancestors, after checking display, opacity, hidden content and closed details. Real block clipping remains measured.

[Browser replay](verification.json) records the original rejection, the corrected visible 1440×900 workspace, display:contents, a real 600×300 block clip around a 900×600 workspace, and hidden content rejection. All passed.

Run from the repository root with the docs server on port 5840:

```sh
node docs/reviews/v08/release-checks/meter-inline-14/verify.mjs
```

The original helper is retained in before.mjs. The exact observed Squoosh fixture and the failed original probe are under the iteration-10 study.

Primary implementation references: [CSS Overflow applicability](https://drafts.csswg.org/css-overflow-3/#overflow-properties) and [clientWidth on inline elements](https://developer.mozilla.org/en-US/docs/Web/API/Element/clientWidth).
