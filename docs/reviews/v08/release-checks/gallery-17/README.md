# Gallery URL assertion repair

The published viewer uses relative image paths, including ../assets/ for the latest Atlas and Kanso captures. The browser normalizes that path. Check run 47492303914 compared its loaded pathname with the unresolved source string and failed the image assertion.

The repair resolves the expected URL against the actual cases page and compares exact pathnames. Image dimensions, all products/views, modes, reload, keyboard selection, reports and evidence checks remain required.

The existing replay passes: six products, 156 views, all three comparison modes, reload persistence, matching dimensions, evidence responses, 1440/390/320 layouts and keyboard control. The original CI output and exact one-line source patch remain here.

[Before CI](ci-before.txt) · [Source patch](source.patch) · [Actual replay](replay.txt)
