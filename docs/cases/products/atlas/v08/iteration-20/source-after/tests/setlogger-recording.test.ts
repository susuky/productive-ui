import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { loadSetLogger, SetLogger, fixture, hook, nodes, row, ready } from './fixtures/set-logger.ts';
import { loadUi } from './fixtures/load-ui.ts';
import { draftValue } from '../apps/web/src/lib/training.ts';
import { RestTimerScheduler } from '../apps/web/src/lib/rest-timers.ts';

let RestTimer: any;
const globals = new Map(['window', 'document', 'requestAnimationFrame'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
before(async () => {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: Object.assign(new EventTarget(), { setInterval, clearInterval }) });
    Object.defineProperty(globalThis, 'document', { configurable: true, value: Object.assign(new EventTarget(), { visibilityState: 'visible' }) });
    Object.defineProperty(globalThis, 'requestAnimationFrame', { configurable: true, value: (callback: FrameRequestCallback) => setTimeout(() => callback(performance.now()), 0) });
    await loadSetLogger();
    ({ RestTimer } = await loadUi("export { RestTimer } from './apps/web/src/components/RestTimer.tsx';"));
});
after(() => { for (const [key, descriptor] of globals) if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete (globalThis as any)[key]; });

async function plannedFixture(timerEnabled?: boolean) {
    const f = fixture();
    f.saved.data = { ...f.saved.data, status: 'planned', position: 0, plannedSnapshot: { weight: 80, reps: 5 } };
    const planned = [f.saved, ...[1, 2].map(position => row('sets', { ...f.saved.data, position }))];
    f.ctx.rows.push(...planned.slice(1));
    if (timerEnabled !== undefined) f.ctx.rows.push(row('preferences', { key: 'training_logging', timerEnabled, defaultRestSeconds: 90 }));
    const writes: any[] = [];
    f.ctx.write = async (kind: string, data: any, entityId: string) => {
        const previous = f.ctx.rows.find((item: any) => item.id === entityId);
        const saved = { ...(previous || row(kind as any, data)), id: entityId, data, revision: (previous?.revision || 0) + 1 };
        writes.push(saved); f.ctx.rows = [...f.ctx.rows.filter((item: any) => item.id !== entityId), saved]; f.h.render();
        return saved;
    };
    const scheduler = new RestTimerScheduler({ repo: f.ctx.repo, userId: f.ctx.user.id, current: () => true, onFinish() {}, onError(error) { throw error; } });
    f.ctx.restTimers = scheduler;
    await scheduler.refresh(f.ctx.rows);
    const timer = hook(RestTimer, { ctx: f.ctx, session: f.session, blocks: [f.block] });
    await ready(f.h); await ready(timer);
    const inputs = () => nodes(f.h.render()).filter(element => element.props.draft);
    const statuses = () => planned.map(item => f.ctx.rows.find((value: any) => value.id === item.id).data.status);
    const flush = async () => { await new Promise<void>(done => setImmediate(done)); timer.render(); await new Promise<void>(done => setImmediate(done)); return scheduler.load(f.session.id); };
    const close = () => { timer.unmount(); f.h.unmount(); scheduler.stop(); };
    return { ...f, planned, writes, scheduler, timer, inputs, statuses, flush, close };
}

for (const method of ['prepare', 'save'] as const) test(method + ' preserves three planned sets and their edited input until explicitly recorded', async () => {
    const f = await plannedFixture();
    try {
        const input = f.inputs()[0];
        input.props.onChange(draftValue(draftValue(input.props.draft, 'weight', '92.5'), 'status', 'partial'));
        if (method === 'prepare') {
            const commit = await f.entry().prepare({ preservePlanned: true });
            assert.equal(commit.writes.length, 1);
            for (const write of commit.writes) await f.ctx.write(write.kind, write.data, write.entityId);
            await commit.acknowledge();
        } else await f.entry().save({ preservePlanned: true });
        assert.deepEqual(f.statuses(), ['planned', 'planned', 'planned']);
        assert.equal(f.writes.length, 1);
        assert.equal(f.ctx.rows.find((item: any) => item.id === f.saved.id).data.weight, 92.5);
        f.h.unmount();
        const reopened = hook(SetLogger, f.props);
        const view = await ready(reopened);
        const restored = nodes(view).find(element => element.props.draft?.id === f.saved.id);
        assert.equal(restored.props.draft.values.weight, '92.5');
        assert.equal(restored.props.draft.values.status, 'partial');
        assert.equal(restored.props.planned, true);
        reopened.unmount();
    } finally { f.close(); }
});

