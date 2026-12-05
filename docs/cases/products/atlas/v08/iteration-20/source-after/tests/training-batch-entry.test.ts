import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { loadUi } from './fixtures/load-ui.ts';
import { id } from '../packages/domain/types.ts';
import type { Kind, RecordRow } from '../packages/domain/types.ts';
import { validateData } from '../packages/domain/validate.ts';
import { draftFrom, draftMetric, draftValue, stageMetricValues } from '../apps/web/src/lib/training.ts';

let SetLogger: any, ExercisePicker: any, Training: any;
before(async () => {
    ({ SetLogger, ExercisePicker, Training } = await loadUi("export { SetLogger } from './apps/web/src/components/SetLogger.tsx';export { ExercisePicker, Training } from './apps/web/src/pages/Training.tsx';"));
});
const row = (kind: Kind, data: any, entityId = id()): RecordRow => ({ kind, id: entityId, userId: 'owner', revision: 1, createdAt: '2026-10-16T00:00:00Z', updatedAt: '2026-10-16T00:00:00Z', deletedAt: null, data });
const settle = () => new Promise<void>(done => setImmediate(done));
function hook(component: any, initialProps: any) {
    const shared = (React as any).__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
    const cells: any[] = [], effectCells: any[] = []; let index = 0, effects: (() => void)[] = [], props = initialProps;
    const effect = (run: any, deps?: any[]) => { const i = index++, old = effectCells[i]; if (!old || !deps || deps.some((d, index) => d !== old.deps?.[index])) { effects.push(() => { old?.cleanup?.(); effectCells[i] = { deps, cleanup: run() }; }); } };
    const dispatcher = {
        useRef(value: any) { const i = index++; return cells[i] ||= { current: value }; },
        useState(value: any) { const i = index++; if (!(i in cells)) cells[i] = typeof value === 'function' ? value() : value; return [cells[i], (next: any) => { cells[i] = typeof next === 'function' ? next(cells[i]) : next; }]; },
        useMemo(factory: any) { index++; return factory(); }, useEffect: effect, useLayoutEffect: effect,
        useId() { return 'test-id-' + index++; },
    };
    return {
        render(next = props): any { props = next; const old = shared.current; shared.current = dispatcher; index = 0; effects = []; let view; try { view = component(props); } finally { shared.current = old; } effects.forEach(run => run()); return view; },
        unmount() { effectCells.forEach(cell => cell?.cleanup?.()); },
    };
}
function nodes(element: any): any[] { if (Array.isArray(element)) return element.flatMap(nodes); return React.isValidElement(element) ? [element, ...nodes((element.props as any).children)] : []; }
function fixture(settings: any = { trackingMode: 'weight_reps', weightMode: 'total' }) {
    const exercise = row('exercises', { name: 'Batch move', ...settings }), session = row('sessions', { name: 'Routine', date: '2026-10-16', status: 'active' }), block = row('blocks', { exerciseId: exercise.id, sessionId: session.id, nameSnapshot: 'Batch move', position: 0 });
    const metadata = new Map<string, any>(), writes: RecordRow[] = [], modals: any[] = []; let entry: any, onWrite = () => {};
    const ctx: any = { user: { id: 'owner' }, rows: [exercise, session, block], modal: (_title: string, content: any) => { modals.push(content); }, close: () => { modals.pop(); }, repo: { async meta(key: string, value?: any) { if (value !== undefined) metadata.set(key, structuredClone(value)); return structuredClone(metadata.get(key)); }, async list(kind?: Kind) { return ctx.rows.filter((r: RecordRow) => !kind || r.kind === kind); } } };
    ctx.write = async (kind: Kind, data: any, entityId: string, remove = false) => { const previous = ctx.rows.find((r: RecordRow) => r.kind === kind && r.id === entityId); const saved = { ...row(kind, remove ? previous.data : validateData(kind, data), entityId), deletedAt: remove ? '2026-10-16T01:00:00Z' : null }; ctx.rows = [...ctx.rows.filter((r: RecordRow) => r.kind !== kind || r.id !== entityId), saved]; writes.push(saved); onWrite(); return saved; };
    const props = { ctx, exercise, session, block, disabled: false, onEdit() {}, register: (_: string, value: any) => { entry = value; } };
    const h = hook(SetLogger, props);
    onWrite = () => h.render();
    const inputs = () => nodes(h.render()).filter(element => element.props.draft);
    const add = (values: Record<string, string> = {}) => { nodes(h.render()).find(element => element.props.kind === 'small add-set-row').props.onClick(); const input = inputs().at(-1); let draft = input.props.draft; for (const [key, value] of Object.entries(values)) draft = draftValue(draft, key, value); if (Object.keys(values).length) input.props.onChange(draft); return draft.id; };
    const recover = () => nodes(h.render()).find(element => element.props.kind === 'text small set-recover-input');
    return { ctx, exercise, session, block, metadata, writes, modals, h, props, inputs, add, recover, entry: () => entry, sets: () => ctx.rows.filter((r: RecordRow) => r.kind === 'sets' && !r.deletedAt) as RecordRow[] };
}
function history(f: ReturnType<typeof fixture>, entries: any[], date = '2026-10-15') {
    const session = row('sessions', { name: 'Previous', date, status: 'completed' });
    const block = row('blocks', { exerciseId: f.exercise.id, sessionId: session.id, position: 0 });
    const sets = entries.map((data, position) => row('sets', { sessionId: session.id, blockId: block.id, exerciseId: f.exercise.id, position, status: 'completed', setKind: 'work', ...data }));
    f.ctx.rows.push(session, block, ...sets);
    return { session, block, sets };
}

test('previous sets remain optional until chosen, then stage all six tracking modes and save canonical values', async () => {
    const cases = [
        [{ trackingMode: 'weight_reps', weightUnit: 'lb' }, { weight: 9.0718474, reps: 5 }],
        [{ trackingMode: 'reps_only' }, { reps: 0 }],
        [{ trackingMode: 'time_only', timeUnit: 'min' }, { seconds: 73.1234567 }],
        [{ trackingMode: 'distance_time', distanceUnit: 'km', timeUnit: 'min' }, { meters: 1234.56789, seconds: 73.1234567 }],
        [{ trackingMode: 'weighted_time', weightUnit: 'lb', timeUnit: 'min' }, { weight: -9.0718474, seconds: 73.1234567 }],
        [{ trackingMode: 'weight_distance', weightUnit: 'lb', distanceUnit: 'km' }, { weight: 0, meters: 1234.56789 }],
    ];
    for (const [settings, expected] of cases) {
        const f = fixture({ ...settings, defaultSide: 'both' });
        history(f, ['warmup', 'work'].map((setKind, index) => ({ ...expected, setKind, side: index ? 'right' : 'left', effort: 9, note: 'previous only', tags: ['top_set'] })));
        f.h.render(); await settle();
        assert.equal(f.inputs().length, 0); assert.equal(f.entry().hasPending(), false);
        const bring = nodes(f.h.render()).find(element => element.props.children === '帶入上次紀錄');
        assert(bring); assert.equal(bring.props.disabled, false); bring.props.onClick();
        const inputs = f.inputs(), ids = inputs.map(input => input.props.draft.id);
        assert.equal(inputs.length, 2); assert.equal(f.writes.length, 0);
        assert.deepEqual(inputs.map(input => input.props.draft.values.setKind), ['warmup', 'work']);
        assert.deepEqual(inputs.map(input => input.props.draft.values.side), ['left', 'right']);
        for (const input of inputs) {
            assert.equal(input.props.draft.values.effort, ''); assert.equal(input.props.draft.values.note, ''); assert.deepEqual(input.props.draft.tags, []);
        }
        assert.equal(f.entry().validate(), true); await f.entry().save();
        const saved = f.sets().filter(set => set.data.sessionId === f.session.id);
        assert.deepEqual(saved.map(set => set.id), ids);
        for (const set of saved) for (const [key, value] of Object.entries(expected)) assert.equal(set.data[key], value);
        f.h.unmount();
    }
});

