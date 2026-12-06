import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import { IndexedRepository } from '../packages/storage/repository.ts';
import { id, type RecordRow } from '../packages/domain/types.ts';
import { buildTrainingReview } from '../packages/domain/training-review.ts';
import { trainingHistory } from '../apps/web/src/lib/training-history.ts';
import { draftValue } from '../apps/web/src/lib/training.ts';
import { loadUi } from './fixtures/load-ui.ts';
import { hook, nodes, row, ready } from './fixtures/set-logger.ts';

let Training: any, SetLogger: any;
const globals = new Map(['window', 'document', 'location', 'navigator', 'requestAnimationFrame'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
before(async () => {
    for (const [key, value] of Object.entries({
        window: Object.assign(new EventTarget(), { setInterval, clearInterval }),
        document: Object.assign(new EventTarget(), { documentElement: { lang: 'zh-Hant' }, visibilityState: 'visible' }),
        location: { hash: '#/train' }, navigator: { onLine: false },
        requestAnimationFrame: (callback: FrameRequestCallback) => setTimeout(() => callback(performance.now()), 0),
    })) Object.defineProperty(globalThis, key, { configurable: true, value });
    ({ Training, SetLogger } = await loadUi("export { Training } from './apps/web/src/pages/Training.tsx'; export { SetLogger } from './apps/web/src/components/SetLogger.tsx';"));
});
after(() => { for (const [key, descriptor] of globals) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete (globalThis as any)[key]; });

async function workout(batch = true, entryMode = 'after_training') {
    const owner = id(), session = row('sessions', { name: 'Upper A', date: '2026-12-04', status: 'active', entryMode });
    const exercises = ['Bench', 'Row', 'Press'].map(name => row('exercises', { name, trackingMode: 'weight_reps', weightMode: 'total' }));
    const blocks = exercises.map((exercise, position) => row('blocks', { exerciseId: exercise.id, sessionId: session.id, nameSnapshot: exercise.data.name, position }));
    const sets = blocks.flatMap((block, b) => Array.from({ length: 4 }, (_, position) => row('sets', {
        sessionId: session.id, exerciseId: block.data.exerciseId, blockId: block.id, position,
        weight: b === 0 ? position < 2 ? 65 : 67.5 : b === 1 ? 45 : 18,
        reps: b === 0 ? [8, 8, 7, 6][position] : 10,
        status: b === 0 ? 'completed' : 'planned', setKind: 'work', side: 'both',
        plannedSnapshot: { weight: b === 0 ? 65 : b === 1 ? 45 : 18, reps: b === 0 ? 8 : 10 },
    })));
    const initial = [session, ...exercises, ...blocks, ...sets].map(value => Object.assign(value, { userId: owner }));
    let repo = await IndexedRepository.open(owner, id());
    await repo.snapshot(initial, 'fixture');
    const routes: string[] = [], toasts: string[] = [], loggers: ReturnType<typeof hook>[] = [];
    let view: any, fail = false;
    const ctx: any = {
        user: { id: owner }, privacyGeneration: 0, rows: await repo.list(),
        repo: { meta: (...args: any[]) => (repo.meta as any)(...args), get: (...args: any[]) => (repo.get as any)(...args), list: (...args: any[]) => (repo.list as any)(...args) },
        goto: (route: string) => routes.push(route), toast: (message: string) => toasts.push(message),
        write: async (...args: any[]) => { if (fail) throw Error('Storage write failed'); const saved = await (repo.write as any)(...args); await refresh(); return saved; },
    };
    async function refresh() { ctx.rows = await repo.list(); for (const h of loggers) h.render(); }
    if (batch) ctx.writeBatch = async (writes: any[]) => { if (fail) throw Error('Storage write failed'); const saved = await repo.writeBatch(writes); await refresh(); return saved; };
    async function mount() {
        view = new Training({ ctx, route: '/train?session=' + session.id });
        view.mounted = true; view.setState = (update: any) => Object.assign(view.state, typeof update === 'function' ? update(view.state, view.props) : update);
        for (const block of blocks) {
            const h = hook(SetLogger, { ctx, session: ctx.rows.find((r: RecordRow) => r.id === session.id), block, exercise: exercises.find(r => r.id === block.data.exerciseId), disabled: false, register: view.registerEntry, onEdit() {} });
            loggers.push(h); await ready(h);
            for (let i = 0; i < 100 && !view.entries.get(block.id)?.ready(); i++) { await new Promise(done => setTimeout(done, 2)); h.render(); }
            assert.equal(view.entries.get(block.id)?.ready(), true);
        }
    }
    await mount();
    return {
        ctx, session, blocks, sets, loggers, routes, toasts, view: () => view,
        fail: (value: boolean) => { fail = value; },
        inputs: (block = 0) => nodes(loggers[block].render()).filter(element => element.props.draft),
        async reload() {
            for (const h of loggers) h.unmount(); loggers.length = 0; view.mounted = false;
            repo.close(); repo = await IndexedRepository.open(owner, id()); ctx.rows = await repo.list(); await mount();
        },
        async savedRows() { return repo.list(); },
        close() { for (const h of loggers) h.unmount(); repo.close(); },
    };
}
function assertActual(rows: RecordRow[], sessionId: string, owner: string, expectedVolume = 1917.5) {
    const sets = rows.filter(r => r.kind === 'sets' && r.data.sessionId === sessionId);
    assert.equal(sets.filter(r => r.data.status === 'completed').length, 4);
    assert.equal(sets.filter(r => r.data.status === 'planned').length, 8);
    const history = trainingHistory(rows, owner), summary = history.summaries.get(sessionId)!;
    assert.equal(summary.recorded, 4); assert.equal(summary.planned, 8);
    assert.equal([...history.blockSummaries.values()].reduce((n, b) => n + b.volumeKg, 0), expectedVolume);
    const stats = buildTrainingReview(rows, owner, '2026-12-04', '2026-12-04');
    assert.equal(stats.current.sets, 4); assert.equal(stats.current.volume, expectedVolume);
}

function assertSavedHistoryRoute(routes: string[], sessionId: string) {
    assert.equal(routes.length, 1);
    const destination = new URL(routes[0], 'https://atlas.test');
    assert.equal(destination.pathname, '/train');
    assert.equal(destination.searchParams.get('view'), 'history');
    assert.equal(destination.searchParams.get('saved'), sessionId);
    assert.equal(destination.searchParams.has('session'), false);
}

for (const batch of [true, false]) for (const entryMode of ['after_training', 'during_training']) {
    test('whole-workout save retains 4 recorded and 8 planned through reload, history and statistics: ' + entryMode + ', batch=' + batch, async () => {
        const f = await workout(batch, entryMode);
        try {
            await f.view().saveSession(f.session);
            assert.equal(f.view().state.saveError, '');
            await f.reload(); assertActual(await f.savedRows(), f.session.id, f.ctx.user.id);
            assert.equal(f.ctx.rows.find((r: RecordRow) => r.id === f.session.id).data.status, 'active');
            assert.deepEqual(f.routes, []);
        } finally { f.close(); }
    });
}

test('failed whole-workout save retains a completed edit and planned input, then retry persists exactly the intended results', async () => {
    const f = await workout();
    try {
        let input = f.inputs()[0]; input.props.onChange(draftValue(input.props.draft, 'weight', '70'));
        input = f.inputs(1)[0]; input.props.onChange(draftValue(input.props.draft, 'weight', '47.5'));
        f.fail(true); await f.view().saveSession(f.session);
        assert.equal(f.view().state.saveError, 'Storage write failed');
        assert.deepEqual(f.routes, []); assert.deepEqual(f.toasts, []);
        assertActual(await f.savedRows(), f.session.id, f.ctx.user.id);
        assert.equal(f.inputs()[0].props.draft.values.weight, '70');
        assert.equal(f.inputs(1)[0].props.draft.values.weight, '47.5');
        f.fail(false); await f.view().saveSession(f.session); await f.reload();
        assertActual(await f.savedRows(), f.session.id, f.ctx.user.id, 1957.5);
        assert.equal(f.inputs()[0].props.draft.values.weight, '70');
        assert.equal(f.inputs(1)[0].props.draft.values.weight, '47.5');
        assert.equal(f.inputs(1)[0].props.planned, true);
        assert.equal((await f.savedRows()).find(r => r.id === f.sets[4].id)!.data.weight, 47.5);
    } finally { f.close(); }
});

test('untouched incomplete planned prescription does not block saving the four actual sets', async () => {
    const f = await workout();
    try {
        const input = f.inputs(1)[0]; input.props.onChange(draftValue(input.props.draft, 'weight', ''));
        await f.view().saveSession(f.session); assert.equal(f.view().state.saveError, '');
        assert.deepEqual(f.routes, []);
        await f.reload(); assertActual(await f.savedRows(), f.session.id, f.ctx.user.id);
        assert.equal(f.inputs(1)[0].props.draft.values.weight, '');
        assert.equal(f.inputs(1)[0].props.planned, true);
    } finally { f.close(); }
});

for (const batch of [true, false]) test('newly added input saves as planned with edited existing plans through reload: batch=' + batch, async () => {
    const f = await workout(batch);
    try {
        const note = '夜間天文站的第三組：保留原始敘述與每一下的節奏。 Field log: this value is a prescription until Record is pressed.';
        const planned = f.inputs(1)[0];
        planned.props.onChange(draftValue(draftValue(draftValue(planned.props.draft, 'weight', '47.5'), 'reps', '11'), 'note', note));
        nodes(f.loggers[0].render()).find(element => element.props.kind === 'small add-set-row').props.onClick();
        const input = f.inputs().find(element => !f.sets.some(set => set.id === element.props.draft.id));
        assert(input);
        input.props.onChange(draftValue(draftValue(draftValue(input.props.draft, 'weight', '70'), 'reps', '5'), 'note', note));
        const progress = nodes(f.view().render()).find(element => element.props.className === 'session-set-progress');
        assert.equal(progress.props.children[0], 4); assert.equal(progress.props.children[2], 13);
        await f.view().saveSession(f.session); assert.equal(f.view().state.saveError, '');
        await f.reload();
        const rows = await f.savedRows(), sets = rows.filter(r => r.kind === 'sets');
        assert.equal(sets.filter(r => r.data.status === 'completed').length, 4);
        assert.equal(sets.filter(r => r.data.status === 'planned').length, 9);
        const added = sets.find(r => r.id === input.props.draft.id)!;
        assert.equal(added.data.weight, 70); assert.equal(added.data.reps, 5); assert.equal(added.data.note, note); assert.equal(added.data.status, 'planned');
        const edited = sets.find(r => r.id === planned.props.draft.id)!;
        assert.equal(edited.data.weight, 47.5); assert.equal(edited.data.reps, 11); assert.equal(edited.data.note, note); assert.equal(edited.data.status, 'planned');
        assert.deepEqual(edited.data.plannedSnapshot, { weight: 45, reps: 10 });
        const history = trainingHistory(rows, f.ctx.user.id).summaries.get(f.session.id)!;
        assert.equal(history.recorded, 4); assert.equal(history.planned, 9);
        assert.equal(buildTrainingReview(rows, f.ctx.user.id, '2026-12-04', '2026-12-04').current.volume, 1917.5);
        assert.equal(f.toasts.at(-1), '已儲存，9 組待記錄');
        assert.equal(rows.find(r => r.id === f.session.id)!.data.status, 'active');
    } finally { f.close(); }
});

for (const batch of [true, false]) test('a new planned row keeps an otherwise fully recorded workout active: batch=' + batch, async () => {
    const f = await workout(batch);
    try {
        for (const block of [1, 2]) for (let i = 0; i < 4; i++) assert.equal(await f.inputs(block)[i].props.onRecord(), true);
        nodes(f.loggers[0].render()).find(element => element.props.kind === 'small add-set-row').props.onClick();
        await f.view().saveSession(f.session); assert.equal(f.view().state.saveError, '');
        await f.reload();
        const rows = await f.savedRows(), summary = trainingHistory(rows, f.ctx.user.id).summaries.get(f.session.id)!;
        assert.equal(summary.recorded, 12); assert.equal(summary.planned, 1);
        assert.equal(rows.find(r => r.id === f.session.id)!.data.status, 'active');
        assert.equal(f.toasts.at(-1), '已儲存，1 組待記錄');
    } finally { f.close(); }
});

for (const batch of [true, false]) test('Record then unrecord survives whole-workout Save and reload without losing values: batch=' + batch, async () => {
    const f = await workout(batch);
    try {
        const original = f.inputs(1)[0], targetId = original.props.draft.id;
        const note = '雲隙中止了最後一組；稍後再做。 Interrupted observation: retain the exact values and this original note.';
        original.props.onChange(draftValue(draftValue(original.props.draft, 'weight', '52.5'), 'note', note));
        assert.equal(await f.inputs(1)[0].props.onRecord(), true);
        assert.equal(await f.inputs(1)[0].props.onUnrecord(), true);
        await f.view().saveSession(f.session); assert.equal(f.view().state.saveError, '');
        await f.reload();
        const rows = await f.savedRows(), saved = rows.find(r => r.id === targetId)!;
        assert.equal(saved.data.status, 'planned'); assert.equal(saved.data.weight, 52.5); assert.equal(saved.data.note, note);
        assertActual(rows, f.session.id, f.ctx.user.id);
        assert.equal(f.inputs(1)[0].props.planned, true);
        assert.equal(await f.inputs(1)[0].props.onRecord(), true);
        assert.equal((await f.savedRows()).find(r => r.id === targetId)!.data.status, 'completed');
    } finally { f.close(); }
});

test('Finish reveals its workout while retaining the history date, page and detail mode', async () => {
    const f = await workout();
    try {
        f.view().props = { ...f.view().props, route: '/train?session=' + f.session.id + '&date=2026-12-04&page=3&details=1' };
        await f.view().saveSession(f.session, 'finish');
        assertSavedHistoryRoute(f.routes, f.session.id);
        const destination = new URL(f.routes[0], 'https://atlas.test');
        assert.equal(destination.searchParams.get('date'), '2026-12-04');
        assert.equal(destination.searchParams.get('page'), '3');
        assert.equal(destination.searchParams.get('details'), '1');
    } finally { f.close(); }
});

test('save retains an explicit analysis return with its selection and scroll', async () => {
    const f = await workout();
    try {
        const back = '/insights/exercise/bench?from=2026-11-01&to=2026-12-04&scroll=380';
        f.view().props = { ...f.view().props, route: '/train?session=' + f.session.id + '&returnTo=' + encodeURIComponent(back) };
        await f.view().saveSession(f.session);
        assert.deepEqual(f.routes, [back]);
    } finally { f.close(); }
});


test('Undo delete restores a new set with its exact edited fields and Save keeps it through reload', async () => {
    const f = await workout();
    try {
        nodes(f.loggers[0].render()).find(element => element.props.kind === 'small add-set-row').props.onClick();
        let input = f.inputs().find(element => !f.sets.some(set => set.id === element.props.draft.id));
        const targetId = input.props.draft.id, note = '雨後復原的新組 / Restore this edited draft';
        input.props.onChange(draftValue(draftValue(draftValue(input.props.draft, 'weight', '72.5'), 'reps', '6'), 'note', note));
        input = f.inputs().find(element => element.props.draft.id === targetId);
        await input.props.onRemove();
        assert.equal(f.inputs().some(element => element.props.draft.id === targetId), false);
        const undo = nodes(f.loggers[0].render()).find(element => element.props.children === '復原刪除');
        assert(undo); undo.props.onClick();
        input = f.inputs().find(element => element.props.draft.id === targetId);
        assert.equal(input.props.draft.values.weight, '72.5');
        assert.equal(input.props.draft.values.reps, '6');
        assert.equal(input.props.draft.values.note, note);
        assert.equal(nodes(f.loggers[0].render()).some(element => element.props.children === '復原刪除'), false);
        await f.view().saveSession(f.session);
        assert.deepEqual(f.routes, []);
        await f.reload();
        const saved = (await f.savedRows()).find(row => row.id === targetId)!;
        assert.equal(saved.data.weight, 72.5); assert.equal(saved.data.reps, 6); assert.equal(saved.data.note, note);
    } finally { f.close(); }
});


for (const batch of [true, false]) test('recorded sets persist without a second commit and stay active until explicit Finish: batch=' + batch, async () => {
    const f = await workout(batch);
    try {
        for (const block of [1, 2]) for (let i = 0; i < 4; i++) assert.equal(await f.inputs(block)[i].props.onRecord(), true);
        const original = await f.savedRows();
        const finish = nodes(f.view().render()).find(element => element.props['data-ux-action'] === 'complete_workout');
        assert.equal(finish.props.children, '完成訓練');
        assert.equal(nodes(f.view().render()).some(element => element.props.children === '儲存進度'), false);
        assert.equal(f.view().state.saveError, '');
        assert.deepEqual(f.routes, []);
        await f.reload();
        const progress = await f.savedRows();
        assert.equal(progress.find(row => row.id === f.session.id)!.data.status, 'active');
        assert.equal(progress.find(row => row.id === f.session.id)!.data.recordedAt, undefined);
        assert.deepEqual(progress, original);
        const reopenedFinish = nodes(f.view().render()).find(element => element.props['data-ux-action'] === 'complete_workout');
        assert.equal(reopenedFinish.props.children, '完成訓練');
        await reopenedFinish.props.onClick();
        const completed = await f.savedRows();
        assert.equal(completed.find(row => row.id === f.session.id)!.data.status, 'completed');
        assert.ok(completed.find(row => row.id === f.session.id)!.data.recordedAt);
        assert.deepEqual(completed.filter(row => row.kind !== 'sessions'), original.filter(row => row.kind !== 'sessions'));
        assertSavedHistoryRoute(f.routes, f.session.id);
    } finally { f.close(); }
});

for (const batch of [true, false]) test('all recorded sets do not implicitly finish through ordinary Save: batch=' + batch, async () => {
    const f = await workout(batch);
    try {
        for (const block of [1, 2]) for (let i = 0; i < 4; i++) assert.equal(await f.inputs(block)[i].props.onRecord(), true);
        const original = await f.savedRows();
        await f.view().saveSession(f.session, 'save');
        await f.reload();
        assert.deepEqual(await f.savedRows(), original);
        assert.equal((await f.savedRows()).find(row => row.id === f.session.id)!.data.status, 'active');
    } finally { f.close(); }
});

test('the last recorded set remains visible for immediate correction while earlier history stays folded', async () => {
    const f = await workout();
    try {
        assert(f.inputs(0).every(input => input.props.hidden));
        for (let index = 0; index < 4; index++) {
            const input = f.inputs(1)[index];
            assert.equal(await input.props.onRecord(), true);
            const rows = f.inputs(1);
            assert.equal(rows[index].props.hidden, false);
            if (index) assert.equal(rows[index - 1].props.hidden, true);
        }
        const last = f.inputs(1)[3];
        last.props.onChange({ ...last.props.draft, values: { ...last.props.draft.values, weight: '47.25' } });
        assert.equal(f.inputs(1)[3].props.hidden, false);
        assert.equal(await f.inputs(1)[3].props.onRecord(), true);
        const saved = (await f.savedRows()).find((row: RecordRow) => row.id === last.props.draft.id)!;
        assert.equal(saved.data.weight, 47.25);
        assert.equal(saved.data.status, 'completed');
        assert.equal(f.inputs(1)[3].props.hidden, false);
        const toggle = nodes(f.loggers[1].render()).find(element => element.props.className === 'set-completed-toggle');
        toggle.props.onClick();
        assert(f.inputs(1).every(input => !input.props.hidden));
        nodes(f.loggers[1].render()).find(element => element.props.className === 'set-completed-toggle').props.onClick();
        assert(f.inputs(1).every(input => input.props.hidden));
    } finally { f.close(); }
});



test('saved prescriptions are not unsaved changes; editing a plan stays pending until its existing progress save commits', async () => {
    const f = await workout();
    try {
        const handle = () => f.view().entries.get(f.blocks[1].id);
        const action = () => nodes(f.view().render()).find(element => ['save_workout', 'complete_workout'].includes(element.props['data-ux-action']));
        assert.equal(handle().hasPending(), true);
        assert.equal(handle().hasPending({ preservePlanned: true }), false);
        assert.equal(action().props.children, '結束訓練');
        let input = f.inputs(1)[0];
        input.props.onChange(draftValue(input.props.draft, 'weight', '47.5'));
        f.loggers[1].render();
        assert.equal(handle().hasPending({ preservePlanned: true }), true);
        assert.equal(action().props.children, '儲存修改');
        await action().props.onClick();
        assert.equal(f.view().state.saveError, '');
        assert.equal(handle().hasPending({ preservePlanned: true }), false);
        assert.equal(action().props.children, '結束訓練');
        await f.reload();
        assert.equal(f.inputs(1)[0].props.draft.values.weight, '47.5');
        assert.equal(handle().hasPending({ preservePlanned: true }), false);
        const saved = await f.savedRows();
        assert.equal(saved.find(row => row.id === f.session.id)!.data.status, 'active');
        assert.equal(saved.filter(row => row.kind === 'sets' && row.data.status === 'planned').length, 8);
    } finally { f.close(); }
});
