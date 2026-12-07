import type { RecordRow } from './types.ts';
import type { HandWeights } from './hand-weights.ts';
import { round } from './types.ts';
import { exerciseMetrics, isBodyweightMode, readableExerciseDefinitions } from './exercise-settings.ts';
import { estimated1RM } from './strength.ts';
import { athleteProfile, strengthCalculation, type OneRmFormula } from './athlete-progress.ts';
import { externalTrainingVolume, recordedSet } from './training-review.ts';
import { trainingPerformanceData } from './exercise-performance.ts';

export type ExerciseAnalysisMetric = 'estimated_1rm' | 'max_weight' | 'max_reps' | 'total_reps' | 'volume' | 'max_time' | 'total_time' | 'total_distance';
export type ExerciseAnalysisMetrics = Record<ExerciseAnalysisMetric, number | null>;
export interface ExerciseAnalysisSet {
    setId: string; blockId: string; weightKg: number | null; reps: number | null; seconds: number | null; meters: number | null;
    trackingMode: string; weightMode: string; side: string; setKind: string; status: string; note: string; estimated1rmKg: number | null;
    effort: number | null; effortScale: string | null; handWeights: HandWeights | null;
}
export interface ExerciseAnalysisSession {
    sessionId: string; date: string; name: string; sets: ExerciseAnalysisSet[]; metrics: ExerciseAnalysisMetrics;
}
export interface ExerciseAnalysisPoint { date: string; sessionIds: string[]; metrics: ExerciseAnalysisMetrics; }
export interface ExerciseAnalysisExercise {
    exerciseId: string; name: string; trackingMode: string; weightMode: string;
    summary: { metrics: ExerciseAnalysisMetrics; sessionCount: number; days: number; setCount: number; firstDate: string | null; lastDate: string | null };
    sessions: ExerciseAnalysisSession[]; points: ExerciseAnalysisPoint[];
}
const validDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const numeric = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const positive = (value: unknown): value is number => numeric(value) && value > 0;
const sessionTime = (row: RecordRow): number => {
    const start = typeof row.data.startAt === 'string' ? Date.parse(row.data.startAt) : NaN;
    return Number.isFinite(start) ? start : Date.parse(row.createdAt) || 0;
};
const maximum = (values: Array<number | null>): number | null => { const present = values.filter((value): value is number => value !== null); return present.length ? Math.max(...present) : null; };
const sum = (values: Array<number | null>): number | null => { const present = values.filter((value): value is number => value !== null); return present.length ? round(present.reduce((total, value) => total + value, 0), 3) : null; };

function setMetrics(sets: ExerciseAnalysisSet[]): ExerciseAnalysisMetrics {
    const work = sets.filter(set => set.status === 'completed' && set.setKind !== 'warmup');
    const volume = sets.map(set => {
        const weightedReps = set.trackingMode === 'weight_reps' && ['total', 'per_hand', 'per_side', 'added', 'machine', 'asymmetric_pair'].includes(set.weightMode);
        return weightedReps && set.weightKg !== null && set.weightKg >= 0 && set.reps !== null
            ? externalTrainingVolume({ status: set.status, trackingMode: set.trackingMode, weightMode: set.weightMode, weight: set.weightKg, reps: set.reps }) : null;
    });
    return {
        estimated_1rm: maximum(work.map(set => set.estimated1rmKg)),
        max_weight: maximum(work.filter(set => set.weightMode !== 'asymmetric_pair').map(set => set.weightKg)),
        max_reps: maximum(work.map(set => set.reps)),
        total_reps: sum(sets.map(set => set.reps)), volume: sum(volume),
        max_time: maximum(work.map(set => set.seconds)), total_time: sum(sets.map(set => set.seconds)), total_distance: sum(sets.map(set => set.meters)),
    };
}