test('a block without previous history has no import action and remains empty', async () => {
    const f = fixture(); f.h.render(); await settle();
    assert(!nodes(f.h.render()).some(element => element.props.children === '帶入上次紀錄'));
    assert.equal(f.inputs().length, 0); assert.equal(f.entry().hasPending(), false); assert.equal(f.writes.length, 0);
    f.h.unmount();
});

test('historical rows keep their recorded fields and weight meaning after the exercise mode changes', async () => {
    const f = fixture({ trackingMode: 'time_only', weightMode: 'per_hand' });
    f.block.data.performanceSnapshot = { trackingMode: 'weight_reps', weightMode: 'total', equipment: 'barbell' };
    const saved = row('sets', { sessionId: f.session.id, blockId: f.block.id, exerciseId: f.exercise.id, position: 0, status: 'completed', setKind: 'work', weight: 100, reps: 5 });
    f.ctx.rows.push(saved); f.h.render(); await settle();
    let input = f.inputs()[0];
    assert.deepEqual(input.props.fields.map((field: any) => field.key), ['weight', 'reps']);
    assert.equal(input.props.exercise.data.weightMode, 'total');
    input.props.onChange(draftValue(input.props.draft, 'weight', '105'));
    assert.equal(f.entry().validate(), true); await f.entry().save();
    const edited = f.sets().find(set => set.id === saved.id)!;
    assert.equal(edited.data.weight, 105); assert.equal(edited.data.reps, 5);
    assert.equal(f.exercise.data.trackingMode, 'time_only');
    f.h.unmount();
});

test('property SIGNEDPREVIOUS-01: incomplete minus input can adopt any recorded assistance across repetition and timed modes', async () => {
    for (const mode of ['bodyweight_reps', 'bodyweight_time', 'time_only']) for (const weight of [-.25, -1, -12.5, -30, -42.75]) {
        const metric = mode === 'bodyweight_reps' ? 'reps' : 'seconds';
        const f = fixture({ trackingMode: mode, weightMode: 'added' });
        history(f, [{ weight, [metric]: 6 }]);
        f.h.render(); await settle(); f.add({ [metric]: '6' });
        let input = f.inputs()[0];
        const child = hook(input.type, input.props);
        let view = child.render();
        const weightControl = { value: '', validationMessage: '', setCustomValidity(message: string) { this.validationMessage = message; }, reportValidity() { return !this.validationMessage; } };
        const renderedRow = nodes(view).find(element => element.type === 'tr' && element.props['data-draft-id'] === input.props.draft.id);
        renderedRow.ref.current = { querySelector: () => weightControl, querySelectorAll: () => [weightControl] };
        weightControl.value = '-';
        nodes(view).find(element => element.type === 'input' && element.props.name === 'weight').props.onChange({ target: weightControl, currentTarget: weightControl });
        input = f.inputs()[0]; view = child.render(input.props);
        assert.equal(input.props.draft.values.weight, '-'); assert(weightControl.validationMessage);
        nodes(view).find(element => element.props.kind === 'text small previous-value').props.onClick();
        input = f.inputs()[0]; weightControl.value = input.props.draft.values.weight; child.render(input.props);
        assert.equal(weightControl.validationMessage, ''); assert.equal(draftMetric(input.props.draft, 'weight'), weight);
        assert.equal(f.entry().validate(), true); await f.entry().save();
        const saved = f.sets().find(set => set.data.sessionId === f.session.id)!;
        assert.equal(saved.data.weight, weight); assert.equal(saved.data[metric], 6);
        child.unmount(); f.h.unmount();
    }
});

test('opening a block preserves retained input and existing planned or recorded sets', async () => {
    for (const kind of ['typed', 'side', 'kind', 'batch', 'planned', 'completed']) {
        const f = fixture(), key = 'training-input:' + f.block.id;
        history(f, [{ weight: 90, reps: 5 }, { weight: 80, reps: 8 }]);
        const draft = kind === 'typed' || kind === 'batch' ? draftFrom({ weight: 0, effort: 0, effortScale: 'RIR', note: 'keep mine', tags: ['drop_set'] }, 0)
            : draftValue(draftFrom({}, 0), kind === 'side' ? 'side' : 'setKind', kind === 'side' ? 'right' : 'warmup');
        if (kind === 'planned' || kind === 'completed') f.ctx.rows.push(row('sets', { sessionId: f.session.id, blockId: f.block.id, exerciseId: f.exercise.id, position: 0, weight: 42, reps: 3, status: kind, setKind: 'work' }));
        else f.metadata.set(key, { drafts: kind === 'batch' ? [] : [draft], edits: {}, ...(kind === 'batch' ? { batch: draft, batchCount: 2 } : {}) });
        const before = structuredClone(f.ctx.rows);
        f.h.render(); await settle(); f.h.render();
        const retained = f.metadata.get(key);
        if (kind === 'planned' || kind === 'completed') {
            assert.equal(f.inputs().length, 1); assert.equal(f.inputs()[0].props.draft.values.weight, '42'); assert.deepEqual(retained?.edits || {}, {});
        } else if (kind === 'batch') { assert.equal(f.inputs().length, 0); assert.deepEqual(retained.batch, draft); }
        else { assert.equal(retained.drafts.length, 1); assert.deepEqual(retained.drafts[0], draft); }
        assert.deepEqual(f.ctx.rows, before); assert.equal(f.writes.length, 0); f.h.unmount();
    }
});

