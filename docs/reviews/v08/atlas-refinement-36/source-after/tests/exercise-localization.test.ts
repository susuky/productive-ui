import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISE_DATASET } from '../packages/domain/exercise-dataset.ts';
import { COMMON_EXERCISES } from '../packages/domain/exercise-catalog.ts';
import type { RecordRow } from '../packages/domain/types.ts';
import { exerciseName, exerciseSearchNames, exerciseSearchText, normalizeExerciseSearch } from '../apps/web/src/lib/exercise-names.ts';
import { datasetExerciseNames, extraExerciseNames } from '../apps/web/src/lib/translations/exercise-names.ts';
import { exerciseCatalog, emptyExerciseFilter, filterExercises } from '../apps/web/src/lib/exercises.ts';
import { journalSearchIndex } from '../apps/web/src/lib/journal-search.ts';
import { journalReadingIndex, journalSessionContent, journalReadingView } from '../apps/web/src/lib/journal-reading.ts';
import { getPreferences, setPresentationPreferences } from '../apps/web/src/lib/preferences.ts';
import { displayAnalysisSeries, displayValue, sessionDisplayName } from '../apps/web/src/lib/presentation.ts';

const row = (kind: RecordRow['kind'], id: string, data: Record<string, any>): RecordRow => ({ kind, id, userId: 'owner', revision: 1, createdAt: '2026-10-19T00:00:00Z', updatedAt: '2026-10-19T00:00:00Z', deletedAt: null, data });
function withLocale(locale: 'zh-TW' | 'en' | 'ja', run: () => void) {
    const previous = getPreferences();
    try { setPresentationPreferences({ ...previous, locale }); run(); }
    finally { setPresentationPreferences(previous); }
}

test('the entire pinned exercise catalog has Traditional Chinese and Japanese display names', () => {
    assert.deepEqual(Object.keys(datasetExerciseNames).sort(), EXERCISE_DATASET.map(item => item.id).sort());
    for (const exercise of COMMON_EXERCISES) {
        assert.match(exerciseName(exercise.data.name, 'zh-TW'), /[\u3400-\u9fff]/u, exercise.data.name);
        assert.match(exerciseName(exercise.data.name, 'ja'), /[\u3040-\u30ff\u3400-\u9fff]/u, exercise.data.name);
    }
    for (const [en, zh, ja] of extraExerciseNames) {
        assert(en.trim() && zh.trim() && ja.trim());
        assert(!/[\u0000-\u001f]/u.test(zh + ja), en);
    }
});

test('display follows the current locale while unknown custom names and stored snapshots stay intact', () => {
    const record = Object.freeze({ name: 'Pin Squat', nameSnapshot: 'Larsen Press', custom: '星期三的自訂動作 α' });
    for (const [locale, expected] of [['zh-TW', '架上深蹲'], ['en', 'Pin Squat'], ['ja', 'ピンスクワット']] as const) {
        withLocale(locale, () => {
            assert.equal(exerciseName(record.name), expected);
            assert.equal(exerciseName(record.custom), record.custom);
        });
    }
    assert.equal(record.nameSnapshot, 'Larsen Press');
    assert.equal(exerciseName(undefined), '');
    assert.equal(exerciseName('ＳＱＵＡＴ', 'zh-TW'), '深蹲');
    assert.equal(exerciseName('Sumo Deadlift with Band Resistance', 'zh-TW'), '相撲硬舉加彈力帶阻力');
    assert.equal(exerciseName('Single Leg Sled Leg Press', 'zh-TW'), '單腿器械腿推');
});

test('broad aliases cannot erase canonical seated, full-range or grip variants', () => {
    assert.equal(exerciseName('barbell seated overhead press', 'zh-TW'), '槓鈴坐姿過頭推舉');
    assert.equal(exerciseName('barbell seated overhead press', 'en'), 'barbell seated overhead press');
    assert.equal(exerciseName('barbell full squat', 'zh-TW'), '槓鈴全程深蹲');
    assert.equal(exerciseName('cable standing row (v-bar)', 'zh-TW'), '滑輪站姿划船（V型握把）');
    assert(exerciseSearchNames('barbell bench press').includes('バーベルベンチプレス'));
    assert(exerciseSearchNames('Bench Press').includes('バーベルベンチプレス'));
});

test('catalog search finds the same exercise in three languages and keeps original data and custom aliases', () => {
    const bench = row('exercises', 'bench', { name: 'Bench Press', aliases: ['press de banca'], trackingMode: 'weight_reps', weightMode: 'total' });
    const pin = row('exercises', 'pin', { name: 'Pin Squat', aliases: [], trackingMode: 'weight_reps', weightMode: 'total' });
    const original = structuredClone([bench, pin]);
    const catalog = exerciseCatalog([bench, pin], 'owner');
    for (const locale of ['zh-TW', 'en', 'ja'] as const) withLocale(locale, () => {
        for (const query of ['臥推', 'ＢＥＮＣＨ ＰＲＥＳＳ', 'ベンチプレス', 'バーベルベンチプレス', 'press de banca']) {
            assert.deepEqual(filterExercises(catalog, { ...emptyExerciseFilter, query }).map(item => item.id), ['bench'], locale + ': ' + query);
        }
        for (const query of ['架上深蹲', 'Pin Squat', 'ピンスクワット']) {
            assert.deepEqual(filterExercises(catalog, { ...emptyExerciseFilter, query }).map(item => item.id), ['pin'], locale + ': ' + query);
        }
    });
    assert.deepEqual([bench, pin], original);
});

