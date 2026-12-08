# Pages archive packaging — integration 318

## Result

The final frozen candidate publishes **843,653,503 bytes in 21,334 files**, leaving **156,346,497 bytes** below the requested 1,000,000,000-byte ceiling. Build time was 42.10 seconds. GitHub specifies a 1 GB maximum for a published Pages site in its [official limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

All 7,300 excluded original files remain present in the source repository. Their combined size is 1,226,626,529 bytes. This includes the previous 63 ZIP exclusions (287,956,780 bytes) and 7,237 newly externalized review images and large native records (938,669,749 bytes). The output retains 1,524 browser runtime files and 421 otherwise eligible runtime images/records totaling 42,145,206 bytes.

Final package: `.artifacts/pages-archives-318-site-final`. Original package before the directory-navigation correction: `.artifacts/pages-archives-318-site`. The source freeze was coordinated with the integrator for both builds.

## Implementation

Only the isolated source files `.artifacts/integration-318-exact-source/scripts/build-pages.py` and `scripts/test-build-pages.py` changed for this engineering task.

The archive policy covers raster images under `docs/reviews` and review JSON, JSONL and log files at least 1 MiB. Source/app/site trees and actual application subtrees remain local. Runtime discovery begins at HTML script, stylesheet and manifest entries, follows their relative resources, module imports and fetched data references, and preserves concrete directories used by dynamic templates. Node controllers and unrelated evidence JSON do not participate in dependency discovery.

Published HTML rewrites image and download destinations, including src, href, srcset, data attributes, poster, object data and CSS URLs. Markdown inline/reference links and embedded HTML receive equivalent destination changes. Native JSON, embedded base64, long drafts, unrelated text and Node programs remain unchanged. Existing sitemap and noindex policy remains in place.

Archived files use `https://raw.githubusercontent.com/susuky/productive-ui/{revision}/{original-repository-path}`. Query strings and fragments survive. Real directory navigation uses GitHub tree URLs. The final candidate contains **77 tree directory links** and **3 raw directory prefixes** used by dynamic comparison scripts (daily-visual-26, ordinary-refinement-276 and ordinary-refinement-30).

The build used the existing revision `2276a33d2ac72157e536abf8e06b830d69abd973`. The integrator will build the release with its final committed revision, so new files receive the matching fixed URLs.

## Verification

Eight independent fixture groups pass: HTML destinations and srcset; untouched base64/native records/Node scripts; Markdown and fenced code; native archive downloads; CSS/module/fetched-JSON dependencies and app trees; directory navigation versus runtime prefixes; indexing policy; and exact emitted byte accounting.

The complete first publication audit found zero missing original archives, zero archived files accidentally copied into the package, zero missing runtime files and zero remaining HTML destinations pointing locally at excluded files. The final audit confirms the actual byte total, original-file presence and unchanged archive/runtime lists after the directory correction.

Installed Chrome through Playwright CDP rendered six affected pages: the Shoe and Cue 310 static galleries, the 22 follow-up dynamic local pairs, the 26 evidence-directory comparison, the 30 comparison matrix and the 276 data-case comparison. All 122 images in their selected final states decoded. Controls were changed to later cases, including 390×420 and 200% text captures. There were zero HTTP failures and zero page errors across 139 raw-source responses.

The final package received a focused second replay of the Shoe gallery and the dynamic directory comparison. It opened a full original image at **1440×1000**, and fetched and parsed the complete **8,459,549-byte native Shoe workspace export**, containing `format`, `records`, `drafts`, `nextNumber` and `view`. All 65 raw-source responses succeeded; no HTTP/page errors or outbound external requests occurred.

The replay intercepted the exact revision URLs and returned bytes directly from their matching frozen source files. This exercises generated routes, image decoding and complete native data without requesting uncommitted URLs from GitHub. Live final-revision retrieval belongs to the integrator's publication step.

## Preserved failures and corrections

The integrator's earlier broad scan and its failed logs remain in the parent evidence directory. It treated controller/log filenames as browser dependencies and retained roughly 1.52 GB. An exploratory bounded plan also encountered a long prose value used as a filesystem name; the implementation now resolves against a known file/directory inventory.

The first fixture exposed a real dependency miss: a long JSON string caused the short-string matcher to skip the next image reference. Complete string tokenization fixed that boundary while leaving the long string untouched. `fixture-first.log` preserves the failure; subsequent fixture logs preserve the passes.

Code review identified raw directory navigation links. The original build and the 80 original directory rewrites are retained. The correction separates 77 navigable directories from the three raw runtime prefixes. The first browser pass fetched a small metadata JSON, and a later pass fetched native-download metadata; both raw reports are retained. The final focused pass targets and parses the complete native workspace export explicitly.

## Reproduction and handoff

Run `python3 .artifacts/integration-318-exact-source/scripts/test-build-pages.py` for the independent fixture. Build with `python3 .artifacts/integration-318-exact-source/scripts/build-pages.py --destination ../pages-archives-318-site-final --revision <committed-revision>` into a new destination. The builder intentionally refuses an existing destination.

`replay-pages.mjs` contains the browser procedure. With the preserved final package and report, run it with a new run-name argument to create a fresh owned Chrome profile and evidence record. It serves only ports 26420 and 26421, intercepts only the configured raw repository revision, and closes its own Chrome/server in finally.

All three replay Chrome processes exited 0; servers were stopped intentionally with SIGTERM; stdout/stderr drained. Ports 26420–26439 are closed and owned child PIDs are absent. No commit or push was made. The separate Cue/Shoe 316 review and sealed scores remain unchanged.

See [evidence index](EVIDENCE-INDEX.md) and [cleanup](CLEANUP.md).

Evidence: [final build](../../../../../../evidence/v08/release-checks/integration-318/pages-archives/candidate-final-build-summary.json), [final audit](../../../../../../evidence/v08/release-checks/integration-318/pages-archives/final-publication-audit.json), [final native replay](../../../../../../evidence/v08/release-checks/integration-318/pages-archives/final-replay.json).