test('chosen previous sets keep stable IDs on remount, repeated clicks, save retry and removal', async () => {
    const f = fixture(), key = 'training-input:' + f.block.id, blank = draftFrom({}, 0);
    history(f, [{ weight: 70, reps: 5 }, { weight: 75, reps: 3 }]);
    f.metadata.set(key, { drafts: [blank], edits: {} });
    f.h.render(); await settle();
    const bring = () => nodes(f.h.render()).find(element => element.props.children === '帶入上次紀錄');
    bring().props.onClick();
    const ids = f.inputs().map(input => input.props.draft.id); assert.equal(ids[0], blank.id);
    bring().props.onClick(); assert.deepEqual(f.inputs().map(input => input.props.draft.id), ids);
    const write = f.ctx.write; let loseAck = true;
    f.ctx.write = async (...args: any[]) => { const saved = await write(...args); if (loseAck) throw Error('lost acknowledgement'); return saved; };
    assert.equal(f.entry().validate(), true); await assert.rejects(f.entry().save()); await settle(); f.h.unmount();
    const reopened = hook(SetLogger, f.props); reopened.render(); await settle(); reopened.render();
    assert.equal(f.entry().count(), 2); loseAck = false; assert.equal(f.entry().validate(), true); await f.entry().save(); reopened.render();
    assert.deepEqual(f.sets().filter(set => set.data.sessionId === f.session.id).map(set => set.id), ids);
    const oldConfirm = globalThis.confirm; globalThis.confirm = () => true;
    try { for (const input of nodes(reopened.render()).filter(element => element.props.draft)) { await input.props.onRemove(); const dialog = f.modals.pop(); assert.equal(dialog.type.name, 'TrainingDeleteConfirm'); await dialog.props.onDelete(); reopened.render(); } }
    finally { globalThis.confirm = oldConfirm; }
    await settle(); reopened.unmount();
    const empty = hook(SetLogger, f.props); empty.render(); await settle();
    assert.equal(nodes(empty.render()).filter(element => element.props.draft).length, 0);
    assert.equal(f.entry().hasPending(), false); empty.unmount();
});

test('chosen history follows the matching block occurrence and excludes current or future sessions', async () => {
    const f = fixture(), previous = history(f, [{ weight: 50, reps: 5 }]);
    history(f, [{ weight: 999, reps: 1 }], '2026-10-17');
    const previousSecond = row('blocks', { exerciseId: f.exercise.id, sessionId: previous.session.id, position: 2 });
    const currentSecond = row('blocks', { exerciseId: f.exercise.id, sessionId: f.session.id, nameSnapshot: 'Second occurrence', position: 2 });
    f.ctx.rows.push(previousSecond, currentSecond,
        row('sets', { exerciseId: f.exercise.id, sessionId: previous.session.id, blockId: previousSecond.id, position: 0, status: 'completed', setKind: 'work', weight: 60, reps: 6 }),
        row('sets', { exerciseId: f.exercise.id, sessionId: f.session.id, blockId: f.block.id, position: 0, status: 'completed', setKind: 'work', weight: 888, reps: 1 }));
    const second = hook(SetLogger, { ...f.props, block: currentSecond }); second.render(); await settle();
    assert.equal(nodes(second.render()).filter(element => element.props.draft).length, 0);
    nodes(second.render()).find(element => element.props.children === '帶入上次紀錄').props.onClick();
    const inputs = nodes(second.render()).filter(element => element.props.draft);
    assert.equal(inputs.length, 1); assert.equal(inputs[0].props.draft.values.weight, '60'); assert.equal(inputs[0].props.draft.values.reps, '6');
    second.unmount();
});

test('prior sets cannot be staged before retained input loads and no sets appear automatically', async () => {
    const f = fixture(); history(f, [{ weight: 90, reps: 5 }]);
    let release!: () => void;
    const wait = new Promise<void>(done => { release = done; }), meta = f.ctx.repo.meta;
    f.ctx.repo.meta = async (key: string, value?: any) => { if (value === undefined) await wait; return meta(key, value); };
    f.h.render(); await settle();
    const bring = nodes(f.h.render()).find(element => element.props.children === '帶入上次紀錄');
    assert.equal(bring.props.disabled, true); bring.props.onClick();
    const saved = row('sets', { sessionId: f.session.id, blockId: f.block.id, exerciseId: f.exercise.id, position: 0, weight: 42, reps: 3, status: 'completed', setKind: 'work' });
    f.ctx.rows = [...f.ctx.rows, saved]; f.h.render(); release(); await settle();
    const inputs = f.inputs(); assert.equal(inputs.length, 1); assert.equal(inputs[0].props.draft.id, saved.id);
    assert.equal(f.entry().hasPending(), false); assert.equal(f.writes.length, 0); f.h.unmount();
});

test('legacy inline multiple selection completes every selected exercise before its completion callback', async () => {
    const session = row('sessions', { name: 'New routine', date: '2026-10-16', status: 'active' }); let completed = 0, started = false;
    const ctx: any = { user: { id: 'owner' }, rows: [session], repo: { async list(kind?: Kind) { return ctx.rows.filter((r: RecordRow) => !kind || r.kind === kind); }, async get(kind: Kind, entityId: string) { return ctx.rows.find((r: RecordRow) => r.kind === kind && r.id === entityId); }, meta: async () => undefined }, close() { throw Error('inline must not close another modal'); } };
    const props = { ctx, session, inline: true, initialMultiple: true, onStart: () => { started = true; }, onAdded: () => { completed++; } };
    ctx.write = async (kind: Kind, data: any, entityId: string) => { const saved = row(kind, validateData(kind, data), entityId); ctx.rows = [...ctx.rows, saved]; if (kind === 'blocks') { assert(started); assert.equal(completed, 0); } return saved; };
    const h = hook(ExercisePicker, props); h.render(); await settle();
    for (const name of ['槓鈴臥推', '槓鈴深蹲', '傳統硬舉']) { const choice = nodes(h.render()).find(element => element.type === 'input' && element.props['aria-label'] === name); assert(choice); choice.props.onChange(); }
    await nodes(h.render()).find(element => element.type === 'form').props.onSubmit({ preventDefault() {} });
    assert.equal(ctx.rows.filter((r: RecordRow) => r.kind === 'blocks').length, 3); assert.equal(completed, 1);
});

test('single exercise replacement resolves a database choice without adding a block or renaming the workout', async () => {
    const session = row('sessions', { name: 'Keep this title', nameMode: 'manual', date: '2026-10-16', status: 'active' });
    const exercise = row('exercises', { name: 'Single replacement move', trackingMode: 'weight_reps', weightMode: 'total' });
    let selected: RecordRow | undefined, closes = 0, writes = 0, accepted = false;
    const ctx: any = { user: { id: 'owner' }, rows: [session, exercise], repo: { async list(kind?: Kind) { return ctx.rows.filter((r: RecordRow) => !kind || r.kind === kind); }, async get(kind: Kind, entityId: string) { return ctx.rows.find((r: RecordRow) => r.kind === kind && r.id === entityId); }, meta: async () => undefined }, close() { closes++; }, async write() { writes++; throw Error('selection must not create records'); } };
    const h = hook(ExercisePicker, { ctx, session, initialMultiple: true, async onChoose(value: RecordRow, current: () => boolean) { assert(current()); selected = value; return accepted; } });
    h.render(); await settle();
    assert(!nodes(h.render()).some(element => element.props.children === '多選'));
    const select = () => nodes(h.render()).find(element => element.props['aria-label'] === '選取Single replacement move');
    assert(select()); await select().props.onClick(); assert.equal(selected!.id, exercise.id); assert.equal(closes, 0);
    accepted = true; await select().props.onClick(); assert.equal(closes, 1); assert.equal(writes, 0);
    assert.deepEqual(ctx.rows, [session, exercise]); h.unmount();
});

