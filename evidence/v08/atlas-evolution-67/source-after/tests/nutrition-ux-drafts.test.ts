import 'fake-indexeddb/auto';
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { loadUi } from './fixtures/load-ui.ts';
import { IndexedRepository } from '../packages/storage/repository.ts';
import { id } from '../packages/domain/types.ts';
import { allocateMealBatch, calculateMealNutrition, calculateNutritionTarget } from '../packages/domain/nutrition.ts';
import { convertUnit } from '../packages/domain/preferences.ts';

let ui: any;
before(async () => {
    ui = await loadUi(`export { Nutrition, mealDraftKeys, nutritionRouteState, NutritionTargetForm, MealForm, MealPhotoForm } from './apps/web/src/pages/Nutrition.tsx'; export { MediaAttachments } from './apps/web/src/components/MediaAttachments.tsx'; export { setPresentationPreferences } from './apps/web/src/lib/preferences.ts'; export { ensureLocale } from './apps/web/src/lib/i18n.ts';`);
});

test('new meal and batch drafts isolate dates, owners, modes and recipe revisions', () => {
    const key = (owner = 'owner', date = '2026-10-20', mode = 'meal', recipe?: string) => ui.mealDraftKeys(owner, mode, date, undefined, undefined, recipe).key;
    const keys = [key(), key('owner', '2026-10-21'), key('other'), key('owner', '2026-10-20', 'batch'), key('owner', '2026-10-20', 'meal', 'recipe-1'), key('owner', '2026-10-20', 'meal', 'recipe-2')];
    assert.equal(new Set(keys).size, keys.length);
    assert.equal(key(), 'nutrition:draft:owner:meal:new:date:2026-10-20');
    assert.equal(ui.mealDraftKeys('owner', 'meal', '2026-10-20').legacyKey, 'nutrition:draft:owner:meal:new');
});

test('edit, recognition and recipe draft identities remain stable across dates', () => {
    for (const [mode, row, recognition] of [['meal', 'record', undefined], ['meal', 'record', 'recognition'], ['meal', undefined, 'recognition'], ['recipe', undefined, undefined]]) {
        const a = ui.mealDraftKeys('owner', mode, '2026-10-20', row, recognition), b = ui.mealDraftKeys('owner', mode, '2026-10-21', row, recognition);
        assert.equal(a.key, b.key); assert.equal(a.key, a.legacyKey);
    }
    assert.notEqual(ui.mealDraftKeys('owner', 'meal', '', 'record', 'recognition-1').key, ui.mealDraftKeys('owner', 'meal', '', 'record', 'recognition-2').key);
});

test('hash restores selection on reload and validates dates, range, tab and source', () => {
    const hash = '#/nutrition?date=2026-10-21&from=2026-10-15&tab=recipes&view=food';
    const restored = ui.nutritionRouteState(hash);
    assert.deepEqual(restored, { date: '2026-10-21', from: '2026-10-15', tab: 'recipes', view: 'food' });
    assert.deepEqual(ui.nutritionRouteState('#/nutrition?' + new URLSearchParams(restored)), restored);
    assert.deepEqual(ui.nutritionRouteState('#/nutrition?date=2026-10-21&from=2026-10-22&tab=bad&view=bad'), { date: '2026-10-21', from: '2026-10-21', tab: 'daily', view: 'combined' });
    const defaults = ui.nutritionRouteState('');
    for (const date of ['2026-02-30', '2026-13-01', '2026-1-1', 'not-a-date', '']) {
        assert.deepEqual(ui.nutritionRouteState('#/nutrition?date=' + date), defaults);
    }
});

test('two date drafts survive restart without changing legacy draft or creating duplicate intake operations', async () => {
    const owner = id(), otherOwner = id();
    let repo = await IndexedRepository.open(owner, 'ux-device');
    const other = await IndexedRepository.open(otherOwner, 'ux-device');
    try {
        const a = ui.mealDraftKeys(owner, 'meal', '2026-10-20'), b = ui.mealDraftKeys(owner, 'meal', '2026-10-21');
        const draftA = { entityId: id(), date: '2026-10-20', sourceRevision: 0, name: 'A' }, draftB = { entityId: id(), date: '2026-10-21', sourceRevision: 0, name: 'B' };
        const legacy = { ...draftA, entityId: id(), date: '2026-10-19', name: 'Legacy' };
        await repo.meta(a.legacyKey, legacy); await repo.meta(a.key, draftA); await repo.meta(b.key, draftB);
        repo.close(); repo = await IndexedRepository.open(owner, 'ux-device');
        assert.deepEqual(await repo.meta(a.key), draftA); assert.deepEqual(await repo.meta(b.key), draftB); assert.deepEqual(await repo.meta(a.legacyKey), legacy);
        assert.equal(await other.meta(ui.mealDraftKeys(otherOwner, 'meal', draftA.date).key), undefined);
        assert.equal(await other.meta(a.key), undefined);
        assert.equal((await repo.pending()).length, 0);
        const calculation = calculateMealNutrition({ items: [{ id: 'ingredient', quantity: { value: '100', unit: 'g' }, food: { schemaVersion: 1, name: 'Food', version: '1', foodType: 'ingredient', state: 'raw', basis: { value: '100', unit: 'g' }, nutrients: [], source: { provider: 'private', sourceId: 'food', version: '1' } } }] });
        for (const [key, draft] of [[a.key, draftA], [b.key, draftB]] as const) {
            const record = { schemaVersion: 1, name: draft.name, date: draft.date, status: 'planned', timezone: 'UTC', mealSlot: 'lunch', calculation };
            await repo.write('nutrition_records', record, draft.entityId, false, 0);
            await assert.rejects(repo.write('nutrition_records', record, draft.entityId, false, 0), { code: 'MEMORY_CHANGED' });
            await repo.meta(key, null);
        }
        assert.equal((await repo.list('nutrition_records')).length, 2); assert.equal((await repo.pending()).length, 2);
        assert.deepEqual(await repo.meta(a.legacyKey), legacy);
        assert.equal(await repo.meta(a.key), null); assert.equal(await repo.meta(b.key), null);
    } finally { repo.close(); other.close(); }
});

