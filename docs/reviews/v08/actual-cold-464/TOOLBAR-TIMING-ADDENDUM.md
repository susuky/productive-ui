# Toolbar capture timing addendum

Date: 2026-12-10. Added after PRODUCT.md and SCORES.md were sealed. Those files and their scores remain unchanged.

## Observed sequence

The original writing module entered complete paragraphs with keyboard input. For each of the four section headings it clicked that heading, then selected `標題` in the visible `段落樣式` combobox. It made no direct call to editor selection or BlockSelection internals.

Next, the actual controller commands were:

```js
await c.page.getByRole('textbox', {name: '筆記內容', exact: true}).click();
await c.page.keyboard.press('Control+End');
await c.page.keyboard.press('Enter');
await c.page.getByRole('button', {name: '插入', exact: true}).click();
await c.page.getByRole('menuitem', {name: '待辦清單', exact: true}).click();
await c.page.keyboard.insertText('出發前確認西側門與電梯通行。');
await c.page.keyboard.press('Enter');
await c.page.keyboard.insertText('09:10 開始等待區記錄，六人啟動示範。');
await c.page.keyboard.press('Escape');
await c.shot('05-authored-brief-editing');
```

The next submitted command began:

```js
await c.page.mouse.click(1290, 500);
await c.shot('06-authored-brief-reading');
```

`shot` directly awaited `page.screenshot()`. It inserted no delay and did not wait for the toolbar's transition to settle. The 30-second locator timeout in this command occurred **after** screenshot 06 was saved.

## Correct interpretation

Screenshot 06 records a visible toolbar immediately after the blank-area click. This sequence supplies no observation of its visibility 400 ms after that click. The sealed report's subjective interruption and original scores are retained as the first review; this evidence does not establish a persistent toolbar after the transition finishes. No post-transition result was measured in this review.

## Readback receipt

The completed original controller output was read, without restarting it, through WebCodex jobs `ef4dc47da47f4e1985cd3ed60bf9839a` and `9b67348af3d648d995a7f089a4200ea0`. The second read ended at cursor 148716, `has_more: false`, process exit 0. The original driver is private at `.artifacts/actual-cold-464/write-brief.mjs`; the original controller is private at `.artifacts/actual-cold-464/controller.mjs`. This addendum contains the relevant operation sequence, with no authentication or browser-storage contents.