test('explicit entry save can record all planned sets when no preservation option is supplied', async () => {
    const f = await plannedFixture();
    try { await f.entry().save(); assert.deepEqual(f.statuses(), ['completed', 'completed', 'completed']); assert.equal(f.writes.length, 3); }
    finally { f.close(); }
});

test('single-set recording preserves the chosen result and ignores repeated clicks during and after the write', async () => {
    const f = await plannedFixture(false);
    try {
        let release!: () => void;
        const gate = new Promise<void>(done => { release = done; }), write = f.ctx.write;
        let attempts = 0;
        f.ctx.write = async (...args: any[]) => { attempts++; await gate; return write(...args); };
        const input = f.inputs()[0];
        input.props.onChange(draftValue(input.props.draft, 'status', 'partial'));
        const record = f.inputs()[0].props.onRecord;
        const pending = record();
        assert.equal(await record(), false);
        assert.equal(attempts, 1); assert.deepEqual(f.statuses(), ['planned', 'planned', 'planned']);
        release(); assert.equal(await pending, true);
        assert.equal(await record(), false); assert.equal(attempts, 1);
        assert.deepEqual(f.statuses(), ['partial', 'planned', 'planned']);
        assert.deepEqual(f.ctx.rows.find((item: any) => item.id === f.saved.id).data.plannedSnapshot, { weight: 80, reps: 5 });
        assert.equal(await f.flush(), null);
    } finally { f.close(); }
});

test('a failed single-set write retains planned input and starts rest only after a successful retry', async () => {
    const f = await plannedFixture(true);
    try {
        f.block.data.restSeconds = 75;
        const write = f.ctx.write; let reject = true;
        f.ctx.write = async (...args: any[]) => { if (reject) throw Error('write failed'); return write(...args); };
        const record = f.inputs()[0].props.onRecord;
        assert.equal(await record(), false); assert.deepEqual(f.statuses(), ['planned', 'planned', 'planned']);
        assert.equal(await f.flush(), null);
        reject = false;
        assert.equal(await record(), true);
        const timer = await f.flush();
        assert.equal(timer?.status, 'running'); assert.equal(timer?.durationSeconds, 75);
        assert.equal(timer?.blockId, f.block.id); assert.equal(f.writes.length, 1);
    } finally { f.close(); }
});

for (const enabled of [undefined, false, true]) test('single-set rest uses the existing timer preference: ' + String(enabled), async () => {
    const f = await plannedFixture(enabled);
    try {
        f.saved.data.restSeconds = 45; f.block.data.restSeconds = 75; f.exercise.data.restSeconds = 120;
        assert.equal(await f.inputs()[0].props.onRecord(), true);
        const original = await f.flush();
        if (enabled) { assert.equal(original?.status, 'running'); assert.equal(original?.durationSeconds, 45); }
        else assert.equal(original, null);
        const input = f.inputs()[0];
        input.props.onChange(draftValue(input.props.draft, 'weight', '85'));
        assert.equal(await f.inputs()[0].props.onRecord(), true);
        const after = await f.flush();
        assert.deepEqual(after, original, 'editing an already recorded set does not start or restart rest');
        assert.equal(f.writes.length, 2);
        assert.deepEqual(f.statuses(), ['completed', 'planned', 'planned']);
    } finally { f.close(); }
});

test('recording uses the default rest preference when no set, block or exercise duration is configured', async () => {
    const f = await plannedFixture(true);
    try {
        f.ctx.rows.find((item: any) => item.kind === 'preferences').data.defaultRestSeconds = 120;
        assert.equal(await f.inputs()[0].props.onRecord(), true);
        assert.equal((await f.flush())?.durationSeconds, 120);
    } finally { f.close(); }
});

