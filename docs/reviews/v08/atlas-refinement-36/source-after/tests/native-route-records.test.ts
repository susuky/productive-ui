import assert from 'node:assert/strict';
import test from 'node:test';
import { nativeRouteRecords, readNativeRouteRecords } from '../apps/web/src/lib/native-route-records.ts';
import { overviewHealthSummary } from '../apps/web/src/lib/daily-health.ts';
import { dailyHrvTrend } from '../apps/web/src/lib/daily-recovery.ts';
import { normalizeSamsungData } from '../connectors/samsung-health-data.ts';
import type { Kind, RecordRow } from '../packages/domain/types.ts';
import { NativeRepository } from '../packages/storage/repository.ts';
import { calculateMealNutrition } from '../packages/domain/nutrition.ts';
import { calculateSupplementIntake } from '../packages/domain/supplements.ts';
import { nutritionSummary } from '../apps/web/src/lib/nutrition.ts';
import { readWellnessRows, scopeWellnessRows } from '../apps/web/src/lib/wellness-scope.ts';
import { wellnessSnapshot } from '../apps/web/src/lib/wellness.ts';
import type { RecordQuery, Repository, ScopedRepositoryView } from '../packages/storage/repository.ts';

const owner = { id: 'owner', timezone: 'Asia/Taipei' };
const row = (kind: Kind, id: string, data: any): RecordRow => ({
    kind, id, data, userId: owner.id, revision: 1, createdAt: '2026-11-01T01:00:00Z', updatedAt: '2026-11-01T01:00:00Z', deletedAt: null,
});
const view = (rows: RecordRow[], version = 'first'): ScopedRepositoryView => ({
    rows, version, pending: 0, privacyGeneration: 0, attachments: { pending: 0, failed: 0, auth: false, retryable: true },
});

test('native Overview reads the shared daily summary without raw signals and bounds custom readings to seven days', async () => {
    const preferences = row('preferences', 'metrics', { key: 'overview_metrics', metrics: ['heart_rate'] });
    const requests: (readonly RecordQuery[])[] = [];
    const repository = { async readScopedView(scopes: readonly RecordQuery[]) { requests.push(scopes); return view([preferences]); } } as Repository;

    const result = await readNativeRouteRecords(repository, nativeRouteRecords('/overview'), [], owner);
    assert.equal(requests.length, 2);
    assert.deepEqual(requests[0].filter(scope => scope.kinds.includes('health')).map(scope => scope.metric), ['night_hrv','hrv','rhr','energy_score','skin_temperature','respiratory_rate','steps','cycle_steps','distance','total_energy_kcal','active_energy_kcal','cycle_energy_kcal','grip_strength','weight','body_fat','waist']);
    assert.deepEqual(requests[1].filter(scope => scope.kinds.includes('sessions')&&scope.active), [{ kinds: ['sessions'], active: true, includeSessionChildren: true }]);
    assert.deepEqual(requests[1].find(scope => scope.kinds.includes('sessions') && scope.from === result.day && scope.to === result.day), { kinds: ['sessions'], from: result.day, to: result.day, includeSessionChildren: true });
    assert.deepEqual(requests[1].filter(scope => scope.kinds.includes('plans')), [{ kinds: ['plans'], scheduled: true, includePlanVersions: true, from: result.day, to: result.day }]);
    const reading = requests[1].find(scope => scope.metric==='heart_rate')!;
    assert.equal(reading.metric, 'heart_rate');
    assert.equal(reading.healthSummary, true);
    assert.equal(Date.parse(reading.to!) - Date.parse(reading.from!), 6 * 86_400_000);
    assert.equal(requests[1].some(scope => scope.kinds.includes('sleep')), true);
    assert.ok(requests[1].filter(scope=>scope.kinds.includes('health')&&!['skin_temperature','respiratory_rate'].includes(scope.metric||'')).every(scope=>scope.healthSummary));
    const night=requests[1].find(scope=>scope.metric==='hrv')!;assert.equal(Date.parse(night.to!)-Date.parse(night.from!),36*86400000);
    assert.ok(requests[0].some(scope=>scope.kinds.includes('activities')&&scope.from&&scope.from<result.day));
    assert.equal(requests[0].filter(scope=>scope.metric==='weight').length,1);
});

