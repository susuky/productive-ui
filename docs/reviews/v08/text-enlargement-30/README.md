# Text-enlargement completeness

A live element removal now produces an incomplete observation. The existing stylesheet measurement already leaves editable DOM attributes untouched; this correction changes the completeness result when an original element disappears without adding another element.

The real Chromium test first failed: 18 original elements, 17 connected, 1 disconnected, 0 added, but complete was true. The same test now passes with complete false. Its earlier nested text, native controls, HTML root, actual rerender and fresh recapture checks also pass.

[Exact before/after values](../../../../evidence/v08/text-enlargement-30/result.json) · [Original failing observation](../../../../evidence/v08/text-enlargement-30/before-observations.json) · [Passing observation](../../../../evidence/v08/text-enlargement-30/after-observations.json) · [Source patch](../../../../evidence/v08/text-enlargement-30/text-enlargement.patch).
