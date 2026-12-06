import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

let Training: any, serverRender: any, folder = '';
before(async () => {
    folder = await mkdtemp(join(tmpdir(), 'atlas-mobile-hierarchy-'));
    const outfile = join(folder, 'training.mjs');
    await build({ stdin: { contents: "export { Training } from './apps/web/src/pages/Training.tsx'; export { renderToString as serverRender } from 'react-dom/server.browser';", resolveDir: resolve(import.meta.dirname, '..') }, bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'silent' });
    ({ Training, serverRender } = await import(pathToFileURL(outfile).href));
});
after(async () => { if (folder) await rm(folder, { recursive: true, force: true }); });
const nodes = (element: any): any[] => Array.isArray(element) ? element.flatMap(nodes) : element?.props ? [element, ...nodes(element.props.children)] : [];
const row = (kind: string, id: string, data: any) => ({ kind, id, userId: 'owner', revision: 1, createdAt: '2026-10-22T00:00:00Z', updatedAt: '2026-10-22T00:00:00Z', deletedAt: null, data });
const session = row('sessions', 'session', { date: '2026-10-22', name: 'Squat', status: 'active' });
const exercise = row('exercises', 'exercise', { name: 'Squat', trackingMode: 'weight_reps' });
const block = row('blocks', 'block', { sessionId: session.id, exerciseId: exercise.id, nameSnapshot: 'Squat', position: 0 });
function fixture(route = '/train?view=history') {
    const routes: string[] = [], modals: any[] = [];
    const ctx: any = { rows: [session, exercise, block], user: { id: 'owner' }, repo: { meta: async () => {} }, goto: (route: string) => routes.push(route), modal: (...args: any[]) => modals.push(args), toast: () => {} };
    const view = new Training({ ctx, route });
    view.setState = (value: any, done?: () => void) => { Object.assign(view.state, value); done?.(); };
    return { view, ctx, routes, modals };
}

test('calendar disclosure keeps date navigation and isolates owner/privacy state', () => {
    const { view, ctx, routes } = fixture('/train?view=history&page=3');
    const disclosure = nodes(view.render()).find(node => node.type?.name === 'TrainingCalendarDisclosure');
    const calendar = nodes(disclosure).find(node => node.type?.name === 'WorkoutCalendar');
    calendar.props.onChange('2026-10-22');
    assert.equal(routes[0], '/train?view=history&date=2026-10-22');
    const filtered = new Training({ ctx, route: routes[0] });
    assert.equal(filtered.state.selectedDate, '2026-10-22');
    assert.equal(filtered.state.historyPage, 0);
    const filteredDisclosure = nodes(filtered.render()).find(node => node.type?.name === 'TrainingCalendarDisclosure');
    const clear = nodes(filteredDisclosure).find(node => node.props.children === '全部紀錄');
    assert(clear, 'the full-history action is inside the date/calendar disclosure');
    clear.props.onClick();
    assert.equal(routes[1], '/train?view=history');
    view.props = { ...view.props, ctx: { ...ctx, privacyGeneration: 1 } };
    assert.notEqual(nodes(view.render()).find(node => node.type?.name === 'TrainingCalendarDisclosure').key, disclosure.key);
    view.props.ctx = { ...ctx, user: { id: 'other' } };
    assert.notEqual(nodes(view.render()).find(node => node.type?.name === 'TrainingCalendarDisclosure').key, disclosure.key);
});

test('server rendering starts collapsed without reading the viewport', () => {
    const { view } = fixture();
    const html = serverRender(view.render());
    assert.match(html, /<details class="training-calendar-disclosure"><summary>/);
    assert.equal((html.match(/class="workout-calendar-days"/g) || []).length, 1);
});

