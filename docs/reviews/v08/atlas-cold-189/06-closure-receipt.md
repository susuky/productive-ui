# Owned-process and cleanup receipt

Final observation:2026-12-07T13:16:09.377Z.

## Managed task and drivers

Task:bb98776149ca4e42aca60d180305d841.

| Managed process | OS PID | Final observed state |
| --- | ---: | --- |
|756b7465d11c434eac90bcc2b3ea883c|3425034|Exited1 after the original unhandled download.saveAs rejection. Output fully drained to cursor207623. PID absent in the final operating-system census. Original failure retained.|
|5f80ed533836451db33c84903ce97502|3475777|Close command95 acknowledged. **Completed, exit0, has_more:false, final cursor232716.** No active driver remains from this task.|

The final close input was accepted at13:16:06.056Z. Managed read_process confirmed completion at13:16:09.377Z; job57135c9a727d4741beaeb122069c4aa3 is the final drain receipt.

## Private runtime lifecycle

All served the exact assigned merged190 dist with module index-2_egHVDq.js.

| Launcher PID | Backend PID | Port | Observed closure |
| ---: | ---: | ---: | --- |
|3426287|3426288|24400|Explicitly closed for the literal cold-offline test at12:30:56.528Z, exit0.|
|3471756|3471757|24400|Created after the cold test. Both PIDs absent after the first driver/browser incident and in the final census; separate runtime exit status was not captured.|
|3476568|3476569|24400|Explicitly closed at12:42:13.648Z, exit0.|
|3480285|3480289|24401|Independent empty-account/import runtime. Explicitly closed at12:54:45.078Z, exit0.|
|3509327|3509330|24400|Latest primary export runtime. Explicitly closed at12:59:34.454Z, exit0.|

All listed runtime and first-driver PIDs were absent at13:07:02Z. At13:15:51Z the only process whose command line referred to atlas-cold-189 was the replacement driver3475777; it then exited0 as recorded above.

## Browsers

The original primary browser was explicitly closed at12:30:56.476Z for cold offline. Subsequent browser-disconnect incidents remain in68/70 and the original managed output. The independent import browser was explicitly closed at12:54:45.009Z; its attached disconnect listener also emitted a disconnect event during this intentional closure. The final primary browser was explicitly closed at12:59:34.388Z.

The recorded independent-browser process tree was confirmed absent at13:08:44Z:

- Browser3480352.
- Renderers3480429,3480430,3480420.
- GPU3480389.
- Network service3480392.
- Storage service3480402.

Other browser PID numbers were not collected before their termination. Browser API closure/disconnection and the final command-line census are retained. No global Chrome termination, pkill or process-name-wide cleanup was used.

## Files removed and evidence retained

Only these inactive private directories were removed:

- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-189/browser-primary
- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-189/browser-import
- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-189/state-primary
- /home/nvidia/ping/productive-ui/.artifacts/atlas-cold-189/state-import

This removed their private login/runtime databases, caches, media copies and browser profiles. Original authored data, full native downloads, extracted full record streams, original media, direct comparisons, screenshots, network-response evidence and all original failure records remain under evidence/v08/atlas-cold-189. The evidence directory held1280 files immediately before final driver closure.

No actual Training Atlas source, data, environment, configuration or service was changed by this task. No git operation or shared-document edit was performed.

## Final listener and disk state

At13:15:51Z:

| Port | Listening |
| ---: | --- |
|19544, shared service|**Yes**|
|24400|No|
|24401|No|
|24402|No|
|24403|No|

Disk: **68% using df-equivalent accounting**, allocated blocks64.4629%, available1,198,635,626,496bytes. The task remained below80%.

Supporting receipts:87-phase1-runtime-closure.json,89-owned-cleanup-inventory.json,91-cleanup-state-check.json,92-disposable-runtime-cleanup.json,94-final-preclose-receipt.json and operation-log.ndjson. The final managed-process drain is retained by the remote task service.