test('whole-workout save rejects an in-flight saved or planned deletion and never resurrects the removed row', async () => {
    const originalConfirm = globalThis.confirm; globalThis.confirm = () => true;
    try {
        for (const status of ['completed', 'planned']) {
            const f = fixture(), target = row('sets', { weight: 80, reps: 5, sessionId: f.session.id, blockId: f.block.id, exerciseId: f.exercise.id, status, setKind: 'work', position: 0, ...(status === 'planned' ? { plannedSnapshot: { weight: 80, reps: 5 } } : {}) });
            f.ctx.rows.push(target); f.h.render(); await settle();
            const training = new Training({ ctx: f.ctx }); training.mounted = true; training.state.sessionId = f.session.id;
            training.setState = (next: any) => { Object.assign(training.state, typeof next === 'function' ? next(training.state) : next); };
            const oldEntry = f.entry(); training.entries.set(f.block.id, oldEntry);
            let release!: () => void, started = false; const write = f.ctx.write;
            f.ctx.write = async (...args: any[]) => { if (args[3]) { started = true; await new Promise<void>(done => { release = done; }); } return write(...args); };
            const view = nodes(f.h.render());
            await view.find(element => element.props.draft?.id === target.id).props.onRemove();
            assert.equal(started, false, 'opening the confirmation must not delete');
            const dialog = f.modals.pop(); assert.equal(dialog.type.name, 'TrainingDeleteConfirm');
            const removal = dialog.props.onDelete();
            assert(started); assert.equal(oldEntry.validate(), false);
            await training.saveSession(f.session);
            assert.equal(f.writes.length, 0); assert.equal(training.saving, false);
            release(); await removal; await settle();
            assert.equal(f.sets().length, 0); assert.equal(f.writes.length, 1); assert(f.writes[0].deletedAt);
            training.entries.set(f.block.id, f.entry()); await training.saveSession(f.session);
            assert.equal(f.sets().length, 0); assert.equal(f.writes.length, 1, 'later save does not restore a stale planned row');
        }
    } finally { globalThis.confirm = originalConfirm; }
});

test('whole-workout commit is one batch, preserves all input on failure and retains edits made before its ACK', async () => {
    const f = fixture(); f.h.render(); await settle();
    const first = f.add({ weight: '80', reps: '5' }), second = f.add({ weight: '70', reps: '8' });
    const key = 'training-input:' + f.block.id;
    f.ctx.repo.get = async (kind: Kind, entityId: string) => f.ctx.rows.find((r: RecordRow) => r.kind === kind && r.id === entityId);
    let toasts = 0; f.ctx.toast = () => { toasts++; };
    const training = new Training({ ctx: f.ctx }); training.mounted = true; training.state.sessionId = f.session.id;
    training.setState = (next: any) => { Object.assign(training.state, typeof next === 'function' ? next(training.state) : next); };
    const batches: any[][] = [];
    const gate = () => {
        let entered!: () => void, release!: () => void, reject!: (error: Error) => void;
        const submitted = new Promise<void>(done => { entered = done; }), pending = new Promise<void>((done, fail) => { release = done; reject = fail; });
        f.ctx.writeBatch = async (entries: any[]) => {
            batches.push(structuredClone(entries)); entered(); await pending;
            const next = [...f.ctx.rows], saved = entries.map(entry => {
                const index = next.findIndex((r: RecordRow) => r.kind === entry.kind && r.id === entry.entityId), previous = next[index];
                assert.equal(entry.expectedRevision, previous?.revision || 0);
                const result = { ...row(entry.kind, validateData(entry.kind, entry.data), entry.entityId), revision: (previous?.revision || 0) + 1 };
                if (index < 0) next.push(result); else next[index] = result;
                return result;
            });
            f.ctx.rows = next; f.writes.push(...saved); f.h.render(); return saved;
        };
        return { submitted, release, reject };
    };
    try {
        let pending = gate(); training.entries.set(f.block.id, f.entry());
        let saving = training.saveSession(f.session); await pending.submitted;
        assert.deepEqual(batches[0].map(entry => entry.kind), ['sets', 'sets']);
        assert(batches[0].every(entry => entry.data.status === 'planned'));
        assert.equal(f.writes.length, 0); assert.equal(f.metadata.get(key).drafts.length, 2);
        pending.reject(Error('atomic write failed')); await saving;
        assert.equal(f.sets().length, 0); assert.equal(f.ctx.rows.find((r: RecordRow) => r.id === f.session.id).data.status, 'active');
        assert.equal(f.metadata.get(key).drafts.length, 2); assert.equal(toasts, 0);

        pending = gate(); training.entries.set(f.block.id, f.entry()); saving = training.saveSession(f.session); await pending.submitted;
        const input = f.inputs().find(element => element.props.draft.id === first);
        input.props.onChange(draftValue(input.props.draft, 'weight', '85'));
        pending.release(); await saving; f.h.render();
        assert.equal(f.sets().find(set => set.id === first)?.data.weight, 80); assert.equal(f.sets().find(set => set.id === second)?.data.weight, 70);
        assert.equal(f.metadata.get(key).drafts.length, 0); assert.equal(f.metadata.get(key).edits[first].values.weight, '85');
        assert.equal(f.inputs().find(element => element.props.draft.id === first).props.draft.values.weight, '85');
        assert.equal(f.entry().hasPending(), true);

        pending = gate(); training.entries.set(f.block.id, f.entry()); saving = training.saveSession(f.session); await pending.submitted;
        assert.deepEqual(batches[2].filter(entry => entry.kind === 'sets').map(entry => [entry.entityId, entry.expectedRevision, entry.data.weight]), [[first, 1, 85]]);
        pending.release(); await saving; f.h.render();
        assert.equal(f.sets().find(set => set.id === first)?.data.weight, 85);
        assert(f.sets().every(set => set.data.status === 'planned'));
        assert.equal(f.ctx.rows.find((r: RecordRow) => r.id === f.session.id).data.status, 'active');
        assert.deepEqual((await f.entry().prepare({ preservePlanned: true })).writes, []);
    } finally { training.mounted = false; f.h.unmount(); }
});


