import type { RecordRow } from './types.ts';
import { round, stableJson } from './types.ts';
import { readableExerciseDefinitions } from './exercise-settings.ts';
import { trainingPerformanceData } from './exercise-performance.ts';

const dayMs = 86400000;
const shift = (day: string, count: number) => new Date(Date.parse(day) + count * dayMs).toISOString().slice(0, 10);
const validDay = (day: unknown): day is string => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
const numeric = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const positive = (value: unknown): value is number => numeric(value) && value > 0;
const effort = (data: Record<string, any>) => numeric(data.effort) ? data.effortScale === 'RPE' ? data.effort : data.effortScale === 'RIR' ? 10 - data.effort : null : null;

export function recordedSet(data: Record<string, any>) {
    const hasEffort = numeric(data.effort) && data.effort <= 10 && (data.effortScale === 'RIR' ? data.effort >= 0 : data.effortScale === 'RPE' && data.effort >= 1);
    return ['completed', 'partial'].includes(data.status) && (['reps', 'seconds', 'meters'].some(key => positive(data[key])) || hasEffort);
}
export function externalTrainingVolume(data: Record<string, any>, exercise: Record<string, any> = {}) {
    const mode = data.trackingMode || exercise.trackingMode || 'weight_reps';
    const loadMode = data.weightMode || exercise.weightMode || 'total';
    return recordedSet(data) && mode === 'weight_reps' && ['total', 'per_hand', 'per_side', 'added', 'machine', 'asymmetric_pair'].includes(loadMode) && positive(data.weight) && positive(data.reps) ? data.weight * data.reps : 0;
}
interface Sample { setId: string; sessionId: string; date: string; weight: number; reps: number; rpe: number | null; mode: string; name: string; exerciseId: string; condition: string; start: number | null }
export interface TrainingComparison { exerciseId: string; name: string; current: Sample; previous: Sample; kind: 'load' | 'reps' | 'rpe' | 'same'; delta: number }

