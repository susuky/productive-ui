import assert from 'node:assert/strict';

export async function partialDraft(page, act) {
  const button = name => page.getByRole('button', {name});
  await act(button(/接件/));
  const field = name => page.locator('[name=' + name + ']');
  await field('customer').fill('何小姐');
  const results = [];
  for (const [date, time] of [['2027-04-07', ''], ['', '14:15']]) {
    await field('pickupDate').fill(date);
    await field('pickupTime').fill(time);
    await page.waitForTimeout(260);
    await act(page.locator('#editor-close'));
    await button(/繼續接件/).waitFor();
    await page.reload();
    await act(button(/繼續接件/));
    const actual = await Promise.all(['customer','pickupDate','pickupTime'].map(k => field(k).inputValue()));
    assert.deepEqual(actual, ['何小姐',date,time]);
    results.push(actual);
  }
  return results;
}
