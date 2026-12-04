# Squoosh before/after — first artifact judgment

Both actual supplied local products operated with the included Large photo (red panda), not a synthetic flat image. Before5841; after5842. Observed native JPEG screenshots preserve1440×900 and390×640 viewport sizes. Original100% PNG exceeded view_image's1MiB limit; recaptured live native JPEG states instead. No score derived from screenshots not actually viewed.

At1440×900, Fit gave21% and a complete centered photograph in both versions. After a direct resize to390×640, before remained21%/Fitted and cropped most of the photograph; after recalculated9% and displayed the entire image. This is a consequential, narrow behavior improvement. Explicit50% remained a chosen manual scale across viewport changes; after mobile screenshot visibly remained50%. Fit vs explicit zoom remained legible in the compact control group.

Both versions: enabled Resize using keyboard Space, set width1280 with aspect ratio maintained, set MozJPEG quality60, downloaded actual photo.jpg, decoded bytes through createImageBitmap. Each yielded1280×857,95,444 bytes. Actual after output was viewed natively. Output details stored in separate JSON files. No hashes or integrity mechanisms created.

Visual system is largely unchanged: strong image-first split preview, contrasting original/output download controls and useful compression-size feedback; dark utility panels and tightly packed icon toolbar look functional rather than exceptionally polished. On phone, the expanded output settings panel occupies almost all the viewport and requires scrolling to reach lower compression controls. Zoom/configuration complexity is an ongoing cost. The resize checkbox's styled thumb intercepted a direct Playwright check click; keyboard focus/Space worked. Record that as a locator interaction issue rather than inability of a human to click the visible switch.

The native before phone-settings image was captured during opening animation; after phone-settings settled image is the basis for assessing the expanded mobile panel. Exact operations and failures remain in replay-steps.js/browser-observations.log.
