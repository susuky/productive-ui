# Native draw.io operation after the initial host restriction

The official draw.io repository links a public test editor at https://jgraph.github.io/drawio/src/main/webapp/index.html. That documented editor returned HTTP 200 and opened the retained two-page source. The earlier HTTP 403 observations for embed.diagrams.net and app.diagrams.net remain unchanged in the original capability evidence.

## Actual operation

1. Opened the original .drawio through the native JSON embed protocol; selected both page tabs and read their nodes.
2. Used the visible native text editor to change Repair & record to Repair & document outcome.
3. Used native keyboard Undo and saw the original label restored.
4. Edited it again and clicked native Save. The browser downloaded a real 6,841-byte .drawio copy.
5. Opened that saved file in a fresh browser context. The edited label and the unchanged second page were present.
6. Extracted the actual downloaded native file: both page IDs, all 11 nodes, 11 edges, four groups, parentage, geometry and relationship endpoints matched the original. The intended one node-label change is recorded.
7. Opened the embedded SVG and PNG in the native editor. Both restored the original two editable pages and their visible labels.

No application page errors occurred. Both owned private contexts were closed. The first embedded-source probe used an exact label that did not match the wrapper's accessible name; the corrected visible-select operation and new-load event wait are recorded.

[Open the working native host](native-editor.html) · [Actual downloaded copy](workshop-editor-copy.drawio) · [Verification](verification.json) · [Original extracted content](original-content.json) · [Saved content](native-saved-content.json) · [Probe correction](probe-corrections.json)

The host defaults to the saved copy. To repeat, choose Original two-page draw.io, press Open source, select Workshop intake, double-click the repair node, edit its text, finish with Control+Enter, use Control+Z, edit again and press Save. Reopen the downloaded copy in the native editor. The retained original source is unchanged.

[Official repository and documented test-editor link](https://github.com/jgraph/drawio) · [Original source-import study](../../../../studies/source-import/)
