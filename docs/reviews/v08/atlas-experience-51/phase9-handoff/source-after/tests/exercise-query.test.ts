import test from 'node:test';
import assert from 'node:assert/strict';
import { exerciseCatalog, emptyExerciseFilter, filterExercises } from '../apps/web/src/lib/exercises.ts';
import type { RecordRow } from '../packages/domain/types.ts';

test('Existing translated aliases support reordered words and dash variants without inventing exercises', () => {
    const exercise: RecordRow = { id: 'rowing', kind: 'exercises', userId: 'owner', revision: 1, createdAt: '2026-12-06T00:00:00Z', updatedAt: '2026-12-06T00:00:00Z', deletedAt: null, data: { name: 'Dumbbell Row', equipment: '啞鈴', primaryMuscles: ['背'], aliases: [] } };
    const before = structuredClone(exercise);
    const catalog = exerciseCatalog([exercise], 'owner');
    for (const query of ['One-arm Dumbbell Row', 'one‑arm dumbbell row', 'row dumbbell one arm', '單手啞鈴划船']) {
        assert(filterExercises(catalog, { ...emptyExerciseFilter, query }).some(row => row.id === exercise.id), query);
    }
    assert.equal(filterExercises(catalog, { ...emptyExerciseFilter, query: 'one-arm barbell row' }).length, 0);
    assert.equal(filterExercises(catalog, { ...emptyExerciseFilter, query: 'One-arm Dumbbell Row', equipment: '槓鈴' }).length, 0);
    assert.deepEqual(exercise, before);
});
