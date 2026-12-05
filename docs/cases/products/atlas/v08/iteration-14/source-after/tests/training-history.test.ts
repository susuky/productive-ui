import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { trainingHistory, TRAINING_HISTORY_PAGE_SIZE } from '../apps/web/src/lib/training-history.ts';
import { id, type RecordRow } from '../packages/domain/types.ts';

const row = (kind: RecordRow['kind'], data: any, options: Partial<RecordRow> = {}): RecordRow => ({ id: id(), userId: 'owner', kind, revision: 1, createdAt: '2026-10-21T12:00:00Z', updatedAt: '2026-10-21T12:00:00Z', deletedAt: null, data, ...options });

test('history summaries preserve recorded/planned counts and names while excluding deleted or foreign rows', () => {
    const session = row('sessions', { date: '2026-10-21' });
    const rows = [session, ...['planned', 'completed', 'failed', 'partial'].map(status => row('sets', { sessionId: session.id, status })), row('sets', { sessionId: session.id }, { userId: 'other' }), row('sets', { sessionId: session.id }, { deletedAt: '2026-10-21T13:00:00Z' }), ...['Squat', 'Squat', 'Bench', 'Row', 'Press', 'Curl'].map(nameSnapshot => row('blocks', { sessionId: session.id, nameSnapshot })), row('blocks', { sessionId: session.id, nameSnapshot: 'Foreign' }, { userId: 'other' })];
    const history = trainingHistory(rows, 'owner'), summary = history.summaries.get(session.id)!;
    assert.equal(summary.recorded, 3); assert.equal(summary.planned, 1);
    assert.deepEqual([...summary.names], ['Squat', 'Bench', 'Row', 'Press']);
    assert.equal(history.blocksBySession.get(session.id)!.length, 6);
    assert.deepEqual(rows[0], session, 'indexing does not mutate original records');
});

let Training: any, folder = '';
before(async () => {
    folder = await mkdtemp(join(tmpdir(), 'atlas-training-history-'));
    const outfile = join(folder, 'training.mjs');
    await build({ stdin: { contents: "export { Training } from './apps/web/src/pages/Training.tsx';", resolveDir: resolve(import.meta.dirname, '..') }, bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'silent' });
    ({ Training } = await import(pathToFileURL(outfile).href));
});
after(async () => { if (folder) await rm(folder, { recursive: true, force: true }); });
const nodes = (element: any): any[] => Array.isArray(element) ? element.flatMap(nodes) : element?.props ? [element, ...nodes(element.props.children)] : [];

test('workout history opens records without duplicate delete actions; the editor retains deletion and exact journal return', async () => {
    const session = row('sessions', { name: 'Pull ups', date: '2026-10-25', status: 'active' });
    const calls: string[] = [], ctx: any = { rows: [session], user: { id: 'owner' }, repo: {}, goto: (route: string) => calls.push(route) };
    const list = new Training({ ctx, route: '/train?view=history' });
    const deletion = nodes(list.render()).find(node => String(node.props.className || node.props.kind || '').includes('session-delete'));
    assert.equal(deletion, undefined);
    const returnTo = '/journal?view=month&date=2026-09-01&q=pull&scroll=820';
    const editor = new Training({ ctx, route: '/train?session=' + session.id + '&returnTo=' + encodeURIComponent(returnTo) });
    const tools = nodes(editor.render()).find(node => node.type?.name === 'RestTimer').props.renderToggle(null);
    const editorDeletion = nodes(tools).find(node => node.props['aria-label'] === '刪除訓練');
    assert(editorDeletion); assert(nodes(editorDeletion).some(node => node.props.name === 'trash'));
    assert(nodes(editorDeletion).some(node => Array.isArray(node.props.children) && node.props.children.includes('刪除訓練')));
    editor.mounted = true; editor.setState = (value: any) => Object.assign(editor.state, value);
    await editor.backToJournal(); assert.equal(calls.at(-1), returnTo);
});

test('large history stays bounded, older pages remain reachable and date filtering resets the page', () => {
    const rows = Array.from({ length: 4_546 }, (_, i) => row('sessions', { name: 'Workout ' + i, date: new Date(Date.UTC(2014, 4, 12 + i)).toISOString().slice(0, 10), status: 'completed' }));
    let view: any;
    const ctx: any = { rows, user: { id: 'owner' }, repo: {}, goto: (route: string) => {
        // URL transitions remount Training; mirror its constructor rather than bypassing navigation.
        const target = new Training({ ctx, route });
        view.props = { ctx, route };
        Object.assign(view.state, { sessionId: target.state.sessionId, tab: target.state.tab, selectedDate: target.state.selectedDate, historyPage: target.state.historyPage });
    } };
    view = new Training({ ctx });
    view.setState = (value: any, done?: () => void) => { Object.assign(view.state, typeof value === 'function' ? value(view.state) : value); done?.(); };
    const cards = () => nodes(view.render()).filter(item => item.props.className === 'session-item');
    const first = cards(); assert.equal(first.length, TRAINING_HISTORY_PAGE_SIZE);
    view.changeHistoryPage(1); const second = cards(); assert.equal(second.length, TRAINING_HISTORY_PAGE_SIZE);
    assert.equal(second.some((item: any) => first.some((previous: any) => previous.key === item.key)), false);
    view.changeHistoryPage(113); assert.equal(cards().length, 26, 'last partial page is reachable');
    const calendar = nodes(view.render()).find(item => item.type?.name === 'WorkoutCalendar');
    calendar.props.onChange(rows[0].data.date); assert.equal(view.state.historyPage, 0); assert.equal(cards().length, 1); assert.equal(cards()[0].key, rows[0].id);
    const foreign = row('sessions', { name: 'Other owner', date: '2026-10-21', status: 'completed' }, { userId: 'other' });
    view.props = { ctx: { ...view.props.ctx, rows: [...rows, foreign], user: { id: 'other' } } }; view.state.selectedDate = '';
    assert.equal(cards().length, 1); assert.equal(cards()[0].key, foreign.id, 'memoized history never survives an owner change');
});