test('normal recording keeps effort and the row edit control inline, with recording at the set index', async () => {
    const f = fixture(); f.h.render(); await settle();
    assert(!nodes(f.h.render()).some(element => element.props.className === 'set-batch-disclosure' || element.type === 'footer'));
    assert.equal(f.recover(), undefined); f.add();
    const input = f.inputs()[0], h = hook(input.type, input.props);
    let main = nodes(h.render()).find(element => element.type === 'tr' && element.props['data-draft-id']);
    assert.equal(nodes(main).find(element => element.props.name === 'effort').props.value, '');
    assert(nodes(main).some(element => element.type === 'select' && element.props['aria-label'] === '第 1 組 RPE' && element.props.name === 'effort'));
    assert(!nodes(main).some(element => element.props['aria-label'] === '第 1 組 RPE／RIR'));
    assert(!nodes(main).some(element => element.type === 'textarea'));
    const controls = nodes(main).find(element => element.props.className === 'set-row-controls');
    assert.equal(React.Children.toArray(controls.props.children).length, 1);
    assert(nodes(main).some(element => (element.props.label || element.props['aria-label']) === '記錄第 1 組'));
    assert(!nodes(main).some(element => element.props['aria-label'] === '刪除第 1 組'));
    const cells = nodes(main).filter(element => element.type === 'td').map(element => element.props.className);
    assert(cells.indexOf('set-effort-cell') > cells.indexOf('metric-cell metric-reps'));
    assert(cells.indexOf('row-options') > cells.indexOf('set-effort-cell'));
    assert(!cells.includes('set-note-cell') && !cells.includes('set-intensity-cell'));
    nodes(h.render()).find(element => element.props['aria-label'] === '編輯第 1 組').props.onClick();
    const detail = nodes(h.render()).find(element => element.props.className === 'set-extra-fields');
    assert(!nodes(detail).some(element => element.props.name === 'effort' || element.props['aria-label'] === '第 1 組 RPE／RIR'));
    assert(nodes(detail).some(element => element.props['aria-label'] === '第 1 組組別'));
    const note = nodes(detail).find(element => element.type === 'textarea' && element.props['aria-label'] === '第 1 組筆記');
    assert(note); note.props.onChange({ target: { value: 'more note' } });
    assert.equal(f.inputs()[0].props.draft.values.note, 'more note');
    assert.equal(f.writes.length, 0);
    assert(nodes(detail).some(element => element.props['aria-label'] === '刪除第 1 組'));
    h.render(f.inputs()[0].props);
    nodes(h.render()).find(element => element.props['aria-label'] === '編輯第 1 組').props.onClick();
    const preview = nodes(h.render()).find(element => element.props.className === 'set-annotation set-note-preview');
    assert.equal(preview.type, 'button');
    assert(preview.props.children.includes('more note'));
    preview.props.onClick();
    const editor = nodes(h.render()).find(element => element.props.className === 'set-note-inline');
    assert.equal(editor.props.value, 'more note');
    editor.props.onChange({ target: { value: 'edited in place' } });
    assert.equal(f.inputs()[0].props.draft.values.note, 'edited in place');
    h.unmount(); f.h.unmount();
});

test('inline RIR zero, blank effort and multiline notes survive save, saved edits and reload with the same IDs', async () => {
    const f = fixture(); f.h.render(); await settle();
    const first = f.add({ weight: '80', reps: '5', effortScale: 'RIR', effort: '0', note: 'first line\nsecond line' });
    const second = f.add();
    assert.equal(f.inputs()[1].props.draft.values.effort, ''); assert.equal(f.inputs()[1].props.draft.values.note, '');
    assert.equal(f.inputs()[1].props.draft.values.weight, '80'); assert.equal(f.inputs()[1].props.draft.values.reps, '5');
    assert.equal(f.entry().validate(), true); await f.entry().save();
    assert.equal(f.sets().find(r => r.id === first)?.data.effort, 0); assert.equal(f.sets().find(r => r.id === second)?.data.effort, null);
    const input = f.inputs().find(element => element.props.draft.id === first);
    input.props.onChange(draftValue(draftValue(input.props.draft, 'effort', ''), 'note', 'edited note'));
    await settle(); f.h.unmount();
    const reopened = hook(SetLogger, f.props); reopened.render(); await settle(); reopened.render();
    assert.equal(f.entry().validate(), true); await f.entry().save(); reopened.render();
    assert.deepEqual(f.sets().map(r => r.id).sort(), [first, second].sort());
    assert.equal(f.sets().find(r => r.id === first)?.data.effort, null); assert.equal(f.sets().find(r => r.id === first)?.data.note, 'edited note');
    const writes = f.writes.length; assert.equal(f.entry().validate(), true); await f.entry().save(); assert.equal(f.writes.length, writes);
    reopened.unmount();
});

test('held Enter and rapid Add Set keep distinct row IDs and copy only the latest metrics', async () => {
    const f = fixture(); f.h.render(); await settle();
    f.add({ weight: '72.500000001', reps: '6', effort: '8.5', note: 'do not copy' });
    const add = nodes(f.h.render()).find(element => element.props.kind === 'small add-set-row');
    const key = (repeat = false) => { const event = { key: 'Enter', repeat, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} }; add.props.onKeyDown(event); if (!event.prevented) add.props.onClick(); };
    key(); key(); key(true); assert.equal(f.inputs().length, 2);
    add.props.onKeyUp({ key: 'Enter' }); key(); add.props.onClick(); assert.equal(f.inputs().length, 4);
    assert.equal(new Set(f.inputs().map(element => element.props.draft.id)).size, 4);
    for (const input of f.inputs().slice(1)) { assert.equal(input.props.draft.values.weight, '72.500000001'); assert.equal(input.props.draft.weightKg, 72.500000001); assert.equal(input.props.draft.values.note, ''); assert.equal(input.props.draft.values.effort, ''); }
    assert.equal(f.entry().validate(), true); await f.entry().save(); assert.equal(f.sets().length, 4); f.h.unmount();
});

test('an unconsumed legacy input requires explicit recovery and cancelling more than five preserves everything', async () => {
    const f = fixture(), batch = draftFrom({ weight: 82.5, reps: 4, effort: 0, effortScale: 'RIR', note: 'legacy note', tags: ['drop_set'], side: 'left', setKind: 'warmup' }, 0), key = 'training-input:' + f.block.id;
    f.metadata.set(key, { drafts: [], edits: {}, batch, batchCount: 6, batchQueued: false });
    f.h.render(); await settle(); f.h.render();
    assert.equal(f.inputs().length, 0); assert.equal(f.recover().props.children, '恢復 6 組');
    assert.equal(f.entry().validate(), false); await assert.rejects(f.entry().save()); assert.equal(f.sets().length, 0);
    const oldConfirm = globalThis.confirm, prompts: string[] = []; let accepted = false;
    globalThis.confirm = message => { prompts.push(String(message)); return accepted; };
    try {
        const before = structuredClone(f.metadata.get(key)); f.recover().props.onClick(); assert.equal(f.inputs().length, 0); assert.deepEqual(f.metadata.get(key), before);
        accepted = true; const restore = f.recover().props.onClick; restore(); restore(); await settle();
        assert.equal(prompts.length, 2); assert(prompts.every(message => message.includes('6')));
        const ids = f.inputs().map(element => element.props.draft.id); assert.equal(ids.length, 6); assert.equal(ids[0], batch.id); assert.equal(new Set(ids).size, 6); assert.equal(f.recover(), undefined);
        assert.equal(f.entry().validate(), true); await f.entry().save(); assert.equal(f.sets().length, 6);
        for (const { data } of f.sets()) { assert.equal(data.effort, 0); assert.equal(data.effortScale, 'RIR'); assert.equal(data.note, 'legacy note'); assert.equal(data.setKind, 'warmup'); assert.equal(data.side, 'left'); assert.deepEqual(data.tags, ['drop_set']); }
        await settle(); f.h.unmount(); const reopened = hook(SetLogger, f.props); reopened.render(); await settle(); reopened.render();
        assert.equal(f.entry().count(), 6); assert.equal(f.entry().hasPending(), false); assert.equal(f.entry().validate(), true); await f.entry().save(); assert.deepEqual(f.sets().map(r => r.id).sort(), ids.sort()); reopened.unmount();
    } finally { globalThis.confirm = oldConfirm; }
});