const nodes = (element: any): any[] => Array.isArray(element) ? element.flatMap(nodes) : React.isValidElement(element) ? [element, ...nodes((element.props as any).children)] : [];
const tick = () => new Promise<void>(done => setImmediate(done));
function mount(Component: any, initial: any) {
    const shared = (React as any).__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
    const cells: any[] = [], effects: any[] = []; let index = 0, queued: any[] = [], props = initial, dirty = false;
    const equal = (a: any[], b: any[]) => a?.length === b?.length && a.every((v, i) => Object.is(v, b[i]));
    const dispatcher = {
        useState(value: any) { const i = index++; if (!(i in cells)) cells[i] = typeof value === 'function' ? value() : value; return [cells[i], (next: any) => { const value = typeof next === 'function' ? next(cells[i]) : next; if (!Object.is(value, cells[i])) dirty = true; cells[i] = value; }]; },
        useRef(value: any) { return cells[index++] ||= { current: value }; },
        useMemo(make: any, deps: any[]) { const i = index++; if (!cells[i] || !equal(cells[i].deps, deps)) cells[i] = { deps, value: make() }; return cells[i].value; },
        useCallback(fn: any, deps: any[]) { return this.useMemo(() => fn, deps); },
        useEffect(run: any, deps: any[]) { const i = index++, old = effects[i]; if (!old || !equal(old.deps, deps)) queued.push(() => { old?.cleanup?.(); effects[i] = { deps, cleanup: run() }; }); },
        useLayoutEffect(run: any, deps: any[]) { this.useEffect(run, deps); },
    };
    function render(next?: any) {
        if (next) props = next;
        for (let pass = 0; pass < 12; pass++) {
            index = 0; dirty = false; queued = []; const old = shared.current; shared.current = dispatcher; let tree;
            try { tree = Component(props); } finally { shared.current = old; }
            queued.forEach(run => run()); if (!dirty) return tree;
        }
        throw Error('render did not settle');
    }
    const field = (label: string) => nodes(render()).find(node => node.props.label === label)?.props.children;
    return { render, async ready() { for (let i = 0; i < 40; i++) { const tree = render(); if (tree.ready === true && tree.saved || tree.type === 'form') { await tick(); return render(); } await tick(); } return render(); }, field,
        change(label: string, value: string) { assert(field(label), label); field(label).props.onChange({ target: { value } }); render(); },
        click(label: string) { const button = nodes(render()).find(node => node.props.children === label && node.props.onClick); assert(button, label); button.props.onClick(); render(); },
        submit: () => render().props.onSubmit({ preventDefault() {} }),
        unmount() { effects.forEach(effect => effect?.cleanup?.()); },
    };
}
async function fixture() {
    const owner = id(); let repo = await IndexedRepository.open(owner, 'cleanup-device');
    const messages: string[] = [];
    let failures = 0, failedKey = '', closed = 0;
    const intercept = () => { const meta = repo.meta.bind(repo);
    repo.meta = async (key: string, value?: any, generation?: number) => {
        if (value === null && failures > 0 && (!failedKey || key === failedKey)) { failures--; throw Error('injected cleanup failure'); }
        return meta(key, value, generation);
    }; }; intercept();
    const ctx: any = { repo, rows: [], user: { id: owner }, api: { accountId: owner }, privacyGeneration: 0,
        write: async (...args: Parameters<typeof repo.write>) => { const row = await repo.write(...args); ctx.rows = await repo.list(); return row; },
        writeBatch: async (entries: any[]) => { const rows = await repo.writeBatch(entries); ctx.rows = await repo.list(); return rows; },
        close() { closed++; }, toast(message: string) { messages.push(message); }, modal() {},
    };
    return { ctx, get repo() { return repo; }, async reopen() { repo.close(); repo = await IndexedRepository.open(owner, 'cleanup-device'); intercept(); ctx.repo = repo; ctx.rows = await repo.list(); }, messages, get closed() { return closed; }, fail(count = 1, key = '') { failures = count; failedKey = key; } };
}

for (const guard of ['none', 'privacy', 'owner']) {
    test(`existing target cleanup on latest row preserves committed version and ${guard} guard`, async () => {
        const f = await fixture();
        const row = await f.ctx.write('nutrition_targets', { schemaVersion: 1, name: 'Target', version: 'original', validFrom: '2026-10-01', rules: [] }, id(), false, 0);
        const key = 'record-draft:v1:nutrition:target:' + f.ctx.user.id + ':' + row.id;
        let form = mount(ui.NutritionTargetForm, { ctx: f.ctx, row });
        try {
            await form.ready(); form.change('開始日期', '2026-10-21'); await tick();
            f.fail(); await form.submit();
            const committed = await f.repo.get('nutrition_targets', row.id);
            assert.equal(committed!.revision, 2);
            assert.equal(committed!.data.history.length, 1);
            assert.equal(f.closed, 0);
            form.unmount(); await f.reopen();
            form = mount(ui.NutritionTargetForm, { ctx: f.ctx, row: committed }); await form.ready();
            assert.equal(form.field('開始日期').props.value, '2026-10-21');
            assert(nodes(form.render()).some(node => node.type === 'fieldset' && node.props.disabled));
            const journal = await f.repo.meta(key + ':commit');
            assert(journal);
            if (guard === 'privacy') await f.repo.meta('privacyGeneration', 1);
            if (guard === 'owner') f.ctx.api.accountId = 'other-owner';
            if (guard === 'none') {
                f.fail(); await form.submit();
                assert.equal(f.closed, 0);
                assert(nodes(form.render()).some(node => node.props.role === 'alert' && String(node.props.children).includes('紀錄已保存')));
                await Promise.all([form.submit(), form.submit()]);
                assert.equal(f.closed, 1);
                assert.equal(await f.repo.meta(key), null);
                assert.equal(await f.repo.meta(key + ':commit'), null);
            } else {
                await form.submit();
                assert.equal(f.closed, 0);
                assert.deepEqual(await f.repo.meta(key + ':commit'), journal);
            }
            assert.deepEqual(await f.repo.get('nutrition_targets', row.id), committed);
            assert.equal((await f.repo.pending()).length, 2);
        } finally { form.unmount(); f.repo.close(); }
    });
}

const photoFood = { schemaVersion: 1, name: 'Rice', version: '1', foodType: 'ingredient', state: 'cooked', basis: { value: '100', unit: 'g' }, nutrients: [{ id: 'energy', nutrientId: 'energy', value: '130', unit: 'kcal', basis: 'mass', status: 'label' }], source: { provider: 'fixture', sourceId: 'rice', version: '1' } } as const;
const photoCalculation = () => calculateMealNutrition({ items: [{ id: 'rice', food: structuredClone(photoFood) as any, quantity: { value: '100', unit: 'g' }, inputMethod: 'photo', quantityEstimate: { low: '80', best: '100', high: '120', unit: 'g' } }] });