test('scoped sets keep the active editor available and ignore a previous workout read after a newer view', async () => {
    const { view, ctx } = fixture('/train?session=session');
    const secondBlock = row('blocks', 'block-two', { ...block.data, position: 1 });
    ctx.rows = [session, exercise, block, secondBlock];
    ctx.recordVersion = 'v1';
    const pending: ((rows: any[]) => void)[] = [], queries: any[] = [];
    ctx.repo.readScopedView = async (scope: any[]) => {
        queries.push(scope);
        const rows = scope.some(query => query.previousForSessionId) ? await new Promise<any[]>(resolve => pending.push(resolve)) : [];
        return { rows, privacyGeneration: 0 };
    };
    ctx.repo.list = () => assert.fail('full repository list should not run');
    view.mounted = true;
    const old = view.loadPreviousWorkouts();
    assert.deepEqual(queries[0], [{ kinds: ['sessions'], previousForSessionId: session.id, exerciseIds: [exercise.id], limit: 1, includeSessionChildren: true }]);
    assert.equal(nodes(view.render()).filter(item => item.type?.name === 'SetLogger').length, 2);
    view.props = { ...view.props, ctx: { ...ctx, recordVersion: 'v2' } };
    const latest = view.loadPreviousWorkouts(), currentPrior = row('sessions', 'latest', { date: '2026-10-20' });
    pending[1]([currentPrior]); await latest;
    pending[0]([row('sessions', 'stale', { date: '2026-10-21' })]); await old;
    const logger = nodes(view.render()).find(item => item.type?.name === 'SetLogger');
    assert(logger.props.ctx.rows.some((item: any) => item.id === currentPrior.id));
    assert(!logger.props.ctx.rows.some((item: any) => item.id === 'stale'));
});

test('labeled workout settings keep the original handlers and secondary tools stay collapsed', () => {
    const { view, ctx, modals } = fixture('/train?session=session');
    const timer = nodes(view.render()).find(node => node.type?.name === 'RestTimer');
    const actions = timer.props.renderToggle(null);
    const common = nodes(actions.props.noteAction).find(node => node.props['aria-label'] === '當日筆記');
    const deletion = nodes(actions).find(node => node.props['aria-label'] === '刪除訓練');
    assert(common); assert(deletion); assert.equal(typeof deletion.props.onClick, 'function');
    assert(nodes(common.props.children).some(node => node.props.name === 'edit'));
    assert(nodes(common.props.children).some(node => node.type === 'span' && node.props.children === '筆記'));
    assert(nodes(deletion.props.children).some(node => node.props.name === 'trash'));
    const html = serverRender(actions);
    assert.match(html, /aria-label="更多操作"[^>]*aria-expanded="false"/);
    assert.match(html, /class="workout-secondary-actions"[^>]*hidden=""/);
    assert.doesNotMatch(html, />當日筆記與訓練設定<|>更多操作</);
    assert.match(html, /class="workout-secondary-actions"[^>]*hidden=""[^>]*>[\s\S]*刪除訓練/);
    common.props.onClick();
    assert.equal(modals.at(-1)[1].props.row, session);
    assert.equal(modals.at(-1)[1].props.focusNote, true);
    const secondary = actions.props.more;
    for (const [label, component] of [['複製這次訓練', 'WorkoutCopyForm'], ['保存為模板', 'PlanForm']]) {
        nodes(secondary).find(node => node.props.children === label).props.onClick();
        assert.equal(modals.at(-1)[1].type.name, component);
    }
    assert(nodes(secondary).some(node => node.type?.name === 'ShareTrainingButton'));
    assert.equal(nodes(secondary).find(node => node.type?.name === 'TrainingMediaButton').props.target, session);
    assert(!nodes(secondary).some(node => node.type?.name === 'RestTimer'), 'rest timer stays independent of More actions');
    assert.equal(timer.props.session, session);
    assert(!nodes(secondary).some(node => node.props.children === '比賽三把／GL'));
    const meet = { ...session, data: { ...session.data, intent: 'competition' } };
    view.props = { ...view.props, ctx: { ...ctx, rows: [meet, exercise, block] } };
    const meetActions = nodes(view.render()).find(node => node.type?.name === 'RestTimer').props.renderToggle(null);
    nodes(meetActions.props.more).find(node => node.props.children === '比賽三把／GL').props.onClick();
    assert.equal(modals.at(-1)[1].type.name, 'CompetitionForm');
    view.props = { ...view.props, ctx: { ...ctx, privacyGeneration: 1 } };
    assert.notEqual(nodes(view.render()).find(node => node.type?.name === 'RestTimer').key, timer.key);
});