test('the index recording action validates its fields and shares no nested button with the drag handle', async () => {
    const f = await plannedFixture(false);
    try {
        f.ctx.writeBatch = async () => [];
        const input = f.inputs()[0], child = hook(input.type, input.props);
        const view = child.render();
        const renderedRow = nodes(view).find(element => element.type === 'tr' && element.props['data-draft-id']);
        let valid = false;
        renderedRow.ref.current = { closest: () => null, querySelectorAll: () => [{ reportValidity: () => valid }] };
        const control = nodes(view).find(element => element.props.label === '記錄第 1 組');
        assert(control);
        const drag = hook(control.type, control.props), button = drag.render();
        assert.equal(button.type, 'button');
        assert.equal(nodes(button).filter(element => element.type === 'button').length, 1);
        control.props.onClick({ detail: 1 }); await f.flush(); assert.equal(f.writes.length, 0);
        valid = true; control.props.onClick({ detail: 1 }); await f.flush(); assert.equal(f.writes.length, 1);
        const options = nodes(view).find(element => element.props.className === 'set-row-controls').props.children;
        assert.equal(options.props['aria-label'], '編輯第 1 組');
        assert.equal(options.props['aria-expanded'], false);
        options.props.onClick();
        const expandedView = child.render();
        const media = nodes(expandedView).find(element => element.props.className === 'set-media-options');
        assert(media);
        assert.equal(media.props.children[0], input.props.recordAction);
        assert.equal(media.props.children[1], input.props.mediaAction);
        assert.equal(media.props.children[2].props['aria-label'], '刪除第 1 組');
        drag.unmount(); child.unmount();
    } finally { f.close(); }
});

test('returning a recorded set to planned preserves authored values, identity and prescription and permits recording again', async () => {
    const f = await plannedFixture(true);
    try {
        assert.equal(await f.inputs()[0].props.onRecord(), true);
        const timer = await f.flush();
        const input = f.inputs()[0], note = '夜間觀測後：最後一下仍保留節奏。 Keep this authored note after undoing Record.';
        input.props.onChange(draftValue(draftValue(draftValue(input.props.draft, 'weight', '92.5'), 'reps', '9'), 'note', note));
        const progress = nodes(f.h.render()).find(element => element.props.className === 'set-completed-toggle');
        assert.equal(progress.props.children[0], 1, 'editing values keeps the previously recorded set in the count until unrecord');
        assert.equal(await f.inputs()[0].props.onUnrecord(), true);
        assert.deepEqual(f.statuses(), ['planned', 'planned', 'planned']);
        let saved = f.ctx.rows.find((item: any) => item.id === f.saved.id);
        assert.equal(saved.data.weight, 92.5); assert.equal(saved.data.reps, 9); assert.equal(saved.data.note, note);
        assert.deepEqual(saved.data.plannedSnapshot, { weight: 80, reps: 5 });
        assert.deepEqual(await f.flush(), timer, 'unrecord does not start or restart rest');
        assert.equal(await f.inputs()[0].props.onRecord(), true);
        assert.deepEqual(f.statuses(), ['completed', 'planned', 'planned']);
        saved = f.ctx.rows.find((item: any) => item.id === f.saved.id);
        assert.equal(saved.data.note, note);
    } finally { f.close(); }
});

test('failed unrecord keeps the recorded row and authored edit available for retry', async () => {
    const f = await plannedFixture(false);
    try {
        assert.equal(await f.inputs()[0].props.onRecord(), true);
        const input = f.inputs()[0];
        input.props.onChange(draftValue(input.props.draft, 'note', 'Retain this unsaved note when the unrecord write fails.'));
        const write = f.ctx.write;
        f.ctx.write = async () => { throw Error('write failed'); };
        assert.equal(await f.inputs()[0].props.onUnrecord(), false);
        assert.deepEqual(f.statuses(), ['completed', 'planned', 'planned']);
        assert.equal(f.inputs()[0].props.draft.values.note, 'Retain this unsaved note when the unrecord write fails.');
        f.ctx.write = write;
        assert.equal(await f.inputs()[0].props.onUnrecord(), true);
        assert.equal(f.ctx.rows.find((item: any) => item.id === f.saved.id).data.note, 'Retain this unsaved note when the unrecord write fails.');
    } finally { f.close(); }
});