for (const [unit, label, field, weight, expectedEnergy] of [
    ['item', '每個克數', 'itemGrams', '120', '156'],
    ['serving', '每份克數', 'servingGrams', '60', '78'],
    ['ml', '密度（g/ml）', 'densityGramsPerMl', '1.04', '1.352'],
] as const) {
    test(`meal ${unit} conversion shows one ingredient error, blocks submit and saves the corrected amount`, async () => {
        const f = await fixture();
        const row = await f.ctx.write('nutrition_records', { schemaVersion: 1, name: 'Portion correction', date: '2026-10-24', timezone: 'UTC', status: 'planned', mealSlot: 'lunch', calculation: calculateMealNutrition({ items: [{ id: 'rice', food: structuredClone(photoFood) as any, quantity: { value: '100', unit: 'g' } }] }) });
        const form = mount(ui.MealForm, { ctx: f.ctx, row });
        const submitButton = () => nodes(form.render()).find(node => node.props.type === 'submit');
        const conversionErrors = () => nodes(form.render()).filter(node => node.props.children === '需要份量重量或密度才能換算此食物。');
        try {
            await form.ready();
            form.change('攝取數量', '1'); form.change('單位', unit);
            assert.equal(conversionErrors().length, 1);
            assert.equal(submitButton().props.disabled, true);
            await form.submit();
            assert.equal(conversionErrors().length, 1);
            assert.deepEqual(await f.repo.get('nutrition_records', row.id), row);
            form.change(label, '0');
            assert.equal(submitButton().props.disabled, true);
            await form.submit();
            assert.equal((await f.repo.get('nutrition_records', row.id))!.revision, 1);
            form.change(label, weight);
            assert.equal(conversionErrors().length, 0);
            assert.equal(submitButton().props.disabled, false);
            await form.submit();
            const saved = await f.repo.get('nutrition_records', row.id), calculation = saved!.data.calculation;
            assert.equal(saved!.revision, 2);
            assert.equal(calculation.totals.energy.amount, expectedEnergy);
            assert.deepEqual(calculation.input.items[0].quantity, { value: '1', unit });
            assert.equal(calculation.input.items[0].food[field], weight);
            assert.deepEqual(calculation.input.items[0].food.nutrients, photoFood.nutrients);
            assert.deepEqual(calculation.input.items[0].food.source, photoFood.source);
            assert.equal(f.closed, 1);
        } finally { form.unmount(); f.repo.close(); }
    });
}

test('camera recognition stays in the same meal draft through edits, reopen and one atomic confirmation', async () => {
    const f = await fixture(), date = '2026-10-24', key = ui.mealDraftKeys(f.ctx.user.id, 'meal', date).key;
    let form = mount(ui.MealForm, { ctx: f.ctx, initialDate: date });
    try {
        await form.ready(); form.change('餐點名稱', '午餐'); form.change('攝取時間', '12:34'); form.change('備註', '原本備註');
        const original = await f.repo.meta<any>(key);
        const camera = nodes(form.render()).find(node => node.type.name === 'MediaAttachments');
        const assetId = id(), existingAssetId = id();
        camera.props.onAdded([{ id: existingAssetId, data: { mediaType: 'image' } }]); form.render(); await tick();
        await nodes(form.render()).find(node => node.type.name === 'MediaAttachments').props.onCaptured([{ id: assetId, data: { mediaType: 'image' } }]);
        const photo = form.render();
        assert.equal(photo.type.name, 'MealPhotoForm'); assert.equal(photo.props.autoStart, true);
        assert.deepEqual(photo.props.initialAttachmentIds, [assetId]); assert.equal(photo.props.initialDate, date);
        assert.equal(photo.props.initialText, '原本備註'); assert(photo.props.draftKey.startsWith(key + ':photo:'));
        await f.repo.meta(photo.props.draftKey, { requestId: id(), recognitionId: 'ready-recognition' });
        assert.equal((await f.repo.list('nutrition_records')).length, 0);
        const recognition = await f.ctx.write('meal_recognitions', { schemaVersion: 1, status: 'ready', version: 'photo-v1', model: 'fixture', promptVersion: '1', attachmentIds: [assetId], corrections: [], items: [{ id: 'rice', name: 'Rice', selectedFood: photoFood, quantityEstimate: { low: '80', best: '100', high: '120', unit: 'g' } }], calculation: photoCalculation() });
        await photo.props.onRecognized(recognition); form.render(); await tick();
        assert.equal(form.field('餐點名稱').props.value, '午餐'); assert.equal(form.field('日期').props.value, date);
        assert.equal(form.field('攝取時間').props.value, '12:34'); assert.equal(form.field('備註').props.value, '原本備註');
        const reviewNodes = nodes(form.render()), collapsedDetails = new Set(reviewNodes.filter(node => node.type === 'details' && !node.props.open).flatMap(nodes));
        const summaries = reviewNodes.filter(node => node.type.name === 'NutrientSummary' && node.props.compact && !collapsedDetails.has(node));
        assert.equal(summaries.length, 1); assert(reviewNodes.indexOf(summaries[0]) < reviewNodes.findIndex(node => node.props.label === '餐點名稱'));
        const merged = await f.repo.meta<any>(key);
        assert.equal(merged.entityId, original.entityId); assert.equal(merged.recognitionRow.id, recognition.id);
        assert.equal(merged.photoDraftKey, photo.props.draftKey); assert(await f.repo.meta(photo.props.draftKey));
        assert.deepEqual(merged.attachmentIds, [existingAssetId, assetId]); assert.equal(merged.photoReview, undefined);
        form.change('攝取數量', '150'); form.change('熱量（kcal／100 g）', '160');
        for (let index = 0; index < 30; index++) { if ((await f.repo.meta<any>(key))?.items?.[0]?.food.nutrients.find((value: any) => value.nutrientId === 'energy')?.value === '160') break; form.render(); await tick(); }
        form.unmount(); await f.reopen(); form = mount(ui.MealForm, { ctx: f.ctx, initialDate: date }); await form.ready();
        assert.equal(form.field('攝取數量').props.value, '150'); assert.equal(form.field('熱量（kcal／100 g）').props.value, '160');
        assert.equal((await f.repo.list('nutrition_records')).length, 0);
        await Promise.all([form.submit(), form.submit()]);
        const meals = await f.repo.list('nutrition_records'); assert.equal(meals.length, 1);
        assert.equal(meals[0].id, original.entityId); assert.equal(meals[0].data.calculation.totals.energy.amount, '240');
        assert.equal(meals[0].data.note, '原本備註'); assert.deepEqual(meals[0].data.attachmentIds, [existingAssetId, assetId]);
        assert.equal((await f.repo.get('meal_recognitions', recognition.id))!.data.status, 'confirmed');
        assert.equal((await f.repo.pending()).filter(op => op.kind === 'nutrition_records').length, 1);
        assert.equal(await f.repo.meta(key), null); assert.equal(await f.repo.meta(photo.props.draftKey), null);
    } finally { form.unmount(); f.repo.close(); }
});