test('save button still invokes durable batch save and acknowledges after persistence', async () => {
    const { view, ctx, routes } = fixture('/train?session=session');
    const events: string[] = [];
    view.mounted = true;
    ctx.repo.get = async () => session;
    ctx.writeBatch = async (writes: any[]) => { assert.equal(writes.at(-1).kind, 'sets'); assert.equal(writes.at(-1).data.status, 'planned'); events.push('persist'); };
    const pendingWrite = { kind: 'sets', entityId: 'pending-set', data: { sessionId: session.id, blockId: block.id, exerciseId: exercise.id, status: 'planned', weight: 60, reps: 5 } };
    ctx.repo.meta = async () => {};
    view.entries.set(block.id, { count: () => 1, hasPending: () => true, validate: () => true, prepare: async () => ({ writes: [pendingWrite], acknowledge: async () => { events.push('acknowledge'); } }) });
    ctx.toast = () => events.push('toast');
    const save = nodes(view.render()).find(node => node.props.className === 'training-save-bar').props.children;
    await save.props.onClick();
    assert.deepEqual(events.slice(0, 2), ['persist', 'acknowledge']);
    assert.equal(view.state.saving, false);
    assert.equal(view.state.sessionId, session.id);
    assert.deepEqual(routes, []);
    view.entries.set(block.id, { count: () => 1, hasPending: () => true, validate: () => true, prepare: async () => ({ writes: [pendingWrite], acknowledge: async () => { events.push('acknowledge'); } }) });
    ctx.writeBatch = async () => { throw Error('offline'); };
    await save.props.onClick();
    assert(view.state.saveError);
    assert.equal(events.filter(event => event === 'acknowledge').length, 1);
});

