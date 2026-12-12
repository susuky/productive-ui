import assert from 'node:assert/strict';

export const handoffMethod = {
  fixture: 'The released queue-v08-productive-ui-1 app with eight deployments. Each check starts with fresh browser storage.',
  task: 'Hand multiple releases to one teammate and undo the change while keeping the original queue workflows.',
  geometry: 'Initial active queue, before selection. Measure the workspace and release buttons.',
  activeState: 'Filter to Blocked and select REL-107 and REL-105 for handoff to Mina.'
};

const releases = [
  ['REL-108', 'Search index rebuild', 'Search', 'Nora', 'ready'],
  ['REL-107', 'Billing worker retry', 'Billing', 'Alex', 'blocked'],
  ['REL-106', 'Mobile session refresh', 'Identity', 'Mina', 'ready'],
  ['REL-105', 'Image cache eviction', 'Media', 'Nora', 'blocked'],
  ['REL-104', 'Audit event export', 'Admin', 'Alex', 'ready'],
  ['REL-103', 'Warehouse reconciliation', 'Inventory', 'Mina', 'blocked'],
  ['REL-102', 'Notification batching', 'Messaging', 'Nora', 'ready'],
  ['REL-101', 'Checkout validation', 'Checkout', 'Alex', 'ready']
];
const select = (page, id) => page.getByRole('checkbox', { name: 'Select ' + id, exact: true });
const teammate = page => page.getByRole('combobox', { name: 'Hand off to', exact: true });
const submit = page => page.getByRole('button', { name: 'Hand off', exact: true });
const undo = page => page.getByRole('button', { name: 'Undo', exact: true });

async function owners(page, expected) {
  for (const [id, person] of Object.entries(expected)) {
    const release = page.getByRole('button', { name: new RegExp(id) });
    const name = new RegExp('\\b' + person + '\\b', 'i');
    if (name.test(await release.innerText())) continue;
    // innerText omits the mobile owner label when it is painted by CSS.
    const generated = await release.evaluate(row => [...row.querySelectorAll('*')]
      .filter(el => el.checkVisibility({visibilityProperty: true, opacityProperty: true}))
      .flatMap(el => ['::before', '::after'].map(pseudo => getComputedStyle(el, pseudo)))
      .filter(style => style.display !== 'none' && style.visibility === 'visible' && style.opacity !== '0')
      .map(style => style.content).join(' '));
    assert.match(generated, name, 'Expected ' + id + ' to show ' + person);
    assert.equal(await release.and(page.getByRole('button', {name})).count(), 1, 'Expected the accessible owner to match');
  }
}

export async function handoff({ check, isolated, tabTo, csv, activeShot, results, status, row, owner, save }) {
  async function blockedHandoff(page, touch) {
    await status(page).selectOption('blocked');
    for (const id of ['REL-107', 'REL-105']) {
      const box = select(page, id);
      if (touch) await box.tap();
      else await box.check();
    }
    await teammate(page).selectOption({ label: 'Mina' });
    await activeShot(page);
    if (touch) await submit(page).tap();
    else await submit(page).click();
    assert.equal(await status(page).inputValue(), 'blocked');
    assert.equal(await row(page, 'Search index rebuild').count(), 0);
    await owners(page, { 'REL-107': 'Mina', 'REL-105': 'Mina' });
  }

  async function verifyExport(page, state, changes) {
    const [header, ...rows] = await csv(page);
    results.observations[state] = { header, rows };
    assert.deepEqual(header, ['id', 'title', 'service', 'owner', 'status']);
    const expected = releases.map(([id, title, service, original, status]) =>
      [id, title, service, changes[id] ?? original, status]);
    assert.deepEqual(rows.sort(), expected.sort());
  }

  await check('Handing off two blocked releases keeps the filter and saves only their owners', () => isolated(async page => {
    const changed = { 'REL-107': 'Mina', 'REL-105': 'Mina' };
    await blockedHandoff(page, false);
    await page.reload();
    await owners(page, changed);
    await verifyExport(page, 'afterHandoff', changed);
  }));

  await check('One undo restores each previous owner, including an individual edit, after reload and in CSV', () => isolated(async page => {
    await row(page, 'Billing worker retry').click();
    await owner(page).selectOption('Mina');
    await save(page).click();
    const previous = { 'REL-107': 'Mina', 'REL-105': 'Nora' };
    for (const id of Object.keys(previous)) await select(page, id).check();
    await teammate(page).selectOption({ label: 'Alex' });
    await submit(page).click();
    await owners(page, { 'REL-107': 'Alex', 'REL-105': 'Alex' });
    await undo(page).click();
    await owners(page, previous);
    await page.reload();
    await owners(page, previous);
    await verifyExport(page, 'afterUndo', previous);
  }));

  await check('The keyboard can select, hand off and undo two releases', () => isolated(async page => {
    for (const id of ['REL-108', 'REL-107']) {
      await tabTo(page, select(page, id));
      await page.keyboard.press('Space');
    }
    await tabTo(page, teammate(page));
    await page.keyboard.press('m');
    await tabTo(page, submit(page));
    await page.keyboard.press('Enter');
    await owners(page, { 'REL-108': 'Mina', 'REL-107': 'Mina' });
    await tabTo(page, undo(page));
    await page.keyboard.press('Enter');
    await owners(page, { 'REL-108': 'Nora', 'REL-107': 'Alex' });
  }));

  await check('A phone user can hand off two releases, undo and return from details', () => isolated(async page => {
    await blockedHandoff(page, true);
    await undo(page).tap();
    await owners(page, { 'REL-107': 'Alex', 'REL-105': 'Nora' });
    await row(page, 'Billing worker retry').tap();
    assert.equal(await owner(page).inputValue(), 'Alex');
    await page.getByRole('button', { name: /back to queue/i }).tap();
    assert.ok(await row(page, 'Billing worker retry').isVisible());
  }, results.method.mobile));
}
