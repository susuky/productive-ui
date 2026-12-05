# Homepage refinement after cold review 14

The original review observed a 547 px document in a 390 px viewport with actual doubled text. The existing first-screen kicker now states **ONE DESIGN ENGINEER SKILL**, so the category is visible on phones without another explanatory row.

The header, hero columns, installation tokens, product tabs, comparison controls and footer reflow with enlarged text. Font sizes stay enlarged: the 390 px headline is 58 → 116 px, and the 320 px headline is 47 → 94 px.

[Final observations](after-results.json) contain eight viewport/text combinations: 1440×900, 390×640, 320×568 and 390×400 at 100% and 200%. All stay within the viewport; all copy the exact install command and switch the three product choices without page errors.

The initial source is in before-index.html.txt and before-home.css.txt. First-pass images/results remain separately named; that pass restored a redundant description beneath the headline. The final pass uses the existing kicker and keeps the working image and install action in the phone's first view.

Run the final browser replay from the repository root with the docs server on port 5840:

```sh
/home/nvidia/miniforge3/bin/python docs/reviews/v08/release-checks/home-14/verify.py
```

The final replay does not modify product source. refine-and-check.py records the first implementation operation and is not the verification command.