test('consumed legacy inputs and equivalent queued signatures never replay on save or reload', async () => {
    for (const explicitlyQueued of [true, false]) {
        const f = fixture(), batch = draftFrom({ weight: 80, reps: 5, effort: 8.5, note: 'already consumed' }, 0);
        f.metadata.set('training-input:' + f.block.id, { drafts: [], edits: {}, batch, batchCount: 3, batchQueued: explicitlyQueued, batchQueuedInput: { draft: structuredClone(batch), count: 3 } });
        f.h.render(); await settle(); f.h.render();
        assert.equal(f.recover(), undefined); assert.equal(f.entry().count(), 0); assert.equal(f.entry().hasPending(), false); assert.equal(f.entry().validate(), true); await f.entry().save(); assert.equal(f.writes.length, 0); f.h.unmount();
    }
});

test('changed legacy input remains recoverable and metadata failure retries the staged UUIDs before writing sets', async () => {
    const f = fixture(), queued = draftFrom({ weight: 80, reps: 5 }, 0), batch = draftValue(queued, 'weight', '85'), key = 'training-input:' + f.block.id;
    batch.id = id(); f.metadata.set(key, { drafts: [], edits: {}, batch, batchCount: 2, batchQueued: false, batchQueuedInput: { draft: queued, count: 2 } });
    f.h.render(); await settle(); f.h.render();
    const meta = f.ctx.repo.meta; let fail = true;
    f.ctx.repo.meta = async (name: string, value?: any) => { if (fail && value?.drafts?.length) throw Error('disk full'); return meta(name, value); };
    f.recover().props.onClick(); const ids = f.inputs().map(element => element.props.draft.id); assert.equal(ids.length, 2);
    assert.equal(f.entry().validate(), true); await assert.rejects(f.entry().save()); assert.equal(f.writes.length, 0);
    fail = false; assert.equal(f.entry().validate(), true); await f.entry().save(); assert.deepEqual(f.sets().map(r => r.id).sort(), ids.sort()); assert(f.sets().every(r => r.data.weight === 85)); f.h.unmount();
});

test('legacy recovery retains canonical precision and optional metrics across the six tracking modes', async () => {
    const cases = [
        [{ trackingMode: 'weight_reps', weightUnit: 'lb' }, { weight: 9.0718474, reps: 5 }],
        [{ trackingMode: 'reps_only' }, { reps: 0 }],
        [{ trackingMode: 'time_only', timeUnit: 'min' }, { seconds: 73.1234567 }],
        [{ trackingMode: 'distance_time', distanceUnit: 'km', timeUnit: 'min' }, { meters: 1234.56789, seconds: 73.1234567 }],
        [{ trackingMode: 'weighted_time', weightUnit: 'lb', timeUnit: 'min' }, { weight: -9.0718474, seconds: 73.1234567 }],
        [{ trackingMode: 'weight_distance', weightUnit: 'lb', distanceUnit: 'km' }, { weight: 9.0718474, meters: 1234.56789 }],
    ];
    for (const [settings, expected] of cases) {
        const f = fixture(settings), units = { weightUnit: (settings as any).weightUnit || 'kg', timeUnit: (settings as any).timeUnit || 's', distanceUnit: (settings as any).distanceUnit || 'm', defaultSide: 'both', weightUnitSource: (settings as any).weightUnit ? 'exercise' : 'display' };
        const batch = draftFrom({ ...expected, effort: 1, note: 'precise legacy' }, 0, undefined, units as any);
        f.metadata.set('training-input:' + f.block.id, { drafts: [], edits: {}, batch, batchCount: 1, batchQueued: false });
        f.h.render(); await settle(); f.h.render(); f.recover().props.onClick(); assert.equal(f.entry().validate(), true); await f.entry().save();
        assert.equal(f.sets().length, 1); for (const [key, value] of Object.entries(expected)) assert.equal(f.sets()[0].data[key], value); assert.equal(f.sets()[0].data.effort, 1); f.h.unmount();
    }
});

test('legacy invalid count can be repaired without losing its values', async () => {
    const f = fixture(), batch = draftFrom({ weight: 80, reps: 5 }, 0);
    f.metadata.set('training-input:' + f.block.id, { drafts: [], edits: {}, batch, batchCount: 0, batchQueued: false }); f.h.render(); await settle();
    const count = nodes(f.h.render()).find(element => element.props['aria-label'] === '恢復組數'); assert(count); count.props.onChange({ target: { value: '2' } });
    f.recover().props.onClick(); assert.equal(f.inputs().length, 2); assert.equal(f.entry().validate(), true); await f.entry().save(); assert(f.sets().every(r => r.data.weight === 80 && r.data.reps === 5)); f.h.unmount();
});

test('new blank rows persist across reload and can be deleted without affecting saved or planned rows', async () => {
    const f = fixture(); const planned = row('sets', { weight: 20, reps: 10, plannedSnapshot: { weight: 20, reps: 10 }, sessionId: f.session.id, blockId: f.block.id, exerciseId: f.exercise.id, status: 'planned', setKind: 'work', position: 0 });
    f.ctx.rows.push(planned); f.h.render(); await settle(); const added = f.add({ weight: '', reps: '' }); await settle();
    assert.equal(f.entry().validate(), false); f.h.unmount(); const reopened = hook(SetLogger, f.props); reopened.render(); await settle();
    const blank = nodes(reopened.render()).find(element => element.props.draft?.id === added); assert(blank); await blank.props.onRemove(); reopened.render(); assert.equal(f.entry().count(), 1);
    const plannedInput = nodes(reopened.render()).find(element => element.props.draft?.id === planned.id); plannedInput.props.onChange(draftValue(draftValue(plannedInput.props.draft, 'effortScale', 'RIR'), 'effort', '0')); reopened.render();
    assert.equal(f.entry().validate(), true); await f.entry().save(); assert.deepEqual(f.sets()[0].data.plannedSnapshot, planned.data.plannedSnapshot); assert.equal(f.sets()[0].data.effort, 0); reopened.unmount();
});