test('native Overview keeps the 28-day HRV baseline for a reading at the start of its displayed week', async t => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-01T04:00:00Z') });
    // The watch recorded in UTC. These nights end the next calendar morning in Taipei.
    const dates = ['2026-10-27', '2026-10-28', '2026-10-31', '2026-11-05', '2026-11-10', '2026-11-15', '2026-11-20', '2026-11-24'];
    const records = dates.flatMap((date, index) => {
        const startTime = date + 'T15:00:00Z', endTime = date + 'T23:00:00Z';
        const [normalized] = normalizeSamsungData({ type: 'sleep', uid: date, startTime, endTime,
            timezone: 'UTC', durationSeconds: 8 * 3600, sessions: [{ startTime, endTime, stages: [] }] });
        const sleep = row('sleep', 'sleep-' + date, normalized.data);
        return [sleep, row('health', 'hrv-' + date, {
            provider: 'galaxy_watch', transport: 'galaxy_watch', watchId: 'watch', date,
            metric: 'night_hrv', method: 'night_median_rmssd_v1', unit: 'ms', value: 47 + index,
            measuredAt: endTime, derivedForSleepId: sleep.id, sleepRevision: sleep.revision,
            nightStartAt: sleep.data.startAt, nightEndAt: sleep.data.endAt,
        })];
    });
    const repo = { async readScopedView(scopes: readonly RecordQuery[]) {
        return view(records.filter(record => scopes.some(scope => scope.kinds.includes(record.kind) &&
            (!scope.metric || scope.metric === record.data.metric) && (!scope.from || record.data.date >= scope.from) &&
            (!scope.to || record.data.date <= scope.to))));
    } } as Repository;
    const { day, view: scoped } = await readNativeRouteRecords(repo, nativeRouteRecords('/overview'), [], owner);
    const trend = (rows: RecordRow[]) => {
        const summary = overviewHealthSummary(rows, owner.id, day, owner.timezone);
        return dailyHrvTrend(summary.nights, summary.morningReadings, '2026-11-25', day);
    };
    const web = trend(records), native = trend(scoped.rows);
    assert.equal(day, '2026-12-01');
    assert.deepEqual(web.points.map(({ date, value }) => [date, value]), [['2026-11-25', 54]]);
    assert.equal(Math.round(web.baseline!), 50);
    assert.deepEqual(native, web);
});

test('native editor resolves old session attachments from the same database version', async () => {
    const session = row('sessions', 'old', { status: 'completed' });
    const link = row('media_links', 'reference', { mediaId: 'asset' });
    const asset = row('media_assets', 'asset', {});
    const requests: (readonly RecordQuery[])[] = [];
    const repository = { async readScopedView(scopes: readonly RecordQuery[]) {
        requests.push(scopes);
        return requests.length === 1 ? view([session, link])
            : requests.length === 2 ? view([], 'removed')
            : requests.length === 3 ? view([session, link], 'current')
            : view([asset], 'current');
    } } as Repository;
    const result = await readNativeRouteRecords(repository, nativeRouteRecords('/train?session=old'), [], owner);
    assert.deepEqual(requests[0].at(-1), { kinds: ['sessions'], ids: ['old'], includeSessionChildren: true });
    assert.deepEqual(requests[1], [{ kinds: ['media_assets'], ids: ['asset'] }]);
    assert.equal(result.view.version, 'current');
    assert.deepEqual(result.view.rows, [session, link, asset]);
});

test('Galaxy settings read only recent health summaries instead of full 30/90-day signal histories',async()=>{
    const requests:(readonly RecordQuery[])[]=[];
    const repository={async readScopedView(scopes:readonly RecordQuery[]){requests.push(scopes);return view([]);}} as Repository;
    const result=await readNativeRouteRecords(repository,nativeRouteRecords('/settings/galaxy-watch'),[],owner);
    const health=requests.flat().filter(s=>s.kinds.includes('health'));
    assert.ok(health.length>0);
    assert.ok(health.every(s=>s.healthSummary===true&&s.from&&s.to));
    assert.ok(health.every(s=>Date.parse(s.to!)-Date.parse(s.from!)<=2*86400000));
    assert.equal(nativeRouteRecords('/settings/backup'),'full');
    assert.ok(result);
});


