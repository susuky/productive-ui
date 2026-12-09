
test('viewing existing plans and opening an empty new plan does not create drafts', async () => {
    const plan = row('plans', { name: 'Original', note: 'Keep the complete plan note.' });
    for (const extra of [{ row: plan }, {}]) {
        const f = fixture([plan]), saved = drafts(f), h = renderForm(f.ctx, extra);
        h.render(); await settle(); h.render();
        await h.requestClose();
        assert.equal(f.closed(), 1);
        assert.deepEqual([...saved], []);
        assert.deepEqual(f.writes, []);
        h.unmount();
    }
});

test('editing and restoring the opening values removes only the newly created plan draft', async () => {
    const plan = row('plans', { name: 'Original', note: 'Original complete note\nSecond line' });
    const f = fixture([plan]), saved = drafts(f), h = renderForm(f.ctx, { row: plan });
    h.render(); await settle(); h.render();
    change(h.render(), 'note', 'Original complete note\nSecond line\nPending work');
    await settle();
    const key = 'plan-form:v1:owner:' + plan.id;
    assert.equal(saved.get(key).fields.note, 'Original complete note\nSecond line\nPending work');
    change(h.render(), 'note', plan.data.note); await settle();
    await h.requestClose();
    assert.equal(saved.get(key), null);
    assert.deepEqual(f.writes, []);
    h.unmount();
});

test('reopening and reverting an existing pending plan preserves its complete original draft', async () => {
    const plan = row('plans', { name: 'Original', note: 'Published note' });
    const f = fixture([plan]), saved = drafts(f), first = renderForm(f.ctx, { row: plan });
    first.render(); await settle(); first.render();
    change(first.render(), 'name', '  Pending plan title  ');
    change(first.render(), 'note', 'Pending first line\nPending second line');
    await settle(); await first.requestClose(); first.unmount();
    const key = 'plan-form:v1:owner:' + plan.id, original = structuredClone(saved.get(key));
    const second = renderForm(f.ctx, { row: plan });
    second.render(); await settle(); second.render(); await settle();
    assert.deepEqual(saved.get(key), original);
    change(second.render(), 'note', 'Changed temporarily'); await settle();
    change(second.render(), 'note', original.fields.note); await settle();
    await second.requestClose();
    assert.deepEqual(saved.get(key), original);
    assert.deepEqual(f.writes, []);
    second.unmount();
});