test('an existing meal retains its revision guard after camera recognition and draft reopen', async () => {
    const f = await fixture();
    const row = await f.ctx.write('nutrition_records', { schemaVersion: 1, name: 'Original', date: '2026-10-24', timezone: 'UTC', status: 'planned', mealSlot: 'lunch', note: 'keep', calculation: photoCalculation() });
    let form = mount(ui.MealForm, { ctx: f.ctx, row });
    try {
        await form.ready();
        await nodes(form.render()).find(node => node.type.name === 'MediaAttachments').props.onCaptured([{ id: id(), data: { mediaType: 'image' } }]);
        const photo = form.render();
        const recognized = await f.ctx.write('meal_recognitions', { schemaVersion: 1, status: 'ready', version: '1', model: 'fixture', promptVersion: '1', attachmentIds: photo.props.initialAttachmentIds, corrections: [], targetRecordId: row.id, targetRecordRevision: row.revision, items: [{ id: 'rice', name: 'Rice', selectedFood: photoFood, quantityEstimate: { low: '80', best: '100', high: '120', unit: 'g' } }], calculation: photoCalculation() });
        await photo.props.onRecognized(recognized); form.render(); await tick();
        const changed = await f.ctx.write('nutrition_records', { ...row.data, name: 'Changed elsewhere' }, row.id, false, row.revision);
        form.unmount(); form = mount(ui.MealForm, { ctx: f.ctx, row: changed }); await form.ready(); await form.submit();
        assert.deepEqual(await f.repo.get('nutrition_records', row.id), changed);
        assert.equal((await f.repo.get('meal_recognitions', recognized.id))!.data.status, 'ready');
        assert.equal(f.closed, 0); assert(nodes(form.render()).some(node => node.props.role === 'alert'));
    } finally { form.unmount(); f.repo.close(); }
});

for (const lostResponse of [false, true]) test(`automatic photo request resumes without a new job, including lost response=${lostResponse}`, async () => {
    const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window'), oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document'), oldOnline = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: new EventTarget() });
    Object.defineProperty(globalThis, 'document', { configurable: true, value: { visibilityState: 'visible' } });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    const f = await fixture(), requests: any[] = [], key = 'nutrition:photo-draft:' + f.ctx.user.id, recognitionId = id();
    f.ctx.sync = async () => false; f.ctx.refresh = async () => {};
    f.ctx.api.request = async (path: string, method: string, payload: any) => {
        if (method === 'POST') { requests.push(payload); if (lostResponse && requests.length === 1) throw Error('Connection lost'); return { recognitionId, status: 'queued' }; }
        return { status: 'queued' };
    };
    let form = mount(ui.MealPhotoForm, { ctx: f.ctx, initialAttachmentIds: [id()], initialDate: '2026-10-24', autoStart: true });
    const settle = async () => { for (let index = 0; index < 50; index++) { form.render(); await tick(); } };
    try {
        await settle(); assert.equal(requests.length, 1); const first = await f.repo.meta<any>(key);
        assert(first.requestFingerprint); assert.equal(first.date, '2026-10-24'); assert.equal(first.recognitionId, lostResponse ? undefined : recognitionId);
        form.unmount(); form = mount(ui.MealPhotoForm, { ctx: f.ctx, initialAttachmentIds: [id()], initialDate: '2026-10-25', autoStart: true }); await settle();
        assert.equal((await f.repo.meta<any>(key)).date, '2026-10-24'); assert.equal(requests.length, 1);
        if (lostResponse) { form.click('辨識照片'); await settle(); assert.equal(requests.length, 2); assert.equal(requests[1].requestId, requests[0].requestId); }
        assert.equal((await f.repo.list('nutrition_records')).length, 0);
    } finally {
        form.unmount(); f.repo.close();
        if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow); else delete (globalThis as any).window;
        if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument); else delete (globalThis as any).document;
        if (oldOnline) Object.defineProperty(navigator, 'onLine', oldOnline); else delete (navigator as any).onLine;
    }
});

test('camera completion keeps saving blocked until its final local refresh finishes', async () => {
    const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window'), oldOnline = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: new EventTarget() });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    const f = await fixture(), busyStates: boolean[] = [], captured: any[][] = [];
    const list = f.repo.list.bind(f.repo); let hold = false, paused = false, release!: () => void;
    const gate = new Promise<void>(done => { release = done; });
    f.repo.list = async (...args: any[]) => { if (hold && args[0] === 'media_assets') { paused = true; await gate; } return list(...args); };
    f.ctx.refresh = async () => { hold = true; };
    const form = mount(ui.MediaAttachments, { ctx: f.ctx, purpose: 'meal', capture: true, draftOnly: true, onBusyChange: (busy: boolean) => busyStates.push(busy), onCaptured: (rows: any[]) => { assert.equal(busyStates.at(-1), false); captured.push(rows); } });
    try {
        const camera = nodes(form.render()).find(node => node.props.capture === 'environment');
        camera.props.onChange({ target: { files: [new File(['camera bytes'], 'meal.png', { type: 'image/png' })], value: 'meal.png' } });
        for (let index = 0; index < 100 && !paused; index++) { form.render(); await tick(); }
        assert.equal(paused, true); assert.equal(busyStates.at(-1), true); assert.equal(captured.length, 0);
        assert.equal(nodes(form.render()).find(node => node.props.capture === 'environment').props.disabled, true);
        release();
        for (let index = 0; index < 100 && !captured.length; index++) { form.render(); await tick(); }
        assert.deepEqual(busyStates, [true, false]); assert.equal(captured.length, 1); assert.equal(captured[0][0].data.name, 'meal.png');
    } finally {
        release(); form.unmount(); f.repo.close();
        if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow); else delete (globalThis as any).window;
        if (oldOnline) Object.defineProperty(navigator, 'onLine', oldOnline); else delete (navigator as any).onLine;
    }
});

for (const failure of ['failed', 'cancelled', 404, 410]) test(`terminal recognition ${failure} unlocks replacement photos and creates one new request`, async () => {
    const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window'), oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document'), oldOnline = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: new EventTarget() });
    Object.defineProperty(globalThis, 'document', { configurable: true, value: { visibilityState: 'visible' } });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    const f = await fixture(), requests: any[] = [], firstImage = id(), replacement = id();
    f.ctx.sync = async () => false; f.ctx.refresh = async () => {};
    f.ctx.api.request = async (path: string, method: string, payload: any) => {
        if (method === 'POST') { requests.push(payload); return { recognitionId: id(), status: 'queued' }; }
        if (typeof failure === 'number') throw Object.assign(Error('照片辨識已無法取得，請重試。'), { status: failure });
        return { status: failure, error: '照片辨識未完成，請重試。' };
    };
    const form = mount(ui.MealPhotoForm, { ctx: f.ctx, initialAttachmentIds: [firstImage], autoStart: true });
    const settle = async () => { for (let index = 0; index < 50; index++) { form.render(); await tick(); } };
    try {
        await settle(); assert.equal(requests.length, 1);
        assert.equal(nodes(form.render()).find(node => node.type === 'fieldset').props.disabled, false);
        const media = () => nodes(form.render()).find(node => node.type.name === 'MediaAttachments');
        media().props.onRemoved(firstImage); form.render(); await tick();
        await media().props.onCaptured([{ id: replacement, data: { mediaType: 'image' } }]); await settle();
        assert.equal(requests.length, 2); assert.deepEqual(requests[1].attachmentIds, [replacement]);
        assert.notEqual(requests[0].requestId, requests[1].requestId);
        assert.equal((await f.repo.list('nutrition_records')).length, 0);
    } finally {
        form.unmount(); f.repo.close();
        if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow); else delete (globalThis as any).window;
        if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument); else delete (globalThis as any).document;
        if (oldOnline) Object.defineProperty(navigator, 'onLine', oldOnline); else delete (navigator as any).onLine;
    }
});