export function buildTrainingReview(rows: readonly RecordRow[], userId: string, from: string, to: string, weekStartsOn = 1, filters: { exerciseId?: string; family?: string; movementPattern?: string } = {}) {
    if (!validDay(from) || !validDay(to) || from > to) throw new RangeError('Invalid training review range');
    const all = rows.filter(row => row.userId === userId && !row.data.privacyErased && !row.data.contextPurged && !row.data.tombstone);
    const definitions = readableExerciseDefinitions(all as RecordRow[], userId);
    const own = all.filter(row => !row.deletedAt || row.kind === 'exercises' && definitions.has(row.id));
    const exercises = new Map(own.filter(row => row.kind === 'exercises').map(row => [row.id, row]));
    const sessions = new Map(own.filter(row => row.kind === 'sessions' && row.data.status !== 'skipped' && validDay(row.data.date) && row.data.date <= to).map(row => [row.id, row]));
    const blocks = new Map(own.filter(row => row.kind === 'blocks').map(row => [row.id, row]));
    const sets = own.filter(row => row.kind === 'sets' && sessions.has(row.data.sessionId) && (!filters.exerciseId || row.data.exerciseId === filters.exerciseId) && (!filters.family || exercises.get(row.data.exerciseId)?.data.family === filters.family) && (!filters.movementPattern || exercises.get(row.data.exerciseId)?.data.movementPattern === filters.movementPattern));
    const actual = sets.filter(row => recordedSet(row.data));
    const current = actual.filter(row => sessions.get(row.data.sessionId)!.data.date >= from);
    const span = Math.round((Date.parse(to) - Date.parse(from)) / dayMs) + 1, previousFrom = shift(from, -span), previousTo = shift(from, -1);
    const previous = actual.filter(row => { const date = sessions.get(row.data.sessionId)!.data.date; return date >= previousFrom && date <= previousTo; });
    const totals = (values: RecordRow[]) => {
        const volumes = values.map(row => trainingPerformanceData(exercises.get(row.data.exerciseId)?.data || {}, blocks.get(row.data.blockId)?.data, row.data))
            .filter(data => (data.trackingMode || 'weight_reps') === 'weight_reps' && ['total', 'per_hand', 'per_side', 'added', 'machine', 'asymmetric_pair'].includes(data.weightMode || 'total') && numeric(data.weight) && data.weight >= 0 && positive(data.reps))
            .map(data => externalTrainingVolume(data));
        return {
            days: new Set(values.map(row => sessions.get(row.data.sessionId)!.data.date)).size,
            sessions: new Set(values.map(row => row.data.sessionId)).size,
            sets: values.length,
            volume: volumes.length ? round(volumes.reduce((sum, value) => sum + value, 0)) : null,
        };
    };
    const starts = Number.isSafeInteger(weekStartsOn) && weekStartsOn >= 0 && weekStartsOn < 7 ? weekStartsOn : 1;
    const first = shift(from, -((new Date(from + 'T00:00:00Z').getUTCDay() - starts + 7) % 7));
    const weekly: Array<{ from: string; to: string; days: string[]; sets: number; volume: number | null; sessions: number }> = [];
    for (let cursor = first; cursor <= to; cursor = shift(cursor, 7)) {
        const end = shift(cursor, 6), lo = cursor < from ? from : cursor, hi = end > to ? to : end;
        const values = current.filter(row => { const date = sessions.get(row.data.sessionId)!.data.date; return date >= lo && date <= hi; });
        const count = totals(values);
        weekly.push({ from: cursor, to: end, days: [...new Set(values.map(row => sessions.get(row.data.sessionId)!.data.date))].sort(), sets: count.sets, volume: count.volume, sessions: count.sessions });
    }
    const prescribed = sets.filter(row => sessions.get(row.data.sessionId)!.data.date >= from && row.data.plannedSnapshot && ['weight', 'reps', 'seconds', 'meters'].some(key => numeric(row.data.plannedSnapshot[key])));
    const achieved = prescribed.filter(row => row.data.status === 'completed' && recordedSet(row.data) && ['weight', 'reps', 'seconds', 'meters'].every(key => !numeric(row.data.plannedSnapshot[key]) || numeric(row.data[key]) && row.data[key] >= row.data.plannedSnapshot[key])).length;

    const groups = new Map<string, Sample[]>();
    for (const row of actual) {
        const data = row.data, exercise = exercises.get(data.exerciseId), block = blocks.get(data.blockId), session = sessions.get(data.sessionId)!;
        if (!exercise || data.status !== 'completed' || data.setKind === 'warmup' || !positive(data.reps)) continue;
        const inherited = trainingPerformanceData(exercise.data, block?.data, data);
        if (!['weight_reps', 'bodyweight_reps'].includes(inherited.trackingMode || 'weight_reps')) continue;
        const weight = inherited.trackingMode === 'bodyweight_reps' && data.weight == null ? 0 : data.weight;
        if (inherited.weightMode === 'asymmetric_pair' || !numeric(weight) || inherited.trackingMode !== 'bodyweight_reps' && (weight < 0 || inherited.weightMode === 'assistance')) continue;
        const condition = stableJson([exercise.id, session.data.intent || 'training', data.setKind === 'test' ? 'test' : 'work', inherited.trackingMode, inherited.weightMode, inherited.side || 'both', inherited.variation || '', inherited.rom || '', inherited.tempo || '', inherited.pauseSeconds || 0, inherited.equipment || '', [...(inherited.gear || [])].sort()]);
        const timestamp = Date.parse(session.data.startAt);
        const values = groups.get(condition) || [];
        values.push({ setId: row.id, sessionId: session.id, date: session.data.date, weight, reps: data.reps, rpe: effort(data), mode: inherited.trackingMode, name: exercise.data.name, exerciseId: exercise.id, condition, start: Number.isFinite(timestamp) ? timestamp : null });
        groups.set(condition, values);
    }
    const comparisons: TrainingComparison[] = [];
    for (const values of groups.values()) {
        values.sort((a, b) => b.date.localeCompare(a.date) || (b.start || 0) - (a.start || 0) || b.weight - a.weight || b.reps - a.reps || a.setId.localeCompare(b.setId));
        const latest = values[0];
        if (latest.date < from) continue;
        const sameDaySessions = new Map(values.filter(item => item.date === latest.date).map(item => [item.sessionId, item.start]));
        if (sameDaySessions.size > 1 && ([...sameDaySessions.values()].some(value => value == null) || new Set(sameDaySessions.values()).size !== sameDaySessions.size)) continue;
        const past = values.filter(item => item.date < latest.date || item.sessionId !== latest.sessionId && latest.start != null && item.start != null && item.start < latest.start);
        if (!past.length) continue;
        const last = past[0], lastDaySessions = new Map(past.filter(item => item.date === last.date).map(item => [item.sessionId, item.start]));
        if (lastDaySessions.size > 1 && ([...lastDaySessions.values()].some(value => value == null) || new Set(lastDaySessions.values()).size !== lastDaySessions.size)) continue;
        // Compare the heaviest working set from each session. Looking through
        // lighter sets for a convenient rep match can mistake a ramp-up for progress.
        const exact = latest.reps === last.reps && latest.weight === last.weight;
        if (!exact && latest.reps !== last.reps && latest.weight !== last.weight) continue;
        const kind = exact ? latest.rpe != null && last.rpe != null && latest.rpe !== last.rpe ? 'rpe' : 'same' : latest.reps === last.reps ? 'load' : 'reps';
        const delta = kind === 'load' ? latest.weight - last.weight : kind === 'reps' ? latest.reps - last.reps : kind === 'rpe' ? last.rpe! - latest.rpe! : 0;
        comparisons.push({ exerciseId: latest.exerciseId, name: latest.name, current: latest, previous: last, kind, delta: round(delta) });
    }
    const unique = new Map<string, TrainingComparison>();
    for (const item of comparisons.sort((a, b) => b.current.date.localeCompare(a.current.date) || a.name.localeCompare(b.name))) if (!unique.has(item.exerciseId)) unique.set(item.exerciseId, item);
    return { from, to, previousFrom, previousTo, current: totals(current), previous: totals(previous), weekly, comparisons: [...unique.values()], prescribed: prescribed.length, achieved };
}
