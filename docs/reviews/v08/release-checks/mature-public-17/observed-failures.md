# Observed failures and corrections

## SVG text inspection

The first exact SVG rendering succeeded, then its post-render text check used HTMLElement innerText on an SVG node. The probe failed with “Node is not an HTMLElement.” The corrected render used SVG textContent, recorded the 1000 × 1180 bounds and verified the shared-services heading. Both browser instances closed.

## Parent-reported repository gate

During this task, the parent reported that the daily agent’s whole-repository gate interpreted the saved before/diagram-index.html and before/squoosh-index.html source snapshots as actual routes, then checked their relative links from the evidence directory.

The snapshots were renamed to .html.txt; the README snapshot was also named .md.txt. Their source contents remain intact. Actual public study routes remain index.html. The original whole-repository gate output stays with the parent/daily gate record; this task did not run or replace that gate.

Parent report: “Daily agent全repo gate指出你 mature-public-17/before/{diagram-index,squoosh-index}.html 保存快照被當真實route驗相對連結。請快照用 .html.txt（含after/其他freeze copies），原版程式證據仍完整；保留第一次gate輸出及修正說明。真實study URLs仍用.html。”

## Public browser refinement

The initial browser report marked one out-of-bounds element on Squoosh: #study-status, the existing 1 × 1 px absolutely positioned live status region. Its clip-path is inset(50%) and overflow is hidden. The visible-layout probe now excludes that specific intentionally clipped .sr-only pattern; screen-reader-boundary.json records the actual styles. The first report is retained as verification-first.json.

Normal-size inspection of the desktop 200% screenshot also found the historical viewport selector clipping its selected label at the inherited fixed 164 px width. Scoped page CSS now lets that select use its intrinsic width on desktop. A targeted normal/200% replay at 1440, 390, and 320 px verifies the affected Squoosh page and controls. Other passed page, URL, and download checks remain from the initial run.

## Download comparison filename

The first final byte-comparison probe assumed diagram.excalidraw / diagram.svg source names and exited on the absent source path. The public download links already used the correct document-reader filenames and had passed their actual download checks. The probe was corrected to those source paths and completed; no public URL changed. The browser had already closed before the probe failed.

## Repository gate evidence locations

The parent supplied the original whole-repository gate output locations: evidence/v08/atlas-iteration-18/repository-check.txt and evidence/v08/kanso-iteration-16/repository-check.txt. The later root gate completed with exit code 0 at .artifacts/release-check-root17.txt, as reported by the parent. These exact paths preserve the original outputs without duplicating or rerunning the full gate. This integration task did not inspect unrelated gate artifact contents.