test('a provider timeout retains the original photo and edits across reopen and one-click retry', async () => {
    const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window'), oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document'), oldOnline = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: new EventTarget() });
    Object.defineProperty(globalThis, 'document', { configurable: true, value: { visibilityState: 'visible' } });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    const f = await fixture(), requests: any[] = [], asset = id(), key = 'nutrition:photo-draft:' + f.ctx.user.id;
    f.ctx.sync = async () => false; f.ctx.refresh = async () => {};
    f.ctx.api.request = async (path: string, method: string, payload: any) => {
        if (method === 'POST') { requests.push(payload); return { recognitionId: id(), jobId: id(), status: 'queued' }; }
        return requests.length === 1 ? { status: 'failed', error: 'Provider request timed out before producing a draft.' } : { status: 'running' };
    };
    let form = mount(ui.MealPhotoForm, { ctx: f.ctx, initialAttachmentIds: [asset], initialDate: '2026-10-26' });
    const settle = async () => { for (let index = 0; index < 50; index++) { form.render(); await tick(); } };
    try {
        await settle(); form.change('補充食材、重量與料理方式', '150 g rice'); form.change('餐具名稱', 'Blue bowl');
        form.click('辨識照片'); await settle();
        assert(nodes(form.render()).some(node => node.props.role === 'alert' && String(node.props.children).includes('timed out')));
        assert.equal(nodes(form.render()).find(node => node.type === 'fieldset').props.disabled, false);
        form.change('補充食材、重量與料理方式', '175 g cooked rice'); await settle();
        form.unmount(); await f.reopen(); form = mount(ui.MealPhotoForm, { ctx: f.ctx, initialDate: '2026-10-27' }); await settle();
        assert.equal(form.field('補充食材、重量與料理方式').props.value, '175 g cooked rice');
        assert.equal(form.field('餐具名稱').props.value, 'Blue bowl');
        const retry = nodes(form.render()).find(node => node.props.children === '重試辨識' && node.props.onClick);
        retry.props.onClick(); retry.props.onClick(); await settle();
        assert.equal(requests.length, 2); assert.notEqual(requests[0].requestId, requests[1].requestId);
        assert.deepEqual(requests[1].attachmentIds, [asset]); assert.equal(requests[1].text, '175 g cooked rice');
        assert.equal(requests[1].references.container, 'Blue bowl');
        assert.equal((await f.repo.meta<any>(key)).date, '2026-10-26');
        assert.equal((await f.repo.list('nutrition_records')).length, 0);
    } finally {
        form.unmount(); f.repo.close();
        if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow); else delete (globalThis as any).window;
        if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument); else delete (globalThis as any).document;
        if (oldOnline) Object.defineProperty(navigator, 'onLine', oldOnline); else delete (navigator as any).onLine;
    }
});

test('stopping a running recognition waits for server confirmation, retains its draft and retries once', async () => {
    const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window'), oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document'), oldOnline = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: new EventTarget() });
    Object.defineProperty(globalThis, 'document', { configurable: true, value: { visibilityState: 'visible' } });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    const f = await fixture(), requests: any[] = [], asset = id(), key = 'nutrition:photo-draft:' + f.ctx.user.id;
    let recognitionId = '', jobId = '', status = 'running', cancellations = 0, rejectCancel = true, release!: () => void;
    const gate = new Promise<void>(done => { release = done; });
    f.ctx.sync = async () => false; f.ctx.refresh = async () => {};
    f.ctx.api.request = async (path: string, method: string, payload: any) => {
        if (path.endsWith('/cancel')) {
            assert.equal(path, '/v1/jobs/' + jobId + '/cancel'); cancellations++;
            if (rejectCancel) throw Error('Cancellation connection lost');
            await gate; status = 'cancelled'; return { cancelled: true };
        }
        if (method === 'POST') { requests.push(payload); recognitionId = id(); jobId = id(); status = 'running'; return { recognitionId, jobId, status }; }
        return { status, jobId };
    };
    let form = mount(ui.MealPhotoForm, { ctx: f.ctx, initialAttachmentIds: [asset], initialText: 'Keep my portion correction', autoStart: true });
    const settle = async () => { for (let index = 0; index < 50; index++) { form.render(); await tick(); } };
    try {
        await settle(); assert.equal(requests.length, 1);
        form.unmount(); form = mount(ui.MealPhotoForm, { ctx: f.ctx }); await settle();
        form.click('停止辨識'); await settle();
        assert(nodes(form.render()).some(node => node.props.role === 'alert' && node.props.children === 'Cancellation connection lost'));
        assert.equal(status, 'running'); assert.equal(cancellations, 1);
        rejectCancel = false;
        const stop = nodes(form.render()).find(node => node.props.children === '停止辨識' && node.props.onClick);
        stop.props.onClick(); stop.props.onClick(); await settle();
        assert.equal(cancellations, 2); assert.equal(status, 'running');
        assert.equal(nodes(form.render()).find(node => node.props.children === '正在停止辨識…' && node.props.onClick).props.disabled, true);
        assert.equal(nodes(form.render()).find(node => node.type === 'fieldset').props.disabled, true);
        release(); await settle();
        assert.equal(status, 'cancelled'); assert.equal(nodes(form.render()).find(node => node.type === 'fieldset').props.disabled, false);
        assert.equal(nodes(form.render()).filter(node => node.props.role === 'alert').length, 0);
        const retained = await f.repo.meta<any>(key);
        assert.deepEqual(retained.attachmentIds, [asset]); assert.equal(retained.text, 'Keep my portion correction');
        assert.equal((await f.repo.list('nutrition_records')).length, 0);
        form.click('重試辨識'); await settle();
        assert.equal(requests.length, 2); assert.notEqual(requests[0].requestId, requests[1].requestId);
        assert.deepEqual(requests[1].attachmentIds, [asset]); assert.equal(requests[1].text, 'Keep my portion correction');
        assert.equal((await f.repo.list('nutrition_records')).length, 0);
    } finally {
        release(); form.unmount(); f.repo.close();
        if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow); else delete (globalThis as any).window;
        if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument); else delete (globalThis as any).document;
        if (oldOnline) Object.defineProperty(navigator, 'onLine', oldOnline); else delete (navigator as any).onLine;
    }
});

