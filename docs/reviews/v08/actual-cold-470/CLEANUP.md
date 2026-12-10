# Actual cold review 470 — owned-resource closure

## Completed

The product runtime was closed before the Skill/source phase began.

| Resource | Observed final result |
| --- | --- |
| Main candidate runtime | Exit 0 |
| Independent recipient runtime | Exit 0 |
| Owned headed display :470 | Xvfb exit 0; display socket absent |
| Browser | Disconnected |
| Owned descendants | Empty list after cleanup |
| Planned ports 30380–30399 | Every port except the still-running controller's 30388 was bind-checked free before controller shutdown |
| Controller on 30388 | Closed and completed with exit 0 |
| Controller output | Fully drained; final byte cursor 138243; has_more false |
| Disk at closure | 77% used |

The pre-controller receipt was recorded at **2026-12-10 10:32:50 UTC**. The controller's closed receipt was recorded at **10:33:04 UTC**. The final tool observation returned completed, exit 0 and no remaining output.

Only owned resources were closed. The source phase then used file and GitHub APIs. No source-phase browser, controller, server or package installation was launched.

## Preserved private evidence

The private evidence directory retains the preclose owned-process record, pre-controller close receipt, closed receipt and the original runtime/action records. The public document reports their result without publishing raw runtime or browser state.

The final publication set is [PUBLICATION.md](PUBLICATION.md).