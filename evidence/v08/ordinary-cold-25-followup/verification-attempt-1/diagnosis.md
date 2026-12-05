# First required-gate run
All logs and observed failures are retained. The first verify-demo run passed 12 and failed 11 checks. Its fixture setup confirms the native import dialog and immediately navigates. Import used a queued native close event, so some navigations occurred before the workspace was persisted. H28 now commits the confirmed native dialog form during its submit event; closing or cancelling clears pending input. The fresh-restore regression reloads immediately after confirmation and verifies the entire exported workspace.

The quality run passed 11 and failed one group. It measured empty-inbox copy at 4.37:1. The candidate uses its existing muted text token for empty states; the retained quality group now inspects empty and imported states.

The earlier matrix operations and saved native files remain unchanged. These are product fixes discovered by the retained required gates, not score changes.