test('a recognition completing during cancellation opens its saved result and confirms a single meal', async () => {
    const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window'), oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document'), oldOnline = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(globalThis, 'window', { configurable: true, value: new EventTarget() });
    Object.defineProperty(globalThis, 'document', { configurable: true, value: { visibilityState: 'visible' } });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    const f = await fixture(), asset = id(), recognitionId = id(), jobId = id();
    let status = 'running', record: any, posts = 0, review: ReturnType<typeof mount> | undefined;
    f.ctx.sync = async () => false; f.ctx.refresh = async () => {};
    f.ctx.api.request = async (path: string, method: string) => {
        if (path.endsWith('/cancel')) {
            record = await f.ctx.write('meal_recognitions', { schemaVersion: 1, status: 'ready', version: 'ready', model: 'fixture', promptVersion: '1', attachmentIds: [asset], corrections: [], items: [{ id: 'rice', name: 'Rice', selectedFood: photoFood, quantityEstimate: { low: '80', best: '100', high: '120', unit: 'g' } }], calculation: photoCalculation() }, recognitionId);
            status = 'completed'; return { cancelled: true };
        }
        if (method === 'POST') { posts++; return { recognitionId, jobId, status }; }
        return { status, jobId, record };
    };
    const form = mount(ui.MealPhotoForm, { ctx: f.ctx, initialAttachmentIds: [asset], initialDate: '2026-10-26', autoStart: true });
    const settle = async () => { for (let index = 0; index < 50; index++) { form.render(); await tick(); } };
    try {
        await settle(); form.click('停止辨識'); await settle();
        assert.equal(form.render().type.name, 'MealForm'); assert.equal(form.render().props.recognitionRow.id, recognitionId);
        assert.equal(posts, 1); assert.equal((await f.repo.list('nutrition_records')).length, 0);
        review = mount(ui.MealForm, form.render().props); await review.ready();
        await Promise.all([review.submit(), review.submit()]);
        const meals = await f.repo.list('nutrition_records');
        assert.equal(meals.length, 1); assert.deepEqual(meals[0].data.attachmentIds, [asset]);
        assert.equal((await f.repo.pending()).filter(op => op.kind === 'nutrition_records').length, 1);
    } finally {
        review?.unmount(); form.unmount(); f.repo.close();
        if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow); else delete (globalThis as any).window;
        if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument); else delete (globalThis as any).document;
        if (oldOnline) Object.defineProperty(navigator, 'onLine', oldOnline); else delete (navigator as any).onLine;
    }
});


test('a target can be corrected on its first day and later updates keep the previous dated amounts', async t => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-02T12:00:00Z') });
    const f = await fixture();
    const original = { schemaVersion: 1, name: 'Daily target', version: 'original', validFrom: '2026-12-02', rules: [
        { nutrientId: 'protein', amount: '150', unit: 'g', basis: 'fixed', dayType: 'all' },
    ] };
    const row = await f.ctx.write('nutrition_targets', original, id(), false, 0);
    let form = mount(ui.NutritionTargetForm, { ctx: f.ctx, row });
    try {
        await form.ready();
        assert.equal(form.field('開始日期').props.value, '2026-12-02');
        form.change('數量 (g)', '170'); await tick(); await form.submit();
        const corrected = await f.repo.get('nutrition_targets', row.id);
        assert.equal(corrected!.revision, 2); assert.equal(corrected!.data.validFrom, '2026-12-02');
        assert.equal(corrected!.data.history, undefined);
        assert.equal(calculateNutritionTarget(corrected!.data as any, { date: '2026-12-02', trainingDay: false }).values.protein.amount, '170');
        form.unmount(); form = mount(ui.NutritionTargetForm, { ctx: f.ctx, row: corrected }); await form.ready();
        form.change('開始日期', '2026-12-09'); form.change('數量 (g)', '160'); await tick(); await form.submit();
        const adjusted = await f.repo.get('nutrition_targets', row.id);
        assert.equal(adjusted!.revision, 3); assert.equal(adjusted!.data.history.length, 1);
        assert.equal(adjusted!.data.history[0].validTo, '2026-12-08');
        assert.equal(calculateNutritionTarget(adjusted!.data as any, { date: '2026-12-02', trainingDay: false }).values.protein.amount, '170');
        assert.equal(calculateNutritionTarget(adjusted!.data as any, { date: '2026-12-09', trainingDay: false }).values.protein.amount, '160');
    } finally { form.unmount(); f.repo.close(); }
});

test('manual per-kilogram targets accept imported pound measurements and save the converted bodyweight', async () => {
    const f = await fixture();
    const weight = await f.ctx.write('health', { date: '2026-12-01', metric: 'weight', value: 180, unit: 'lb', provider: 'macrofactor', transport: 'file' }, id(), false, 0);
    const form = mount(ui.NutritionTargetForm, { ctx: f.ctx });
    try {
        await form.ready(); form.click('新增營養目標'); form.change('數量 (g)', '2'); form.change('計算方式', 'per_kg');
        assert(nodes(form.field('計算用體重紀錄')).some(node => node.type === 'option' && node.props.value === weight.id));
        form.change('計算用體重紀錄', weight.id); await tick(); await form.submit();
        const target = (await f.repo.list('nutrition_targets'))[0]; assert(target);
        const kg = convertUnit(180, 'lb', 'kg');
        assert.equal(Number(target.data.bodyweight.valueKg), kg);
        assert.equal(target.data.bodyweight.sourceId, weight.id);
        assert.equal(target.data.bodyweight.sourceRevision, weight.revision);
        assert.equal(Number(calculateNutritionTarget(target.data as any, { date: target.data.validFrom, trainingDay: false }).values.protein.amount), kg * 2);
        assert.equal((await f.repo.get('health', weight.id))!.data.unit, 'lb');
    } finally { form.unmount(); f.repo.close(); }
});

function visibleNodes(element: any): any[] {
    if (Array.isArray(element)) return element.flatMap(visibleNodes);
    if (!React.isValidElement(element)) return [];
    const node: any = element;
    const children = node.type === 'details' && !node.props.open
        ? React.Children.toArray(node.props.children).filter((child: any) => child?.type === 'summary')
        : node.props.children;
    return [node, ...visibleNodes(children)];
}