/** Persisted loads stay in kg and retain each-hand/each-side and signed assistance meaning. */
export function buildExerciseAnalysis(rows: readonly RecordRow[], userId: string, options: { from: string; to: string; exerciseIds?: string[]; formula?: OneRmFormula }) {
    if (!validDate(options.from) || !validDate(options.to) || options.from > options.to) throw new RangeError('Invalid exercise analysis range');
    if (options.formula !== undefined && !['brzycki', 'epley'].includes(options.formula)) throw new RangeError('Invalid one-rep max formula');
    const formula = options.formula ?? strengthCalculation(athleteProfile(rows as RecordRow[], userId)).oneRmFormula;
    const eligible = rows.filter(row => userId && row.userId === userId && !row.data.privacyErased && !row.data.contextPurged && !row.data.erasureRevision && !row.data.tombstone);
    const definitions = readableExerciseDefinitions(eligible, userId);
    const own = eligible.filter(row => !row.deletedAt || row.kind === 'exercises' && definitions.has(row.id));
    const byId = new Map(own.map(row => [row.id, row]));
    const selected = options.exerciseIds ? new Set(options.exerciseIds) : null;
    const grouped = new Map<string, Map<string, { session: RecordRow; sets: RecordRow[] }>>();
    for (const row of own) {
        if (row.kind !== 'sets' || !recordedSet(row.data) || selected && !selected.has(row.data.exerciseId)) continue;
        const { sessionId, blockId, exerciseId } = row.data;
        const session = byId.get(sessionId), block = byId.get(blockId), exercise = byId.get(exerciseId);
        if (session?.kind !== 'sessions' || block?.kind !== 'blocks' || exercise?.kind !== 'exercises' || block.data.sessionId !== sessionId || block.data.exerciseId !== exerciseId || session.data.status === 'skipped' || !validDate(session.data.date) || session.data.date < options.from || session.data.date > options.to) continue;
        const sessions = grouped.get(exerciseId) ?? new Map();
        const entry = sessions.get(sessionId) ?? { session, sets: [] };
        entry.sets.push(row); sessions.set(sessionId, entry); grouped.set(exerciseId, sessions);
    }
    const exerciseIds = selected ? [...selected].filter(id => definitions.has(id)) : [...grouped.keys()];
    const exercises: ExerciseAnalysisExercise[] = exerciseIds.map(exerciseId => {
        const exercise = definitions.get(exerciseId)!;
        const sessions: ExerciseAnalysisSession[] = [...(grouped.get(exerciseId)?.values() ?? [])].map(entry => {
            const sets: ExerciseAnalysisSet[] = entry.sets.sort((a, b) => (byId.get(a.data.blockId)?.data.position ?? 0) - (byId.get(b.data.blockId)?.data.position ?? 0) || (a.data.position ?? 0) - (b.data.position ?? 0) || a.id.localeCompare(b.id)).map(row => {
                const block = byId.get(row.data.blockId)!;
                const data = trainingPerformanceData(exercise.data, block.data, row.data);
                const trackingMode = data.trackingMode || 'weight_reps', weightMode = data.weightMode || 'total', fields = exerciseMetrics(trackingMode);
                const bodyweight = isBodyweightMode(trackingMode) || ['bodyweight', 'assistance'].includes(weightMode);
                const performedMovement = fields.some(key => key !== 'weight' && positive(row.data[key]));
                const weightKg = fields.includes('weight') && (numeric(row.data.weight) && (bodyweight || row.data.weight >= 0) || bodyweight && performedMovement && row.data.weight == null) ? row.data.weight ?? 0 : null;
                const reps = fields.includes('reps') && Number.isSafeInteger(row.data.reps) && row.data.reps > 0 ? row.data.reps : null;
                const seconds = fields.includes('seconds') && positive(row.data.seconds) ? row.data.seconds : null;
                const meters = fields.includes('meters') && positive(row.data.meters) ? row.data.meters : null;
                const estimated = trackingMode === 'weight_reps' && weightMode !== 'asymmetric_pair' && !bodyweight && positive(weightKg) && reps !== null ? estimated1RM(weightKg, reps, formula)?.valueKg ?? null : null;
                return { setId: row.id, blockId: block.id, weightKg, reps, seconds, meters, trackingMode, weightMode, handWeights: row.data.handWeights ? { ...row.data.handWeights } : null, side: data.side || 'both', setKind: data.setKind || 'work', status: row.data.status, note: row.data.note || '', estimated1rmKg: estimated, effort: numeric(row.data.effort) ? row.data.effort : null, effortScale: row.data.effortScale || null };
            }).filter(set => set.reps !== null || set.seconds !== null || set.meters !== null || set.effort !== null);
            return { sessionId: entry.session.id, date: entry.session.data.date, name: entry.session.data.name || '', sets, metrics: setMetrics(sets) };
        }).filter(session => session.sets.length).sort((a, b) => b.date.localeCompare(a.date) || sessionTime(byId.get(b.sessionId)!) - sessionTime(byId.get(a.sessionId)!) || byId.get(b.sessionId)!.createdAt.localeCompare(byId.get(a.sessionId)!.createdAt) || a.sessionId.localeCompare(b.sessionId));
        const dates = [...new Set(sessions.map(session => session.date))].sort();
        const points = dates.map(date => {
            const matching = sessions.filter(session => session.date === date);
            return { date, sessionIds: matching.map(session => session.sessionId), metrics: setMetrics(matching.flatMap(session => session.sets)) };
        });
        return { exerciseId, name: exercise.data.name || '', trackingMode: exercise.data.trackingMode || 'weight_reps', weightMode: exercise.data.weightMode || 'total', sessions, points,
            summary: { metrics: setMetrics(sessions.flatMap(session => session.sets)), sessionCount: sessions.length, days: dates.length, setCount: sessions.reduce((total, session) => total + session.sets.length, 0), firstDate: dates[0] ?? null, lastDate: dates.at(-1) ?? null } };
    }).sort((a, b) => (b.summary.lastDate ?? '').localeCompare(a.summary.lastDate ?? '') || a.name.localeCompare(b.name) || a.exerciseId.localeCompare(b.exerciseId));
    return { from: options.from, to: options.to, formula, exercises };
}
