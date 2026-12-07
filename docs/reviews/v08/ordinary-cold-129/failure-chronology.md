# Read/write and interaction failure chronology

Original commands, results and full traces remain in chronology.jsonl. These are retained harness/method failures, not erased product failures. Product deductions are listed in scores.json.

## workspace-inspection

Automatic Git-status inspection reported Too many running processes; no history/source read.

## exec-cwd

First instructions/disk command failed with Path is outside permitted workspace or targets private metadata. Default project cwd succeeded exit0.

## orchestration

TextEncoder unavailable in functions isolate; failed before remote call; manual UTF-8 length calculation replaced it.

## sw-create-one — 2026-12-06T23:50:12.567016+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 9, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 18398, in fill
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 219, in fill
    return await self._frame.fill(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 637, in fill
    await self._fill(**locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 649, in _fill
    await self._channel.send("fill", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.TimeoutError: Locator.fill: Timeout 8000ms exceeded.
Call log:
  - waiting for get_by_placeholder("Write the message...")


```

## sw-create2-and-doc — 2026-12-06T23:51:04.765428+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 3, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 18398, in fill
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 219, in fill
    return await self._frame.fill(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 637, in fill
    await self._fill(**locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 649, in _fill
    await self._channel.send("fill", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.TimeoutError: Locator.fill: Timeout 8000ms exceeded.
Call log:
  - waiting for get_by_placeholder("Full name")


```

## sw-native-import-confirm — 2026-12-06T23:54:18.103210+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 3, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 18032, in click
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 165, in click
    return await self._frame._click(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 594, in _click
    await self._channel.send("click", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.TimeoutError: Locator.click: Timeout 8000ms exceeded.
Call log:
  - waiting for locator("summary[aria-label=\"Transfer\"]")
    - locator resolved to <summary title="Transfer" aria-label="Transfer">…</summary>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <dialog open="" id="notes-import-dialog" aria-labelledby="notes-import-title">…</dialog> intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <dialog open="" id="notes-import-dialog" aria-labelledby="notes-import-title">…</dialog> intercepts pointer events
    - retrying click action
      - waiting 100ms
    15 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <dialog open="" id="notes-import-dialog" aria-labelledby="notes-import-title">…</dialog> intercepts pointer events
     - retrying click action
       - waiting 500ms


```

## sw-stress-matrix — 2026-12-06T23:56:08.369842+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 6, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 18032, in click
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 165, in click
    return await self._frame._click(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 594, in _click
    await self._channel.send("click", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.TimeoutError: Locator.click: Timeout 8000ms exceeded.
Call log:
  - waiting for locator("#note-body")
    - locator resolved to <textarea id="note-body" spellcheck="false" class="document-text" placeholder="Start writing…"># 夜間修復↵↵## Step 1↵會議確認：河岸閱讀室週末導覽需要兩條動線，輪椅可通過的入口保留…</textarea>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
      - waiting 100ms
    15 × waiting for element to be visible, enabled and stable
       - element is not visible
     - retrying click action
       - waiting 500ms


```

## photo-two-references-inquiry — 2026-12-07T00:02:10.990806+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 1, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 18032, in click
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 165, in click
    return await self._frame._click(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 594, in _click
    await self._channel.send("click", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.Error: Locator.click: Error: strict mode violation: get_by_role("link", name="詢問草稿") resolved to 2 elements:
    1) <a href="#inquiry" class="inquiry-link">…</a> aka get_by_role("link", name="詢問草稿", exact=True)
    2) <a href="#inquiry">我的詢問草稿 ↗</a> aka get_by_role("link", name="我的詢問草稿 ↗")

Call log:
  - waiting for get_by_role("link", name="詢問草稿")


```

## photo-fill-long-inquiry — 2026-12-07T00:03:11.555625+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 4, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 18398, in fill
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 219, in fill
    return await self._frame.fill(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 637, in fill
    await self._fill(**locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 649, in _fill
    await self._channel.send("fill", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.TimeoutError: Locator.fill: Timeout 8000ms exceeded.
Call log:
  - waiting for locator("#month")
    - locator resolved to <input id="month" name="month" type="month"/>
    - fill("2027-03")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not visible
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not visible
    - retrying fill action
      - waiting 100ms
    16 × waiting for element to be visible, enabled and editable
       - element is not visible
     - retrying fill action
       - waiting 500ms


```

## photo-fill-visible-and-save — 2026-12-07T00:03:39.363727+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 3, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 18032, in click
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 165, in click
    return await self._frame._click(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 594, in _click
    await self._channel.send("click", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.TimeoutError: Locator.click: Timeout 8000ms exceeded.
Call log:
  - waiting for get_by_role("button", name="儲存", exact=True)


```

## cold-sw-fulltext-relations — 2026-12-07T00:11:30.100898+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 3, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 18032, in click
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 165, in click
    return await self._frame._click(self._selector, strict=True, **params)
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_frame.py", line 594, in _click
    await self._channel.send("click", self._timeout, locals_to_params(locals()))
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.TimeoutError: Locator.click: Timeout 8000ms exceeded.
Call log:
  - waiting for get_by_role("button", name="Open document: 河岸閱讀室｜可執行導覽手冊 · multilingual field notes", exact=True)


```

## final-ui-deduction-evidence — 2026-12-07T00:14:43.792414+00:00

```text
Traceback (most recent call last):
  File "driver.py", line 36, in <module>
  File "<string>", line 1, in <module>
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/sync_api/_generated.py", line 20142, in scroll_into_view_if_needed
    self._sync(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_sync_base.py", line 115, in _sync
    return task.result()
           ^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 621, in scroll_into_view_if_needed
    return await self._with_element(
           ^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_locator.py", line 118, in _with_element
    return await task(
           ^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_element_handle.py", line 112, in scroll_into_view_if_needed
    await self._channel.send(
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 76, in send
    return await self._connection.wrap_api_call(
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/nvidia/ping/markword/.venv/lib/python3.12/site-packages/playwright/_impl/_connection.py", line 632, in wrap_api_call
    raise rewrite_error(error, f"{parsed_st['apiName']}: {error}") from None
playwright._impl._errors.Error: Locator.scroll_into_view_if_needed: Element is not attached to the DOM
Call log:
  - attempting scroll into view action
    - waiting for element to be stable


```

## method-correction

Initial stylesheet had 3 nonroot computed font mismatches due to author specificity; retained preliminary evidence, excluded it from final doubled-text scoring; exact repeated tests use high-specificity stylesheet, no inline sizing changes.

## hypothesis-resolved

Stillwork mobile Reply correctly scrolls and focuses reply composer (y466.8125,height286.953125 at390x844). No deduction.

## Pre-send packet guard

A 4,008-byte draft report/replay command was blocked locally before any remote write. A shortened 3,877-byte command was sent; no browser operation or file mutation was duplicated.