test('mobile CSS puts save and Coach in flow without hiding the focused-input launcher', async () => {
    const css = await readFile(new URL('../apps/web/src/pages/Training.css', import.meta.url), 'utf8');
    const mobile = [...css.matchAll(/@media \(max-width: 760px\)\s*\{([\s\S]*?)\n\}/g)].map(match => match[0]).join('\n');
    const coachRules = [...mobile.matchAll(/[^{}]*\.page-coach-launcher[^{}]*\{[^{}]*\}/g)].map(match => match[0]).join('\n');
    assert.match(mobile, /training-save-bar\s*\{[^}]*position: static/);
    assert.match(mobile, /page-coach-launcher\s*\{[^}]*position: static; display: flex/);
    assert.doesNotMatch(coachRules, /display:\s*none/);
    assert.match(mobile, /:has\(\.main-content :is\(input, textarea, select\):focus\) \.page-coach-launcher \{ display: flex/);
});

test('property TRAINREF-01: generated previous-workout arrival orders cannot cross view owner repository privacy or unmount boundaries', async () => {
    let cases = 0;
    for (let seed = 0; seed < 32; seed++) for (const change of ['version', 'owner', 'repo', 'privacy', 'unmount', 'scope']) for (const newestFirst of [false, true]) {
        const { view, ctx } = fixture('/train?session=session'); ctx.recordVersion = 'v1'; ctx.privacyGeneration = 0;
        const pending: { resolve(rows: any): void; reject(error: unknown): void }[] = [];
        const readScopedView = async (scopes: any[]) => scopes.some(scope => scope.previousForSessionId) ? new Promise((resolve, reject) => pending.push({ resolve: rows => resolve({ rows, privacyGeneration: change === 'privacy' && pending.length > 1 ? 1 : 0 }), reject })) : { rows: [], privacyGeneration: 0 };
        ctx.repo.readScopedView = readScopedView; ctx.repo.list = () => assert.fail('previous sets must remain scoped'); view.mounted = true;
        const old = view.loadPreviousWorkouts(); assert.equal(pending.length, 1);
        const latestCtx = { ...ctx, recordVersion: change === 'version' ? 'v2' : ctx.recordVersion, privacyGeneration: change === 'privacy' ? 1 : 0 };
        if (change === 'owner') { latestCtx.user = { id: 'other-owner' }; latestCtx.rows = ctx.rows.map((item: any) => ({ ...item, userId: 'other-owner' })); }
        if (change === 'repo') latestCtx.repo = { meta: async () => {}, readScopedView };
        if (change === 'scope') latestCtx.rows = ctx.rows.map((item: any) => item.kind === 'blocks' ? { ...item, data: { ...item.data, exerciseId: 'other-exercise' } } : item);
        view.props = { ...view.props, ctx: latestCtx };
        if (change === 'unmount') view.mounted = false;
        const latest = change === 'unmount' ? Promise.resolve() : view.loadPreviousWorkouts();
        const newest = { ...row('sessions', `newest-${seed}`, { date: '2026-10-20' }), userId: latestCtx.user.id };
        const finishOld = () => seed % 2 ? pending[0].reject(Error('old failed')) : pending[0].resolve([row('sessions', 'obsolete', { date: '2026-10-21' })]);
        if (newestFirst && pending[1]) { pending[1].resolve([newest]); await latest; finishOld(); await old; }
        else { finishOld(); await old; pending[1]?.resolve([newest]); await latest; }
        if (change === 'unmount') assert.equal(view.state.previousWorkouts, undefined);
        else { const displayed = view.loggerContext().rows; assert(displayed.some((item: any) => item.id === newest.id)); assert(!displayed.some((item: any) => item.id === 'obsolete')); assert.equal(view.state.previousError, false); }
        view.mounted = false; cases++;
    }
    assert.equal(cases, 384);
});

test('property TRAINREF-02: generated calendar selections reset pagination and isolate disclosure identity by owner and privacy', () => {
    for (let seed = 0; seed < 128; seed++) {
        const { view, ctx, routes } = fixture(`/train?view=history&page=${seed + 1}`);
        const original = nodes(view.render()).find(node => node.type?.name === 'TrainingCalendarDisclosure');
        const date = new Date(Date.UTC(2025 + seed % 2, seed % 12, 1 + seed % 27)).toISOString().slice(0, 10);
        nodes(original).find(node => node.type?.name === 'WorkoutCalendar').props.onChange(date);
        const selected = new Training({ ctx, route: routes.at(-1) }); assert.equal(selected.state.selectedDate, date); assert.equal(selected.state.historyPage, 0);
        const disclosure = nodes(selected.render()).find(node => node.type?.name === 'TrainingCalendarDisclosure');
        nodes(disclosure).find(node => node.props.children === '全部紀錄').props.onClick(); assert.equal(routes.at(-1), '/train?view=history');
        view.props = { ...view.props, ctx: { ...ctx, privacyGeneration: seed + 1 } }; const privacy = nodes(view.render()).find(node => node.type?.name === 'TrainingCalendarDisclosure').key;
        view.props.ctx = { ...ctx, user: { id: `owner-${seed}` } }; const ownerKey = nodes(view.render()).find(node => node.type?.name === 'TrainingCalendarDisclosure').key;
        assert.notEqual(original.key, privacy); assert.notEqual(original.key, ownerKey); assert.notEqual(privacy, ownerKey);
    }
});


test('completed records have no redundant commit and editing restores the existing save action', () => {
    const { view, ctx } = fixture('/train?session=session');
    const completed = { ...session, data: { ...session.data, status: 'completed' } };
    const set = row('sets', 'set', { sessionId: session.id, blockId: block.id, exerciseId: exercise.id, status: 'completed', weight: 40, reps: 6 });
    view.props = { ...view.props, ctx: { ...ctx, rows: [completed, exercise, block, set] } };
    view.mounted = true;
    let dirty = false;
    const entry = { count: () => 1, ready: () => true, hasPending: () => dirty };
    view.registerEntry(block.id, entry);
    assert(!nodes(view.render()).some(node => node.props['data-ux-action'] === 'save_workout'));
    assert(nodes(view.render()).some(node => node.props.className === 'session-save-state' && node.props.children === '已存本機'));
    dirty = true; view.registerEntry(block.id, entry);
    assert(nodes(view.render()).some(node => node.props['data-ux-action'] === 'save_workout' && node.props.children === '儲存修改'));
    dirty = false; view.registerEntry(block.id, entry);
    assert(!nodes(view.render()).some(node => node.props['data-ux-action'] === 'save_workout'));
    view.props = { ...view.props, ctx: { ...ctx, rows: [session, exercise, block, set] } };
    const finish = nodes(view.render()).find(node => node.props['data-ux-action'] === 'complete_workout');
    assert.equal(finish.props.children, '完成訓練');
});



test('returning to a saved workout exposes completion when asynchronous inputs become ready', () => {
    const { view, ctx } = fixture('/train?session=session');
    const set = row('sets', 'set', { sessionId: session.id, blockId: block.id, exerciseId: exercise.id, status: 'completed', weight: 40, reps: 6 });
    view.props = { ...view.props, ctx: { ...ctx, rows: [session, exercise, block, set] } };
    view.mounted = true;
    let ready = false, updates = 0;
    view.setState = () => { updates++; };
    const entry = { count: () => 1, ready: () => ready, hasPending: () => false };
    view.registerEntry(block.id, entry);
    assert(!nodes(view.render()).some(node => node.props['data-ux-action'] === 'complete_workout'));
    updates = 0; ready = true; view.registerEntry(block.id, entry);
    assert.equal(updates, 1);
    assert(nodes(view.render()).some(node => node.props['data-ux-action'] === 'complete_workout'));
    assert(nodes(view.render()).some(node => node.props.className === 'session-save-state' && node.props.children === '已存本機'));
    view.registerEntry(block.id, entry);
    assert.equal(updates, 1);
});
