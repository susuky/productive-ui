# Preserved failed probes

These failures remain part of review 6. Follow-up work continued the same completed/queued execution correctly; failed mutations were not silently repeated.

| Probe | Exact observed result | Resolution and effect on judgment |
|---|---|---|
| Initial AGENTS command with absolute cwd | Tool rejected the absolute cwd as outside the permitted workspace. Request `cold6-read-agents-1`. | Used task-relative `cwd: "."`; `pwd` confirmed the requested repository. No product was opened or changed. |
| Initial Atlas setup-harness location | `.artifacts/v08/acceptance-5/prepare-review.py` was absent in the PUI repository. | Parent supplied the setup-only harness in the Atlas repository. A new review6 account was created; no prior reviewer account was reused. |
| Atlas mobile sync visibility wait | Process `73611d72e6fc4e7893fa9763f47d7df8` exited 1: `Locator.wait_for: Timeout 45000ms exceeded`. It resolved 91 times to a hidden button with `aria-label="已同步"`. | The sync control is hidden in the mobile overview. Changed the harness wait from visible to attached, preserving the original helper as `atlas-probe-before-visible-wait.py`. The actual synced state then opened and the workflow completed. This is a harness visibility assumption, not a sync failure. |
| Kanso return selector after reload | Process `788ce6ae251d4f9496b9d1a84e9154fd` saved text/tags and reloaded successfully, then timed out waiting for `返回探索`. | Inspection found the visible back button named `返回筆記清單`. Continued through the visible Explore control. The real source → back → list → canvas sequence was later completed in one browser session and is scored by its extra selection cost. |
| Kanso port preflight | Process `d0be712f4f1d469ea44ea9a41fb595f9` exited 1 at preflight socket bind with `OSError: [Errno 98] Address already in use`. | `ss -ltnp` showed no listener on 4366/4367. The preflight bind was adjusted to use SO_REUSEADDR; the next ephemeral server/browser run completed. No unrelated process was stopped. |
| Supplied rubric filename | `docs/design-rubric.md` was absent. | Located and read `docs/design-quality-rubric.md`, after both first judgments were frozen. |

## Retained Kanso selector failure output

The body snapshots before this failure show completed work, and the output explicitly confirms the successful reload check.

```text
RELOAD: appended text and tags retained.
Traceback (most recent call last):
  File "/home/nvidia/ping/productive-ui/.artifacts/v08/daily-products-cold-6/kanso-probe.py", line 31, in <module>
    try: exec(Path(sys.argv[1]).read_text())
         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "<string>", line 19, in <module>
  File "/home/nvidia/miniforge3/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 15637, in click
    self._sync(
  File "/home/nvidia/miniforge3/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/miniforge3/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 162, in click
    return await self._frame._click(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/miniforge3/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 566, in _click
    await self._channel.send("click", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/miniforge3/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 69, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/miniforge3/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 559, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.TimeoutError: Locator.click: Timeout 8000ms exceeded.
Call log:
  - waiting for get_by_role("button", name="返回探索", exact=True)


```

## Preserved replay material

Private setup and action scripts remain under `.artifacts/v08/daily-products-cold-6/`. They include the original mobile sync-wait helper, the failed Kanso action 3, the port preflight and its corrected helper, and the later completed action scripts. Public screenshots and text snapshots remain beside this record. Credentials and browser state remain private.