test('whole previous-block import confirms new count once and leaves inline RPE and note edits intact', async () => {
    const f = fixture(), previous = row('sessions', { name: 'Previous', date: '2026-10-15', status: 'completed' }), block = row('blocks', { exerciseId: f.exercise.id, sessionId: previous.id, position: 0 });
    f.ctx.rows.push(previous, block, ...Array.from({ length: 7 }, (_, position) => row('sets', { weight: 50 + position, reps: 5, exerciseId: f.exercise.id, sessionId: previous.id, blockId: block.id, position, status: 'completed', setKind: 'work' })));
    const retained = draftFrom({ weight: 80, reps: 3, effort: 8.5, note: 'keep mine' }, 0), first = retained.id;
    f.metadata.set('training-input:' + f.block.id, { drafts: [retained], edits: {} });
    f.h.render(); await settle();
    const old = globalThis.confirm; let accept = false; const prompts: string[] = []; globalThis.confirm = message => { prompts.push(String(message)); return accept; };
    try {
        const bring = () => nodes(f.h.render()).find(element => element.props.children === '帶入上次紀錄');
        bring().props.onClick(); assert.equal(f.inputs().length, 1); accept = true; bring().props.onClick(); assert.equal(f.inputs().length, 7); bring().props.onClick(); assert.equal(prompts.length, 2); assert(prompts.every(message => message.includes('6')));
        const input = f.inputs().find(element => element.props.draft.id === first); assert.equal(input.props.draft.values.weight, '80'); assert.equal(input.props.draft.values.effort, '8.5'); assert.equal(input.props.draft.values.note, 'keep mine');
        assert.equal(f.entry().validate(), true); await f.entry().save(); assert.equal(f.sets().filter(row => row.data.sessionId === f.session.id).length, 7);
    } finally {globalThis.confirm = old;f.h.unmount();}
});

test('older consumed inputs sharing a staged or saved UUID cannot be restored again without queue flags', async () => {
    for (const saved of [false, true]) {
        const f = fixture(), batch = draftFrom({ weight: 80, reps: 5, note: 'already staged' }, 0);
        if (saved) f.ctx.rows.push(row('sets', { weight: 80, reps: 5, status: 'completed', setKind: 'work', sessionId: f.session.id, exerciseId: f.exercise.id, blockId: f.block.id, position: 0 }, batch.id));
        f.metadata.set('training-input:' + f.block.id, { drafts: saved ? [] : [structuredClone(batch)], edits: {}, batch, batchCount: 3 });
        f.h.render(); await settle(); f.h.render(); assert.equal(f.recover(), undefined); assert.equal(f.entry().count(), 1);
        assert.equal(f.entry().validate(), true); await f.entry().save(); assert.equal(f.sets().length, 1); assert.equal(f.sets()[0].id, batch.id); f.h.unmount();
    }
});

test('incomplete raw input is preserved before exercise replacement and reopens with its original units and tags', async () => {
    const f = fixture({ trackingMode: 'weight_reps', weightMode: 'per_hand', weightUnit: 'lb' });
    f.h.render(); await settle();
    f.add({ weight: '20.', reps: '', effort: '0', effortScale: 'RIR', note: 'unfinished\nraw input' });
    const input = f.inputs()[0]; input.props.onChange({ ...input.props.draft, tags: ['top_set'], values: { ...input.props.draft.values, side: 'left' } });
    assert.equal(f.entry().validate(), false);
    await f.entry().preserve();
    const before = structuredClone(f.metadata.get('training-input:' + f.block.id));
    assert.equal(f.writes.length, 0); f.h.unmount();
    const exercise = row('exercises', { name: 'Timed move', trackingMode: 'time_only', weightMode: 'total', timeUnit: 'min', defaultSide: 'right' });
    const block = { ...f.block, data: { ...f.block.data, exerciseId: exercise.id, nameSnapshot: exercise.data.name } };
    f.ctx.rows = [...f.ctx.rows.filter((item: RecordRow) => item.id !== block.id), exercise, block];
    const reopened = hook(SetLogger, { ...f.props, block, exercise }); reopened.render(); await settle();
    const retained = nodes(reopened.render()).find(element => element.props.draft).props.draft;
    assert.equal(retained.values.weight, '20.'); assert.equal(retained.values.reps, ''); assert.equal(retained.values.note, 'unfinished\nraw input');
    assert.equal(retained.values.effort, '0'); assert.equal(retained.values.side, 'left'); assert.equal(retained.weightUnit, 'lb');
    assert.equal(retained.weightKg, before.drafts[0].weightKg); assert.deepEqual(retained.tags, ['top_set']);
    assert.equal(f.writes.length, 0); reopened.unmount();
});

test('IME confirmation preserves focus and completion until a separate Enter action', async () => {
    const f = fixture(); f.h.render(); await settle(); f.add({ weight: '80', reps: '5' });
    const input = f.inputs()[0];
    for (const nativeEvent of [{ isComposing: true, keyCode: 13 }, { isComposing: false, keyCode: 229 }]) {
        let completed = 0, focused = -1;
        const child = hook(input.type, { ...input.props, onComplete: () => { completed++; } });
        const view = child.render(), row = nodes(view).find(element => element.type === 'tr' && element.props['data-draft-id']);
        const controls = [0, 1].map(index => ({ focus() { focused = index; }, reportValidity() { return true; } }));
        row.ref.current = { querySelectorAll: () => controls };
        const fields = nodes(row).filter(element => element.type === 'input' && ['weight', 'reps'].includes(element.props.name));
        const press = (fieldIndex: number, native = { isComposing: false, keyCode: 13 }, repeat = false) => {
            const event = { key: 'Enter', repeat, nativeEvent: native, prevented: false, stopped: false,
                preventDefault() { this.prevented = true; }, stopPropagation() { this.stopped = true; } };
            row.props.onKeyDownCapture(event);
            if (!event.stopped) fields[fieldIndex].props.onKeyDown(event);
            return event;
        };
        let event = press(0, nativeEvent);
        assert.equal(event.prevented, false); assert.equal(event.stopped, false);
        assert.equal(focused, -1); assert.equal(completed, 0);
        event = press(0);
        assert.equal(event.prevented, true); assert.equal(event.stopped, false);
        assert.equal(focused, 1); assert.equal(completed, 0);
        row.props.onKeyUpCapture({ key: 'Enter' });
        event = press(1, nativeEvent);
        assert.equal(event.prevented, false); assert.equal(event.stopped, false); assert.equal(completed, 0);
        event = press(1);
        assert.equal(event.prevented, true); assert.equal(event.stopped, false); assert.equal(completed, 1);
        event = press(1, undefined, true);
        assert.equal(event.stopped, true); assert.equal(completed, 1);
        row.props.onKeyUpCapture({ key: 'Enter' });
        press(1); assert.equal(completed, 2);
        child.unmount();
    }
    f.h.unmount();
});

test('touch adds a set without stealing keyboard focus; keyboard activation can continue entry', async () => {
    const f = fixture();
    let focuses = 0;
    const control = { disabled: false, focus() { focuses++; }, select() {} };
    const view = f.h.render();
    view.ref.current = { querySelector() { return { querySelector() { return control; } }; } };
    await settle();
    const addButton = () => nodes(f.h.render()).find(element => element.props.kind === 'small add-set-row');
    addButton().props.onClick({ detail: 1 }); f.h.render();
    assert.equal(f.inputs().length, 1);
    assert.equal(focuses, 0, 'touch should leave keyboard and scroll position alone');
    addButton().props.onClick({ detail: 0 }); f.h.render();
    assert.equal(f.inputs().length, 2);
    assert.equal(focuses, 1, 'keyboard activation may move to the newly created row');
    const inputRow = f.inputs().at(-1), inputHook = hook(inputRow.type, inputRow.props);
    const controls = nodes(inputHook.render()).filter(node => node.type === 'input');
    assert.equal(controls.find(node => node.props.name === 'weight').props.inputMode, 'decimal');
    assert.equal(controls.find(node => node.props.name === 'reps').props.inputMode, 'numeric');
    inputHook.unmount(); f.h.unmount();
});