test('new meals expose name date and slot directly while retaining the selected historical date', async () => {
    const f = await fixture(), date = '2026-10-19';
    const form = mount(ui.MealForm, { ctx: f.ctx, initialDate: date });
    try {
        await form.ready();
        const settings = nodes(form.render()).find(node => node.props['data-meal-settings']);
        assert(settings);
        assert.equal(settings.props.open, undefined);
        for (const label of ['餐點名稱', '日期', '餐次']) assert(visibleNodes(form.render()).some(node => node.props.label === label), label);
        assert.equal(form.field('日期').props.value, date);
        assert.equal(form.field('餐次').props.value, 'lunch');
        assert(!visibleNodes(form.render()).some(node => node.props.label === '時區'));
        assert(visibleNodes(form.render()).some(node => node.props.children === '本餐營養' && node.props['aria-pressed'] === true));
        assert(visibleNodes(form.render()).some(node => node.props.quickMacros === true));
        form.click('依食材計算');
        assert(visibleNodes(form.render()).some(node => node.props.children === '新增食材' && node.props.onClick));
        assert.equal(form.field('日期').props.readOnly, true);
        form.click('新增食材');
        const search = form.render();
        assert.equal(search.type.name, 'FoodSearch');
        search.props.onSelect(structuredClone(photoFood));
        const visible = visibleNodes(form.render());
        assert(visible.some(node => node.props.label === '攝取數量'));
        assert(visible.some(node => node.props.label === '單位'));
        assert(!visible.some(node => node.props.label === '烹調方式'));
        form.change('攝取數量', '150');
        await form.submit();
        const [saved] = await f.repo.list('nutrition_records');
        assert.equal(saved.data.date, date);
        assert.equal(saved.data.status, 'consumed');
        assert.equal(saved.data.mealSlot, 'lunch');
        assert.equal(saved.data.calculation.totals.energy.amount, '195');
        assert.deepEqual(saved.data.calculation.input.items[0].quantity, { value: '150', unit: 'g' });
    } finally { form.unmount(); f.repo.close(); }
});

for (const confirmConsumption of [false, true]) {
    test('meal settings keep a planned meal date and custom slot when editing quantity' + (confirmConsumption ? ' and confirming consumption' : ''), async () => {
        const f = await fixture(), date = '2026-10-20';
        const row = await f.ctx.write('nutrition_records', { schemaVersion: 1, name: '晚班餐', date, timezone: 'Asia/Taipei', status: 'planned', mealSlot: '夜班宵夜', note: '保留備註', calculation: photoCalculation() });
        const form = mount(ui.MealForm, { ctx: f.ctx, row, initialDate: '2026-12-02', confirmConsumption });
        try {
            await form.ready();
            const settings = nodes(form.render()).find(node => node.props['data-meal-settings']);
            assert(settings);
            for (const label of ['餐點名稱', '日期', '餐次', '自訂餐次名稱']) assert(visibleNodes(form.render()).some(node => node.props.label === label), label);
            assert.equal(form.field('自訂餐次名稱').props.value, '夜班宵夜');
            assert.equal(form.field('日期').props.value, date);
            assert.equal(form.field('日期').props.readOnly, false);
            if (confirmConsumption) assert.equal(form.field('攝取狀態'), undefined);
            else assert.equal(form.field('攝取狀態').props.value, 'planned');
            form.change('攝取數量', '125');
            await form.submit();
            const saved = (await f.repo.get('nutrition_records', row.id))!;
            assert.equal(saved.data.date, date);
            assert.equal(saved.data.status, confirmConsumption ? 'consumed' : 'planned');
            assert.equal(saved.data.name, '晚班餐');
            assert.equal(saved.data.mealSlot, '夜班宵夜');
            assert.equal(saved.data.timezone, 'Asia/Taipei');
            assert.equal(saved.data.note, '保留備註');
            assert.equal(saved.data.calculation.totals.energy.amount, '162.5');
            assert.equal(typeof saved.data.occurredAt, confirmConsumption ? 'string' : 'undefined');
        } finally { form.unmount(); f.repo.close(); }
    });
}


function mountDiary(ctx: any, date: string) {
    const root = globalThis as any, previousWindow = root.window, previousLocation = root.location;
    root.window = { addEventListener() {}, removeEventListener() {} };
    root.location = { hash: '#/nutrition?date=' + date };
    const page = mount(ui.Nutrition, { ctx });
    return { ...page, unmount() { page.unmount(); root.window = previousWindow; root.location = previousLocation; } };
}

for (const batchMeal of [false, true]) {
    test('one-click consumption preserves the saved snapshot and original date' + (batchMeal ? ' with an atomic parent allocation update' : ''), async context => {
        context.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-03T16:35:00Z') });
        const f = await fixture(), date = '2026-10-20';
        let parent: any;
        if (batchMeal) parent = await f.ctx.write('meal_batches', { schemaVersion: 1, name: '兩份餐盒', date, timezone: 'Asia/Taipei', calculation: photoCalculation(), allocations: [
            { id: 'lunch', status: 'planned', date, mealSlot: 'lunch', fraction: { numerator: '1', denominator: '2' } },
            { id: 'dinner', status: 'planned', date, mealSlot: 'dinner', fraction: { numerator: '1', denominator: '2' } },
        ] });
        const calculation = parent ? allocateMealBatch(parent.data).allocations[0].calculation : photoCalculation();
        const row = await f.ctx.write('nutrition_records', { schemaVersion: 1, name: '原餐盒', date, timezone: 'Asia/Taipei', status: 'planned', mealSlot: 'lunch', calculation,
            note: '保留備註', completeness: 'partial', attachmentIds: ['photo'], recognitionId: 'saved-recognition', ...(parent ? { batchId: parent.id, allocationId: 'lunch' } : {}) });
        const original = structuredClone(row.data), pending = (await f.repo.pending()).length, modals: any[] = [], batches: any[] = [];
        f.ctx.modal = (...args: any[]) => modals.push(args);
        const writeBatch = f.ctx.writeBatch;
        f.ctx.writeBatch = async (entries: any[]) => { batches.push(structuredClone(entries)); return writeBatch(entries); };
        const page = mountDiary(f.ctx, date);
        try {
            const button = nodes(page.render()).find(node => node.props.children === '我已吃完');
            await Promise.all([button.props.onClick(), button.props.onClick()]);
            const saved = (await f.repo.get('nutrition_records', row.id))!;
            assert.deepEqual(saved.data, { ...original, status: 'consumed', occurredAt: '2026-10-19T16:35:00.000Z' });
            assert.equal(saved.revision, row.revision + 1);
            assert.equal(modals.length, 0);
            assert.equal((await f.repo.pending()).length, pending + (batchMeal ? 2 : 1));
            assert(!nodes(page.render()).some(node => node.props.children === '我已吃完'));
            if (parent) {
                const updated = (await f.repo.get('meal_batches', parent.id))!;
                assert.equal(batches.length, 1);
                assert.deepEqual(batches[0].map((entry: any) => [entry.kind, entry.entityId, entry.expectedRevision]), [
                    ['nutrition_records', row.id, row.revision], ['meal_batches', parent.id, parent.revision],
                ]);
                assert.deepEqual(updated.data.allocations[0], { ...parent.data.allocations[0], status: 'consumed', consumedAt: saved.data.occurredAt });
                assert.deepEqual(updated.data.allocations[1], parent.data.allocations[1]);
                assert.deepEqual(updated.data.calculation, parent.data.calculation);
            }
            await f.reopen();
            assert.deepEqual((await f.repo.get('nutrition_records', row.id))!.data, saved.data);
        } finally { page.unmount(); f.repo.close(); }
    });
}

