# Harness notes

Initial worker used a non-TTY input pipe; input closed immediately, so it exited cleanly before review. Reopened the same private fixture via a TTY worker. This is a harness issue, not a product defect.

Assigned Kanso preview port 4387 returned Cannot GET /. Parent corrected product origin to application port 4386. The initial screenshot is retained as a setup probe, not a product defect.

Locator probes retained in probes.jsonl: role/name mismatches for 接著讀、選擇總覽指標、繪圖; ellipsis character mismatch in search placeholder; duplicate graph title; native arrow input covered by its visible icon; asynchronous checkbox state settling. All corrected by observed visible controls. A read_process request used a mistyped task ID and was rejected before execution; the next request observed only this owned worker.

First verdict was saved before neutral source inspection. Afterwards only Kanso src/components/NoteSurface.tsx lines 1–180 were read, plus source-path searches. No formal rubric, author reports, prior reviews, or application modifications. The parent will diagnose the recorded defects.
