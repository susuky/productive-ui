# Current-refinement integration

The local site now links to coffee, queue and MEND refinement 2; the daily-product catalogue adds Atlas 15 and Kanso 13, preserving all 125 preceding views for **129 matched views**.

The desktop and phone integration run checks the home page, ordinary-product study and case viewer. It verifies HTTP responses, visible image loading, viewport width, current runtime links and the coffee social image. Browser page errors: zero.

The original [24-check report](integration/observations.json) retains 23 passing assertions and one mistaken expectation that HTMLImageElement.width reported source pixels. The [focused follow-up](integration/source-width-followup.json) measures naturalWidth and the width attribute: the old public phone product-switch selects a 1440 px desktop capture, while the corrected local viewer selects the intended 390 px phone capture. Both are rendered at 356 px inside the page. The initial hidden-image scroll timeout is also retained in [its probe record](integration-initial-failure.md).

The viewer keeps full task/viewport option names. In the observed Kanso selection, distinguishable names increase from **49 of 53** to **54 of 54**. Its phone selection now follows the selected product's phone default.

[Integration script](integration-review.py) · [Original selector probe](integration-review-initial.py). The script files describe the probes actually run. Subsequent independent reviewers examine the current applications separately.