test('journal and reader search include localized historical names even after the exercise definition is removed', () => {
    const session = row('sessions', 'session', { date: '2026-10-19', status: 'completed', name: 'Evening' });
    const block = row('blocks', 'block', { sessionId: session.id, exerciseId: 'removed', nameSnapshot: 'Larsen Press', position: 0 });
    const set = row('sets', 'set', { sessionId: session.id, blockId: block.id, exerciseId: 'removed', weight: 80, reps: 5, status: 'completed' });
    const rows = [session, block, set], original = structuredClone(rows), search = journalSearchIndex(rows);
    const index = journalReadingIndex(rows, 'owner');
    for (const query of ['拉森臥推', 'larsen press', 'ラーセンプレス']) {
        assert(search.get(session.id)!.includes(query));
        const view = journalReadingView({ query }, { view: 'range', from: '2026-10-01', to: '2026-10-31', anchor: '2026-10-19', compareFrom: '', compareTo: '', query: '', exercise: '', equipment: '', family: '', health: false, cycle: '' });
        assert.equal(journalSessionContent(index, session, view).matches, true, query);
    }
    assert.deepEqual(rows, original);
});

test('automatic workout titles and analysis labels follow locale while manual names stay verbatim', () => {
    const auto = { name: 'Squat 訓練', nameMode: 'auto' }, manual = { ...auto, nameMode: 'manual' };
    const labels = { 'zh-TW': '深蹲 訓練', en: 'Squat workout', ja: 'スクワットのトレーニング' };
    for (const locale of ['zh-TW', 'en', 'ja'] as const) withLocale(locale, () => {
        assert.equal(sessionDisplayName(auto), labels[locale]);
        assert.equal(sessionDisplayName(manual), 'Squat 訓練');
        assert.equal(displayValue('Bench Press', 'nameSnapshot', { exerciseId: 'bench' }), exerciseName('Bench Press'));
        assert.equal(displayValue('Bench Press', 'nameSnapshot', { productId: 'custom' }), 'Bench Press');
        assert.equal(displayAnalysisSeries({ name: 'Bench Press', points: [] }, 'A04').name, exerciseName('Bench Press'));
    });
    assert.equal(auto.name, 'Squat 訓練');
});


test('analysis search normalizes complete hyphenated names and NFKC queries identically to its index', () => {
    for (const name of ['3/4 sit-up', 'arms overhead full sit-up (male)', 'assisted parallel close grip pull-up']) {
        assert(EXERCISE_DATASET.some(exercise => exercise.name === name), name);
        const indexed = exerciseSearchText([name]);
        for (const query of [name, name.toUpperCase(), name.replaceAll('-', '_'), name.replaceAll('-', '—')]) {
            assert(indexed.includes(normalizeExerciseSearch(query)), query);
        }
    }
    assert.equal(normalizeExerciseSearch('  ＢＥＮＣＨ＿ＰＲＥＳＳ  '), 'bench press');
    assert.equal(normalizeExerciseSearch('Bench Press'), 'bench press');
});

test('property CATALOG-01: every published exercise remains searchable by its localized names without changing canonical identity',()=>{
    for(const item of EXERCISE_DATASET){
        const record=row('exercises','catalog-'+item.id,{name:item.name,trackingMode:'weight_reps',weightMode:'total'}),before=structuredClone(record),catalog=exerciseCatalog([record],'owner');
        for(const locale of ['zh-TW','en','ja']as const)withLocale(locale,()=>{
            const display=exerciseName(item.name,locale);
            for(const query of [display,item.name,item.name.toUpperCase()])assert.ok(filterExercises(catalog,{...emptyExerciseFilter,query}).some(x=>x.id===record.id),item.id+' '+locale+' '+query);
            assert.deepEqual(record,before);
        });
    }
});

test('Back Squat resolves the existing barbell squat identity without rewriting saved aliases', () => {
    const squat = row('exercises', 'original-squat', { name: 'Barbell Squat', aliases: ['Squat', '槓鈴深蹲', '深蹲', 'barbell full squat'], catalogKey: 'squat', source: 'catalog', trackingMode: 'weight_reps', weightMode: 'total' });
    const original = structuredClone(squat);
    const catalog = exerciseCatalog([squat], 'owner', undefined, true);
    for (const query of ['Back Squat', 'Barbell Back Squat', 'Squat', '槓鈴深蹲']) {
        const matches = filterExercises(catalog, { ...emptyExerciseFilter, query });
        assert(matches.some(item => item.id === squat.id), query);
        assert.equal(matches.filter(item => item.data.catalogKey === 'squat').length, 1, query);
    }
    assert.deepEqual(squat, original);
    assert(filterExercises(exerciseCatalog([], 'owner', undefined, true), { ...emptyExerciseFilter, query: 'Back Squat' }).some(item => item.data.catalogKey === 'squat'));
});
