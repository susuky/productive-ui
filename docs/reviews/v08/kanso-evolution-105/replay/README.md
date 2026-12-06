# Kanso 105 replay sources

## Repeat the complete native comparison

From a checkout of this repository:

```sh
python3 docs/reviews/v08/kanso-evolution-105/replay/compare_native.py --out /tmp/kanso105-native-replay.json
```

The script reads the original cold99 native ZIP and both complete105 replay exports already present in the evidence directory. It compares every JSON value, every ordered array, ZIP member order, the native document/version binaries and the original attachment bytes. Export timestamps and actual attachment-storage-path remaps are listed before normalization. It exits 1 when a substantive comparison fails. Without `--out`, it prints the result without rewriting the frozen report.

The published script adapts the builder's checkout-root and output-path handling. Its comparison logic is unchanged. The publication replay passes all three archive comparisons: [actual result](../../../../../evidence/v08/release-checks/integration-91/kanso105-published-native-replay.json).

## Repeat the browser operations

`browser.py` is the original persistent browser driver; `launcher.mjs` starts an isolated empty Kanso runtime. The exact commands issued to that driver, actual observations and original failures are preserved in [the105 evidence directory](../../../../../evidence/v08/kanso-evolution-105/). `prepare.py` and `build.py` show the thin candidate staging and production build.

These four original sources retain the builder's local checkout paths and ports23999/24000. Point them to your own Kanso checkout and unused local ports, keep the runtime database/profile in a new isolated workspace, and retain the complete original fixture. The recorded sequence uses the product's own import, menus, editor, search and export; it does not inject native data through storage APIs.

The original six source preimages are in [replay-source/preimages](../../../../../evidence/v08/kanso-evolution-105/replay-source/preimages/). [The candidate patch](../source.patch) reconstructs the isolated candidate. [Actual integration](../INTEGRATION.md) records the preserved concurrent navigation change and the separate actual-source patch.

For a new UI replay, write results to a new directory so the original observations and failures remain unchanged.