test('exercise summaries use performed sets and historical modes, excluding planned, failed and foreign values', () => {
    const session = row('sessions', { date: '2026-11-14' });
    const exercise = row('exercises', { name: 'Lift', trackingMode: 'time_only', weightMode: 'total' });
    const block = row('blocks', { sessionId: session.id, exerciseId: exercise.id, nameSnapshot: 'Lift', position: 0, performanceSnapshot: { trackingMode: 'weight_reps', weightMode: 'per_hand' } });
    const set = (data: any, options: Partial<RecordRow> = {}) => row('sets', { sessionId: session.id, exerciseId: exercise.id, blockId: block.id, status: 'completed', ...data }, options);
    const rows = [set({ weight: 100, reps: 5 }), set({ weight: 120, reps: 3, status: 'partial' }), set({ weight: 200, reps: 5, status: 'planned' }), set({ weight: 220, reps: 1, status: 'failed' }), set({ weight: 900, reps: 2 }, { userId: 'other' }), set({ weight: 800, reps: 2 }, { deletedAt: '2026-11-14T12:00:00Z' }), exercise, block, session];
    const summary = trainingHistory(rows, 'owner').blockSummaries.get(block.id)!;
    assert.deepEqual(summary, { recorded: 3, planned: 1, volumeKg: 860, minWeight: 100, maxWeight: 120, minReps: 3, maxReps: 5, weightMode: 'per_hand', trackingMode: 'weight_reps' });
    assert.equal(trainingHistory([...rows, set({ sessionId: 'wrong', weight: 1000, reps: 10 })], 'owner').blockSummaries.get(block.id)!.volumeKg, 860);
});

test('assistance and time sets do not create external repetition volume', () => {
    for (const [trackingMode, weightMode] of [['bodyweight_reps', 'assistance'], ['weighted_time', 'total']]) {
        const session = row('sessions', { date: '2026-11-14' });
        const exercise = row('exercises', { name: 'Move', trackingMode, weightMode });
        const block = row('blocks', { sessionId: session.id, exerciseId: exercise.id, nameSnapshot: 'Move' });
        const set = row('sets', { sessionId: session.id, exerciseId: exercise.id, blockId: block.id, status: 'completed', weight: -10, reps: 5, seconds: 30 });
        const summary = trainingHistory([session, exercise, block, set], 'owner').blockSummaries.get(block.id)!;
        assert.equal(summary.volumeKg, 0); assert.equal(summary.minWeight, -10); assert.equal(summary.recorded, 1);
    }
});

test('history details are optional and survive opening a session', () => {
    const session = row('sessions', { name: 'Routine', date: '2026-11-14', status: 'completed' });
    const block = row('blocks', { nameSnapshot: 'Bench', exerciseId: 'bench', sessionId: session.id, position: 0 });
    const set = row('sets', { exerciseId: 'bench', blockId: block.id, sessionId: session.id, status: 'completed', weight: 100, reps: 5 });
    const routes: string[] = [];
    const ctx: any = { rows: [session, block, set], user: { id: 'owner' }, repo: { meta: async () => {} }, goto: (route: string) => routes.push(route) };
    const compact = new Training({ ctx, route: '/train?view=history' });
    const toggle = nodes(compact.render()).find(node => node.type === 'input' && node.props.type === 'checkbox');
    assert.equal(toggle.props.checked, false);
    assert(!nodes(compact.render()).some(node => node.props.className === 'session-exercise-summary'));
    toggle.props.onChange({ target: { checked: true } });
    const detailed = new Training({ ctx, route: routes.at(-1) });
    detailed.setState = (value: any) => Object.assign(detailed.state, value);
    const line = nodes(detailed.render()).find(node => node.props.className === 'session-exercise-summary');
    assert(line);
    assert.equal(nodes(line).find(node => node.type === 'strong').props.children, 'Bench');
    assert.match(nodes(line).find(node => node.type === 'span' && typeof node.props.children === 'string').props.children, /100 kg/);
    detailed.selectSession(session.id);
    assert.equal(new URLSearchParams(routes.at(-1)!.split('?')[1]).get('details'), '1');
});


test('legacy history retains archived exercise load meaning without putting it back in the library', () => {
    const session = row('sessions', { date: '2026-11-14' });
    const exercise = row('exercises', { name: 'Assisted pull up', trackingMode: 'bodyweight_reps', weightMode: 'assistance' }, { deletedAt: '2026-11-14T13:00:00Z' });
    const block = row('blocks', { sessionId: session.id, exerciseId: exercise.id, nameSnapshot: 'Assisted pull up' });
    const set = row('sets', { sessionId: session.id, exerciseId: exercise.id, blockId: block.id, status: 'completed', weight: 50, reps: 10 });
    const history = trainingHistory([session, exercise, block, set], 'owner'), summary = history.blockSummaries.get(block.id)!;
    assert.equal(summary.weightMode, 'assistance'); assert.equal(summary.trackingMode, 'bodyweight_reps');
    assert.equal(summary.volumeKg, 0); assert.equal(summary.minWeight, 50); assert.equal(summary.recorded, 1);
    assert.equal(history.exercises.length, 0);
});