test('native Overview includes the referenced exercise definition for its workout units', async () => {
    const session = row('sessions', 'active', {status:'active'});
    const block = row('blocks', 'block', {sessionId:'active', exerciseId:'press'});
    const set = row('sets', 'set', {sessionId:'active', blockId:'block', exerciseId:'press', weight:20, reps:5, status:'planned'});
    const removed = row('blocks', 'erased', {sessionId:'active', exerciseId:'private', privacyErased:true});
    const exercise = row('exercises', 'press', {name:'啞鈴推舉', trackingMode:'weight_reps', weightUnit:'lb', weightMode:'per_hand'});
    const requests: (readonly RecordQuery[])[] = [];
    const repository = {async readScopedView(scopes: readonly RecordQuery[]) {
        requests.push(scopes);
        return scopes.some(scope => scope.kinds.includes('exercises')) ? view([exercise]) : view([session, block, set, removed]);
    }} as Repository;
    const result = await readNativeRouteRecords(repository, 'overview', [], owner);
    assert.deepEqual(requests[1], [{kinds:['exercises'], ids:['press']}]);
    assert.equal(result.view.rows.find(row => row.id === 'press')?.data.weightUnit, 'lb');
    assert.equal(result.view.rows.find(row => row.id === 'set')?.data.weight, 20);
});


test('native Nutrition excludes 100k heart records while keeping cross-month meals, consumed batch children and target inputs', async () => {
    const calculation = calculateMealNutrition({ items: [{ id: 'ingredient', quantity: { value: '100', unit: 'g' }, food: {
        schemaVersion: 1, name: 'Food', version: '1', foodType: 'ingredient', state: 'raw', basis: { value: '100', unit: 'g' },
        source: { provider: 'private', sourceId: 'food', version: '1' },
        nutrients: [{ id: 'energy', nutrientId: 'energy', value: '200', unit: 'kcal', basis: 'mass', status: 'label' }],
    } }] });
    const supplement = calculateSupplementIntake({ schemaVersion: 1, name: 'Supplement', version: '1', productType: 'supplement',
        serving: { amount: '1', unit: 'serving' }, source: { provider: 'private', sourceId: 'supplement', version: '1' },
        nutrients: [{ id: 'energy', nutrientId: 'energy', value: '200', unit: 'kcal', basis: 'mass', status: 'label' }],
    }, { amount: '1', unit: 'serving' });
    const meal = { status: 'consumed', date: '2026-10-31', timezone: 'UTC', mealSlot: 'lunch', calculation };
    const records = [
        row('preferences', 'display', { key: 'display', timezone: 'UTC' }),
        row('foods', 'food', calculation.input.items[0].food),
        row('recipes', 'recipe', { ingredients: calculation.input.items }),
        row('meal_batches', 'batch', { date: '2026-10-31', allocations: [{ id: 'portion' }], calculation }),
        row('nutrition_records', 'consumed-portion', { ...meal, batchId: 'batch', allocationId: 'portion' }),
        row('nutrition_records', 'yesterday', { ...meal, date: '2026-11-29' }),
        row('nutrition_records', 'today', { ...meal, date: '2026-11-30' }),
        row('body_journal', 'food-complete', { date: '2026-11-30', nutritionComplete: true, energy: 8, note: 'Keep the daily answers' }),
        row('meal_recognitions', 'old-recognition', { status: 'superseded' }),
        row('meal_recognitions', 'recognition', { supersedesRecognitionId: 'old-recognition', attachmentIds: ['photo'] }),
        row('nutrition_targets', 'target', { validFrom: '2026-10-01', period: 'week', history: [{ validFrom: '2026-09-01', validTo: '2026-09-30' }] }),
        row('supplement_intakes', 'supplement', { ...meal, status: 'taken', date: '2026-11-30', calculation: supplement }),
        row('sessions', 'old-workout', { date: '2026-10-31', status: 'completed' }),
        row('media_links', 'photo-link', { targetKind: 'nutrition_records', targetId: 'consumed-portion', mediaId: 'photo' }),
        row('health', 'old-weight', { metric: 'weight', unit: 'kg', weightKg: 70, date: '2024-01-01' }),
    ];
    const noise = Array.from({ length: 100_000 }, (_, index) => row('health', 'heart-' + index,
        { metric: 'heart_rate', date: '2026-10-01', samples: [{ bpm: 60, time: '2026-10-01T12:00:00Z' }] }));
    noise.push(row('sets', 'old-set', { sessionId: 'old-workout' }), row('blocks', 'old-block', { sessionId: 'old-workout' }));
    let version = 'first', pending = 8;
    const requests: RecordQuery[][] = [];
    const repo = new NativeRepository({ async repository(args: any) {
        if (args.action === 'readSummary') {
            if (args.viewVersion !== version) throw Error('LOCAL_VIEW_CHANGED');
            assert.equal(args.allMedia, true);
            return { result: { pending, privacyGeneration: 0, attachments: view([]).attachments } };
        }
        assert.equal(args.action, 'readViewPage');
        assert.ok(args.scopes, 'every refresh must stay scoped');
        requests.push(args.scopes);
        const rows = [...noise, ...records].filter(record => args.scopes.some((scope: RecordQuery) =>
            scope.kinds.includes(record.kind) && (!scope.metric || record.data.metric === scope.metric) &&
            (!scope.from || record.data.date >= scope.from) && (!scope.to || record.data.date <= scope.to)));
        return { result: { rows, viewVersion: version, nextCursor: null } };
    } }, owner.id, 'device');
    const key = nativeRouteRecords('/nutrition?date=2026-11-30');
    assert.equal(key, 'nutrition');
    const result = await readNativeRouteRecords(repo, key, [], owner);
    assert.deepEqual(result.view.rows, records);
    assert.equal(result.view.pending, 8);
    assert.equal(result.view.rows.find(record => record.id === 'food-complete')?.data.nutritionComplete, true);
    assert.equal(nutritionSummary(result.view.rows, '2026-10-31', '2026-10-31', 'food').totals.energy.amount, '200');
    assert.equal(nutritionSummary(result.view.rows, '2026-11-29', '2026-11-30', 'combined').totals.energy.amount, '600');
    assert.equal(result.view.rows.find(record => record.id === 'old-weight')?.data.weightKg, 70);
    assert.deepEqual(result.view.rows.find(record => record.id === 'consumed-portion')?.data.calculation, calculation);
    for (const route of ['/nutrition?date=2026-10-31', '/nutrition?tab=recipes', '/nutrition?tab=targets', '/nutrition?kind=nutrition_records&record=consumed-portion']) {
        const historical = await readNativeRouteRecords(repo, nativeRouteRecords(route), result.view.rows, owner);
        assert.deepEqual(historical.view.rows, records);
    }
    assert.equal(requests.length, 1, 'date navigation reuses the complete nutrition history');
    records.push(row('nutrition_records', 'synced-meal', { ...meal, date: '2026-11-30' }));
    const journal = records.find(record => record.id === 'food-complete')!;
    journal.data.nutritionComplete = false; journal.revision++;
    version = 'synced'; pending = 3;
    const synced = await readNativeRouteRecords(repo, key, result.view.rows, owner);
    assert.equal(synced.view.pending, 3);
    assert.equal(synced.view.rows.find(record => record.id === 'food-complete')?.data.nutritionComplete, false);
    assert.equal(synced.view.rows.find(record => record.id === 'food-complete')?.data.energy, 8);
    assert.equal(synced.view.rows.length, records.length);
    assert.equal(nutritionSummary(synced.view.rows, '2026-11-30', '2026-11-30', 'food').totals.energy.amount, '400');
    assert.equal(requests.length, 2);
    assert.ok(requests.every(scopes => scopes.filter(scope => scope.kinds.includes('health')).every(scope => scope.metric === 'weight')));
});