test('one-click consumption resumes an existing meal edit without overwriting its saved draft', async () => {
    const f = await fixture(), date = '2026-10-20';
    const row = await f.ctx.write('nutrition_records', { schemaVersion: 1, name: '午餐', date, timezone: 'Asia/Taipei', status: 'planned', mealSlot: 'lunch', calculation: photoCalculation() });
    const form = mount(ui.MealForm, { ctx: f.ctx, row });
    await form.ready(); form.change('攝取數量', '125'); form.change('備註', '午餐吃半份');
    const key = ui.mealDraftKeys(f.ctx.user.id, 'meal', date, row.id).key, modals: any[] = [];
    let draft: any;
    for (let i = 0; i < 40; i++) { draft = await f.repo.meta(key); if (draft?.note === '午餐吃半份') break; await tick(); }
    assert.equal(draft?.items[0].quantity.value, '125'); assert.equal(draft?.note, '午餐吃半份');
    form.unmount();
    f.ctx.modal = (...args: any[]) => modals.push(args);
    const page = mountDiary(f.ctx, date);
    try {
        await nodes(page.render()).find(node => node.props.children === '我已吃完').props.onClick();
        assert.equal(modals.length, 1);
        assert.equal(modals[0][1].type, ui.MealForm);
        assert.equal(modals[0][1].props.confirmConsumption, true);
        assert.deepEqual(await f.repo.meta(key), draft);
        assert.deepEqual((await f.repo.get('nutrition_records', row.id))!.data, row.data);
    } finally { page.unmount(); f.repo.close(); }
});

test('quick consumption reports invalid meals and missing or stale parent batches without changing the meal', async () => {
    for (const failure of ['invalid-meal', 'missing-parent', 'stale-parent']) {
        const f = await fixture(), date = '2026-10-20';
        const parent = failure === 'stale-parent' ? await f.ctx.write('meal_batches', { schemaVersion: 1, name: '餐盒', date, timezone: 'Asia/Taipei', calculation: photoCalculation(), allocations: [
            { id: 'lunch', status: 'planned', date, mealSlot: 'lunch', fraction: { numerator: '1', denominator: '1' } },
        ] }) : undefined;
        const row = await f.ctx.write('nutrition_records', { schemaVersion: 1, name: '待確認餐點', date, timezone: 'Asia/Taipei', status: 'planned', mealSlot: 'lunch', calculation: photoCalculation(),
            ...(failure !== 'invalid-meal' ? { batchId: parent?.id || 'missing', allocationId: 'lunch' } : {}) });
        if (failure === 'invalid-meal') f.ctx.rows = f.ctx.rows.map((value: any) => value.id === row.id ? { ...value, data: { ...value.data, calculation: { ...value.data.calculation, input: { items: [] } } } } : value);
        if (parent) await f.repo.write('meal_batches', { ...parent.data, note: '同時修改' }, parent.id, false, parent.revision);
        const page = mountDiary(f.ctx, date);
        try {
            await nodes(page.render()).find(node => node.props.children === '我已吃完').props.onClick();
            assert.deepEqual((await f.repo.get('nutrition_records', row.id))!.data, row.data, failure);
            assert(nodes(page.render()).some(node => node.props.role === 'alert' && node.props.children), failure);
            assert.equal(f.messages.length, 0);
        } finally { page.unmount(); f.repo.close(); }
    }
});

test('copy confirmation and already-copied notice name the selected destination date in each locale', async () => {
    for (const [locale, label, confirmation, notice] of [
        ['zh-TW', '複製昨天', '複製到 2026-10-20', '沒有可複製的餐點，或 2026-10-20 已建立複本。'],
        ['en', 'Copy yesterday', 'Copy to 2026-10-20', 'No meals to copy, or copies for 2026-10-20 already exist.'],
        ['ja', '昨日をコピー', '2026-10-20 にコピー', 'コピーできる食事がないか、2026-10-20 のコピーは作成済みです。'],
    ]) {
        await ui.ensureLocale(locale); ui.setPresentationPreferences({ locale, timezone: 'Asia/Taipei' });
        const f = await fixture(), date = '2026-10-20', modals: any[] = [];
        await f.ctx.write('nutrition_records', { schemaVersion: 1, name: '前一天午餐', date: '2026-10-19', timezone: 'Asia/Taipei', status: 'consumed', mealSlot: 'lunch', calculation: photoCalculation() });
        f.ctx.modal = (...args: any[]) => modals.push(args);
        const page = mountDiary(f.ctx, date);
        try {
            for (let i = 0; i < 2; i++) {
                nodes(page.render()).find(node => node.props.children === label).props.onClick();
                const button = nodes(modals.at(-1)[1]).find(node => node.props.onClick);
                assert.equal(button.props.children, confirmation);
                await button.props.onClick();
            }
            assert.equal(f.messages.at(-1), notice);
            const copied = (await f.repo.list('nutrition_records')).filter(row => row.data.date === date);
            assert.equal(copied.length, 1); assert.equal(copied[0].data.status, 'planned');
        } finally { page.unmount(); f.repo.close(); ui.setPresentationPreferences({ locale: 'zh-TW', timezone: 'Asia/Taipei' }); }
    }
});

test('reopening a changed meal announces the restored draft in its existing summary and discard restores the saved record', async () => {
    const f = await fixture();
    const originalNote = '原來的餐點備註。Original saved meal. 保存済みの食事。';
    const changedNote = '取消本次輸入。Cancel this draft. この下書きを取り消す。';
    const row = await f.ctx.write('nutrition_records', { schemaVersion: 1, name: 'Meal draft', date: '2026-12-06', timezone: 'UTC', status: 'consumed', mealSlot: 'lunch', note: originalNote, calculation: photoCalculation() });
    let form = mount(ui.MealForm, { ctx: f.ctx, row });
    const restored = () => nodes(nodes(form.render()).find(node => node.props['data-meal-settings'])).find(node => node.props.role === 'status' && node.props.children === '已恢復草稿');
    try {
        await form.ready();
        assert.equal(restored(), undefined);
        form.change('備註', changedNote);
        form.unmount();
        form = mount(ui.MealForm, { ctx: f.ctx, row });
        await form.ready();
        assert.equal(form.field('備註').props.value, changedNote);
        assert(restored(), 'reopening identifies the restored draft inside the existing meal summary');
        assert.deepEqual(await f.repo.get('nutrition_records', row.id), row);
        await nodes(form.render()).find(node => node.type.name === 'DiscardNutritionDraft').props.clear();
        form.unmount();
        form = mount(ui.MealForm, { ctx: f.ctx, row });
        await form.ready();
        assert.equal(form.field('備註').props.value, originalNote);
        assert.equal(restored(), undefined);
        assert.deepEqual(await f.repo.get('nutrition_records', row.id), row);
    } finally { form.unmount(); f.repo.close(); }
});