test('picker multi-add retries a partial write with the same block IDs and performs no full record read', async () => {
    const session = row('sessions', { name: '', nameMode: 'auto', date: '2026-10-16', status: 'active' });
    let failSecond = true, blockAttempts = 0, closes = 0;
    const attempts: { kind: Kind; id: string }[] = [];
    const ctx: any = { user: { id: 'owner' }, rows: [session], repo: {
        async list() { throw Error('picker must use the loaded view'); },
        async get(kind: Kind, entityId: string) { return ctx.rows.find((r: RecordRow) => r.kind === kind && r.id === entityId); },
        meta: async () => undefined,
    }, close() { closes++; }, async write(kind: Kind, data: any, entityId: string) {
        attempts.push({ kind, id: entityId });
        if (kind === 'blocks' && ++blockAttempts === 2 && failSecond) throw Error('write failed');
        const saved = row(kind, validateData(kind, data), entityId);
        ctx.rows = [...ctx.rows.filter((r: RecordRow) => r.kind !== kind || r.id !== entityId), saved]; return saved;
    } };
    const h = hook(ExercisePicker, { ctx, session, initialMultiple: true }); h.render(); await settle();
    for (const name of ['槓鈴臥推', '傳統硬舉']) {
        nodes(h.render()).find(element => element.type === 'input' && element.props['aria-label'] === name).props.onChange();
    }
    const submit = () => nodes(h.render()).find(element => element.type === 'form').props.onSubmit({ preventDefault() {} });
    await submit();
    assert.equal(closes, 0); assert.equal(ctx.rows.filter((r: RecordRow) => r.kind === 'blocks').length, 1);
    assert(nodes(h.render()).some(element => element.props.role === 'alert'));
    const failedId = attempts.filter(attempt => attempt.kind === 'blocks')[1].id;
    failSecond = false; await submit();
    const blocks = ctx.rows.filter((r: RecordRow) => r.kind === 'blocks');
    assert.equal(blocks.length, 2); assert.equal(closes, 1);
    assert.deepEqual(blocks.map((r: RecordRow) => r.data.position), [0, 1]);
    assert.equal(blocks[1].id, failedId);
    assert.equal(attempts.filter(attempt => attempt.kind === 'exercises').length, 2);
    assert.equal(attempts.filter(attempt => attempt.kind === 'blocks' && attempt.id === blocks[0].id).length, 1);
    assert.equal(ctx.rows.find((r: RecordRow) => r.kind === 'sessions').data.name, 'Bench Press 訓練');
    h.unmount();
});


test('picker reuses an adopted exercise UUID when both refresh and its follow-up read fail after commit', async () => {
    const session = row('sessions', { name: '', nameMode: 'auto', date: '2026-10-16', status: 'active' });
    const stored = [session], attempts: { kind: Kind; id: string }[] = [];
    let failRefresh = true, closes = 0;
    const ctx: any = { user: { id: 'owner' }, rows: [session], repo: {
        async list() { throw Error('picker retry must not reload all records'); },
        async get(kind: Kind, entityId: string) {
            const saved = stored.find(r => r.kind === kind && r.id === entityId);
            if (kind === 'exercises' && saved && failRefresh) throw Error('read unavailable after commit');
            return saved;
        },
        meta: async () => undefined,
    }, close() { closes++; }, async write(kind: Kind, data: any, entityId: string) {
        attempts.push({ kind, id: entityId });
        const saved = row(kind, validateData(kind, data), entityId), at = stored.findIndex(r => r.kind === kind && r.id === entityId);
        if (at < 0) stored.push(saved); else stored[at] = saved;
        if (kind === 'exercises' && failRefresh) throw Error('refresh failed after commit');
        ctx.rows = [...stored]; return saved;
    } };
    const h = hook(ExercisePicker, { ctx, session }); h.render(); await settle();
    const choice = nodes(h.render()).find(element => element.props['aria-label'] === '新增傳統硬舉');
    await choice.props.onClick();
    assert.equal(stored.filter(r => r.kind === 'exercises').length, 1);
    assert.equal(stored.filter(r => r.kind === 'blocks').length, 0);
    assert.equal(closes, 0);
    assert(nodes(h.render()).some(element => element.props.role === 'alert'));
    failRefresh = false;
    await nodes(h.render()).find(element => element.type === 'form').props.onSubmit({ preventDefault() {} });
    const exercises = stored.filter(r => r.kind === 'exercises'), blocks = stored.filter(r => r.kind === 'blocks');
    assert.equal(exercises.length, 1); assert.equal(blocks.length, 1);
    assert.equal(blocks[0].data.exerciseId, exercises[0].id);
    assert.equal(attempts.filter(attempt => attempt.kind === 'exercises').length, 1);
    assert.equal(closes, 1); h.unmount();
});


test('picker recovers a committed exercise and retries a committed block without writing duplicates', async () => {
    const session = row('sessions', { name: '', nameMode: 'auto', date: '2026-10-16', status: 'active' });
    const stored = [session], attempts: { kind: Kind; id: string }[] = [];
    let failBlockRefresh = true, closes = 0;
    const ctx: any = { user: { id: 'owner' }, rows: [session], repo: {
        async list() { throw Error('committed recovery must only read the known IDs'); },
        async get(kind: Kind, entityId: string) { return stored.find(r => r.kind === kind && r.id === entityId); },
        meta: async () => undefined,
    }, close() { closes++; }, async write(kind: Kind, data: any, entityId: string) {
        attempts.push({ kind, id: entityId });
        const saved = row(kind, validateData(kind, data), entityId), at = stored.findIndex(r => r.kind === kind && r.id === entityId);
        if (at < 0) stored.push(saved); else stored[at] = saved;
        if (kind === 'exercises' || kind === 'blocks' && failBlockRefresh) throw Error('refresh failed after commit');
        ctx.rows = [...stored]; return saved;
    } };
    const h = hook(ExercisePicker, { ctx, session }); h.render(); await settle();
    await nodes(h.render()).find(element => element.props['aria-label'] === '新增傳統硬舉').props.onClick();
    assert.equal(stored.filter(r => r.kind === 'exercises').length, 1);
    assert.equal(stored.filter(r => r.kind === 'blocks').length, 1);
    assert.equal(closes, 0);
    assert(nodes(h.render()).some(element => element.props.role === 'alert'));
    failBlockRefresh = false;
    await nodes(h.render()).find(element => element.type === 'form').props.onSubmit({ preventDefault() {} });
    assert.equal(stored.filter(r => r.kind === 'exercises').length, 1);
    assert.equal(stored.filter(r => r.kind === 'blocks').length, 1);
    assert.equal(attempts.filter(attempt => attempt.kind === 'exercises').length, 1);
    assert.equal(attempts.filter(attempt => attempt.kind === 'blocks').length, 1);
    assert.equal(closes, 1); h.unmount();
});
