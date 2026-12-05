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
            assert.equal(f.ctx.rows.find((r: RecordRow) => r.id === f.session.id).data.status, 'completed');
            assertSavedHistoryRoute(f.routes, f.session.id);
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
    } finally { f.close(); }
});

test('untouched incomplete planned prescription does not block saving the four actual sets', async () => {
    const f = await workout();
    try {
        const input = f.inputs(1)[0]; input.props.onChange(draftValue(input.props.draft, 'weight', ''));
        await f.view().saveSession(f.session); assert.equal(f.view().state.saveError, '');
        assertSavedHistoryRoute(f.routes, f.session.id);
        await f.reload(); assertActual(await f.savedRows(), f.session.id, f.ctx.user.id);
        assert.equal(f.inputs(1)[0].props.draft.values.weight, '');
        assert.equal(f.inputs(1)[0].props.planned, true);
    } finally { f.close(); }
});

test('retrospective newly added actual set is saved while prefilled planned rows remain planned', async () => {
    const f = await workout();
    try {
        nodes(f.loggers[0].render()).find(element => element.props.kind === 'small add-set-row').props.onClick();
        const input = f.inputs().find(element => !f.sets.some(set => set.id === element.props.draft.id));
        assert(input);
        input.props.onChange(draftValue(draftValue(input.props.draft, 'weight', '70'), 'reps', '5'));
        await f.view().saveSession(f.session); assert.equal(f.view().state.saveError, '');
        await f.reload();
        const rows = await f.savedRows(), sets = rows.filter(r => r.kind === 'sets');
        assert.equal(sets.filter(r => r.data.status === 'completed').length, 5);
        assert.equal(sets.filter(r => r.data.status === 'planned').length, 8);
        const actual = sets.find(r => r.id === input.props.draft.id)!;
        assert.equal(actual.data.weight, 70); assert.equal(actual.data.reps, 5);
        const history = trainingHistory(rows, f.ctx.user.id).summaries.get(f.session.id)!;
        assert.equal(history.recorded, 5); assert.equal(history.planned, 8);
        assert.equal(buildTrainingReview(rows, f.ctx.user.id, '2026-12-04', '2026-12-04').current.volume, 2267.5);
    } finally { f.close(); }
});

test('save reveals its workout while retaining the history date, page and detail mode', async () => {
    const f = await workout();
    try {
        f.view().props = { ...f.view().props, route: '/train?session=' + f.session.id + '&date=2026-12-04&page=3&details=1' };
        await f.view().saveSession(f.session);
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
