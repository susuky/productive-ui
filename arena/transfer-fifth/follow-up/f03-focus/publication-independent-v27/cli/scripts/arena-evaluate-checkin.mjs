import assert from 'node:assert/strict';

const attendees = [
  ['Anya Bell', 'INK-204'], ['Milo Chen', 'INK-315'], ['Noor Patel', 'INK-426'],
  ['Tess Bell', 'INK-537'], ['Finn Reyes', 'INK-648'], ['June Park', 'INK-759']
];

export const checkinMethod = {
  fixture: 'Six original workshop attendees. Nobody has arrived. Each check starts with fresh browser storage.',
  task: 'Find an attendee by name or ticket, check them in, correct a mistake and export the full list.',
  geometry: 'Initial attendance list. Count the visible check-in buttons in the main workspace.',
  activeState: 'Search for Bell and check in Anya Bell.'
};

function search(page) {
  const label = { name: 'Search attendees', exact: true };
  return page.getByRole('searchbox', label).or(page.getByRole('textbox', label));
}
const action = (page, name, checked = false) => page.getByRole('button', {
  name: (checked ? 'Undo check-in for ' : 'Check in ') + name, exact: true
});

async function count(page, expected) {
  const text = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  const number = '\\b0*' + expected + '\\b';
  const label = '(?:checked[ -]in|arrived|arrivals|present)';
  const total = /\b0*6\b/.test(text);
  const value = new RegExp(number + '\\s*(?:/|(?:out )?of)\\s*0*6\\b|' +
    number + '\\s*' + label + '|' + label + '[:\\s]*' + number, 'i');
  assert.ok(total && value.test(text), 'Expected a visible attendance count of ' + expected + ' out of 6. Saw ' + text.slice(0, 160));
}

export async function checkin({ check, isolated, tabTo, csv, activeShot, results }) {
  await check('All six attendees start unchecked with their names and tickets visible', () => isolated(async page => {
    const text = (await page.locator('body').innerText()).toLowerCase();
    for (const [name, ticket] of attendees) {
      assert.ok(text.includes(name.toLowerCase()) && text.includes(ticket.toLowerCase()), 'Missing ' + name + ' or ' + ticket);
      assert.ok(await action(page, name).isVisible(), 'Missing check-in button for ' + name);
    }
    await count(page, 0);
  }));

  await check('Partial names and tickets narrow the list, and clearing an empty search brings everyone back', () => isolated(async page => {
    const field = search(page);
    const buttons = page.getByRole('button', { name: /^Check in /i });
    await field.fill('Bell');
    await action(page, 'Milo Chen').waitFor({ state: 'hidden' });
    assert.equal(await buttons.count(), 2);
    assert.ok(await action(page, 'Anya Bell').isVisible() && await action(page, 'Tess Bell').isVisible());
    await field.fill('537');
    await action(page, 'Anya Bell').waitFor({ state: 'hidden' });
    assert.equal(await buttons.count(), 1);
    assert.ok(await action(page, 'Tess Bell').isVisible());
    await field.fill('INK-000');
    await buttons.first().waitFor({ state: 'hidden' });
    await field.fill('');
    await buttons.nth(5).waitFor();
    assert.equal(await buttons.count(), 6);
  }));

  await check('The attendance count covers the whole workshop while searching and correcting a mistake', () => isolated(async page => {
    await search(page).fill('Bell');
    await action(page, 'Milo Chen').waitFor({ state: 'hidden' });
    await action(page, 'Anya Bell').click();
    await action(page, 'Anya Bell', true).waitFor();
    await activeShot(page);
    await search(page).fill('INK-648');
    await action(page, 'Anya Bell', true).waitFor({ state: 'hidden' });
    await count(page, 1);
    await action(page, 'Finn Reyes').click();
    await count(page, 2);
    await search(page).fill('Bell');
    await action(page, 'Anya Bell', true).click();
    await count(page, 1);
    await search(page).fill('');
    await action(page, 'Finn Reyes', true).waitFor();
  }));

  await check('Reload retains arrivals and corrections for the right people', () => isolated(async page => {
    await action(page, 'Tess Bell').click();
    await action(page, 'Milo Chen').click();
    await page.reload();
    await action(page, 'Tess Bell', true).click();
    await page.reload();
    for (const [name] of attendees) {
      assert.ok(await action(page, name, name === 'Milo Chen').isVisible(), 'Wrong attendance after reload for ' + name);
    }
    await count(page, 1);
  }));

  await check('Filtered CSV includes all six people with current attendance', () => isolated(async page => {
    await action(page, 'June Park').click();
    await action(page, 'Noor Patel').click();
    await action(page, 'June Park', true).click();
    await search(page).fill('INK-759');
    await action(page, 'Noor Patel', true).waitFor({ state: 'hidden' });
    const [header, ...rows] = await csv(page);
    results.observations.export = { filter: 'INK-759', header, rows };
    assert.deepEqual(header, ['name', 'ticket', 'checked_in']);
    assert.deepEqual(rows.sort(), attendees.map(([name, ticket]) => [name, ticket, name === 'Noor Patel' ? 'yes' : 'no']).sort());
  }));

  await check('Keyboard search, check-in and undo work without a pointer', () => isolated(async page => {
    await tabTo(page, search(page));
    await page.keyboard.type('426');
    await tabTo(page, action(page, 'Noor Patel'));
    await page.keyboard.press('Enter');
    await count(page, 1);
    await tabTo(page, action(page, 'Noor Patel', true));
    await page.keyboard.press('Space');
    await count(page, 0);
    assert.ok(await action(page, 'Noor Patel').isVisible());
  }));

  await check('Phone users can find, check in and correct an attendee by touch', () => isolated(async page => {
    await search(page).tap();
    await search(page).fill('Bell');
    await action(page, 'Milo Chen').waitFor({ state: 'hidden' });
    await action(page, 'Anya Bell').tap();
    await action(page, 'Anya Bell', true).waitFor();
    await activeShot(page);
    await count(page, 1);
    await action(page, 'Anya Bell', true).tap();
    await count(page, 0);
    assert.ok(await action(page, 'Anya Bell').isVisible());
  }, results.method.mobile));
}