test('Nutrition daily energy reads the selected date and updated activity independently from its route records', async () => {
    let version = 'first';
    const records = [
        row('health', 'old-total', { metric: 'total_energy_kcal', value: 2100, unit: 'kcal', date: '2026-10-31', provider: 'samsung_health_data', dailyTotal: true }),
        row('health', 'new-total', { metric: 'total_energy_kcal', value: 2500, unit: 'kcal', date: '2026-11-30', provider: 'samsung_health_data', dailyTotal: true }),
    ];
    const repo = { async readScopedView(scopes: readonly RecordQuery[]) {
        return view(records.filter(record => scopes.some(scope => scope.kinds.includes(record.kind) &&
            (!scope.metric || scope.metric === record.data.metric) && (!scope.from || record.data.date >= scope.from) &&
            (!scope.to || record.data.date <= scope.to))), version);
    } } as Repository;
    const energy = async (day: string) => {
        const result = await readWellnessRows(repo, day, 'today', 'UTC', false);
        return wellnessSnapshot(scopeWellnessRows(result.rows, day, 'today', 'UTC', false), day, 'UTC', 'today').energy.totalKcal;
    };
    assert.equal((await readNativeRouteRecords(repo, 'nutrition', [], owner)).view.rows.length, 0);
    assert.equal(await energy('2026-11-30'), 2500);
    assert.equal(await energy('2026-10-31'), 2100);
    records[1].data.value = 2600; version = 'synced';
    assert.equal(await energy('2026-11-30'), 2600);
});
