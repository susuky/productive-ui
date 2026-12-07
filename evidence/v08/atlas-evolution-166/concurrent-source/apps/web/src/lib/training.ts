import { ASYMMETRIC_WEIGHT_MODE, handWeightTotal, type HandWeights } from '../../../../packages/domain/hand-weights.ts';
import { number } from './preferences.ts';
import { effectiveSetKind } from '../../../../packages/domain/training-logging.ts';
import { advancedSetValues, techniqueKeys, hasAdvancedInput } from './strength-input.ts';
import { exerciseUnits, exerciseMetricUnit, exerciseInput, exerciseCanonical, exerciseDisplay, isBodyweightMode } from '../../../../packages/domain/exercise-settings.ts';
import type { ExerciseUnits, ExerciseMetric } from '../../../../packages/domain/exercise-settings.ts';
import { convertUnit } from '../../../../packages/domain/preferences.ts';
import { t } from './i18n.ts';
import { id } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { Repository } from '../../../../packages/storage/repository.ts';

export function exerciseNumber(value: number, key: ExerciseMetric, units: ExerciseUnits): string {
    const displayed = exerciseDisplay(value, key, units);
    return displayed !== 0 && Number(displayed.toFixed(3)) === 0 ? String(displayed) : number(displayed);
}

const metadataWrites = new WeakMap<Repository, Map<string, Promise<unknown>>>();
export function pendingTrainingWrite(repo: Repository, key: string) { return metadataWrites.get(repo)?.get(key) || Promise.resolve(); }
export function persistTrainingValue(repo: Repository, key: string, value: unknown, immediate = false) {
    let writes = metadataWrites.get(repo);
    if (!writes) { writes = new Map(); metadataWrites.set(repo, writes); }
    // Native text input must enqueue its transaction before navigation can interrupt it.
    const pending = immediate ? repo.meta(key, value) : pendingTrainingWrite(repo, key).catch(() => {}).then(() => repo.meta(key, value));
    writes.set(key, pending);
    const cleanup = () => { if (writes.get(key) === pending) writes.delete(key); };
    pending.then(cleanup, cleanup);
    return pending;
}

export type WeightUnit = 'kg' | 'lb';
export type SetDraft = { id: string; position: number; values: Record<string, string>; tags?: string[]; weightUnit?: WeightUnit; weightKg?: number | null; timeUnit?: 's' | 'min'; secondsCanonical?: number | null; distanceUnit?: 'm' | 'km'; metersCanonical?: number | null; weightUnitSource?: 'exercise' | 'display'; initialSide?: string; sideEdited?: boolean };
const canonicalKey = { weight: 'weightKg', seconds: 'secondsCanonical', meters: 'metersCanonical' } as const;
export function draftUnits(draft: SetDraft): ExerciseUnits {
    return { weightUnit: draft.weightUnit || 'kg', timeUnit: draft.timeUnit || 's', distanceUnit: draft.distanceUnit || 'm', defaultSide: 'both', weightUnitSource: draft.weightUnitSource || 'display' };
}
function unitsValue(value: WeightUnit | ExerciseUnits): ExerciseUnits { return typeof value === 'string' ? exerciseUnits(undefined, value) : value; }
export function draftHandWeights(draft: SetDraft): HandWeights | null {
    if (draft.values.handMode !== 'pair') return null;
    const units = draftUnits(draft), first = draft.values.handA, second = draft.values.handB;
    if (!first?.trim() || !second?.trim()) return null;
    const firstKg = exerciseCanonical(first, 'weight', units), secondKg = exerciseCanonical(second, 'weight', units);
    if (firstKg == null || secondKg == null || firstKg < 0 || secondKg < 0 || firstKg + secondKg > 5000) return null;
    return { firstKg, secondKg, assignment: draft.values.handAssignment === 'unknown' ? 'unknown' : 'left_right' };
}
export function handWeightDraftValues(data: Record<string, any>, units: ExerciseUnits): Record<string, string> {
    const pair = data.handWeights as HandWeights | undefined;
    return { handMode: pair ? 'pair' : '', handA: pair ? exerciseInput(pair.firstKg, 'weight', units) : '', handB: pair ? exerciseInput(pair.secondKg, 'weight', units) : '', handAssignment: pair?.assignment || 'left_right' };
}
export function draftHandWeightData(draft: SetDraft, previous?: Record<string, any>): Record<string, any> {
    if (draft.values.handMode === 'pair') {
        const pair = draftHandWeights(draft);
        if (!pair) throw Error('請填寫雙手重量。');
        return { handWeights: pair, weightMode: ASYMMETRIC_WEIGHT_MODE, weight: handWeightTotal(pair), side: 'both' };
    }
    return previous?.handWeights || previous?.weightMode === ASYMMETRIC_WEIGHT_MODE ? { handWeights: null, weightMode: null } : {};
}
export function setDraftHandMode<T extends SetDraft>(draft: T, enabled: boolean, exerciseMode?: string): T {
    const units = draftUnits(draft), weight = draftMetric(draft, 'weight');
    if (enabled) {
        const each = weight == null || weight < 0 ? null : exerciseMode === 'per_hand' || exerciseMode === 'per_side' ? weight : weight / 2;
        return { ...draft, values: { ...draft.values, handMode: 'pair', handA: exerciseInput(each, 'weight', units), handB: exerciseInput(each, 'weight', units), handAssignment: 'left_right', side: 'both' } };
    }
    const pair = draftHandWeights(draft), ordinary = pair ? exerciseMode === 'per_hand' || exerciseMode === 'per_side' ? pair.firstKg : handWeightTotal(pair) : null;
    return { ...draft, weightKg: ordinary, values: { ...draft.values, handMode: '', handA: '', handB: '', handAssignment: 'left_right', weight: exerciseInput(ordinary, 'weight', units) } };
}
export function draftMetric(draft: SetDraft, key: ExerciseMetric): number | null {
    if (key === 'weight' && draft.values.handMode === 'pair') {
        const pair = draftHandWeights(draft);
        return pair ? handWeightTotal(pair) : null;
    }
    return exerciseCanonical(draft.values[key] ?? '', key, draftUnits(draft), key === 'reps' ? undefined : draft[canonicalKey[key]]);
}
export function draftWeight(draft: SetDraft): number | null { return draftMetric(draft, 'weight'); }
export function draftInUnits(draft: SetDraft, units: ExerciseUnits): SetDraft {
    const before = draftUnits(draft), values = { ...draft.values }, canonical: any = {};
    for (const key of ['weight', 'seconds', 'meters'] as const) {
        const value = draftMetric(draft, key); canonical[canonicalKey[key]] = value;
        if (exerciseMetricUnit(key, before) !== exerciseMetricUnit(key, units)) values[key] = exerciseInput(value, key, units);
    }
    if (draft.values.handMode === 'pair' && before.weightUnit !== units.weightUnit) for (const key of ['handA', 'handB']) values[key] = exerciseInput(exerciseCanonical(draft.values[key] || '', 'weight', before), 'weight', units);
    return { ...draft, weightUnit: units.weightUnit, timeUnit: units.timeUnit, distanceUnit: units.distanceUnit, weightUnitSource: units.weightUnitSource, ...canonical, values };
}
export function draftInUnit(draft: SetDraft, unit: WeightUnit): SetDraft { return draftInUnits(draft, { ...draftUnits(draft), weightUnit: unit }); }
export function draftValue(draft: SetDraft, key: string, value: string): SetDraft {
    return { ...draft, ...(key === 'side' ? { sideEdited: true } : {}), values: { ...draft.values, [key]: value }, ...(['weight', 'seconds', 'meters'].includes(key) ? { [canonicalKey[key as keyof typeof canonicalKey]]: exerciseCanonical(value, key as ExerciseMetric, draftUnits(draft), draft[canonicalKey[key as keyof typeof canonicalKey]]) } : {}) };
}
export function draftsInUnit(state: SetDraftState, unit: WeightUnit): SetDraftState {
    return { drafts: state.drafts.map(draft => draftInUnit(draft, unit)), edits: Object.fromEntries(Object.entries(state.edits).map(([key, draft]) => [key, draftInUnit(draft, unit)])) };
}
/** Explicit exercise defaults apply to new inputs; existing draft units and side stay attached to their values. */
export function draftsForExercise(state: SetDraftState, units: ExerciseUnits): SetDraftState {
    const convert = (draft: SetDraft) => {
        draft = { ...draft, values: { ...draft.values, setKind: effectiveSetKind(draft.values.setKind) } };
        const entered = draft.values.handMode === 'pair' || hasAdvancedInput(draft.values) || ['weight', 'reps', 'seconds', 'meters', 'effort', 'note'].some(key => draft.values[key] != null && draft.values[key] !== '') || !!draft.tags?.length || draft.values.status && draft.values.status !== 'completed' || draft.values.setKind && draft.values.setKind !== 'work' || draft.values.side && draft.values.side !== (draft.initialSide || 'both');
        if (!entered) { const next = draftInUnits(draft, units); return { ...next, initialSide: units.defaultSide, values: { ...next.values, side: units.defaultSide } }; }
        return draftInUnits(draft, { ...draftUnits(draft), ...(units.weightUnitSource === 'display' && draft.weightUnitSource !== 'exercise' ? { weightUnit: units.weightUnit } : {}) });
    };
    return { drafts: state.drafts.map(convert), edits: Object.fromEntries(Object.entries(state.edits).map(([key, draft]) => [key, convert(draft)])) };
}
export function stageMetricValues(draft: SetDraft, source: Record<string, any>, keys: ExerciseMetric[]): SetDraft {
    let next = { ...draft, values: { ...draft.values } };
    for (const key of keys) {
        next.values[key] = exerciseInput(source[key], key, draftUnits(draft));
        if (key !== 'reps') next = { ...next, [canonicalKey[key]]: source[key] ?? null };
    }
    if (keys.includes('weight')) Object.assign(next.values, handWeightDraftValues(source, draftUnits(draft)));
    return next;
}
export type SetDraftState = { drafts: SetDraft[]; edits: Record<string, SetDraft> };
const metricKeys = ['weight', 'reps', 'seconds', 'meters'];
export const weightSteps = [0.1, 0.25, 0.5, 1, 1.25, 2.5, 5, 10];
export const restDurations = [30, 60, 90, 120, 180, 300];
export type TrainingControls = { autoRest: boolean; restSeconds: number; weightStep: number };
export function trainingControls(value?: Partial<TrainingControls> | null): TrainingControls {
    return { autoRest: value?.autoRest === true, restSeconds: restDurations.includes(value?.restSeconds!) ? value!.restSeconds! : 90,
        weightStep: weightSteps.includes(value?.weightStep!) ? value!.weightStep! : 2.5 };
}
export function adjustedWeight(value: string, step: number, direction: -1 | 1, unit: WeightUnit = 'kg'): string {
    const weight = value === '' ? 0 : Number(value);
    if (!Number.isFinite(weight) || !Number.isFinite(step) || step <= 0) return value;
    return String(Math.round(Math.max(convertUnit(-5000, 'kg', unit), Math.min(convertUnit(5000, 'kg', unit), weight + step * direction)) * 1e9) / 1e9);
}
export function draftFrom(data: Record<string, any>, position: number, entityId = id(), unit: WeightUnit | ExerciseUnits = 'kg'): SetDraft {
    const units = unitsValue(unit), values: Record<string, string> = {};
    for (const key of [...metricKeys, 'effort', 'note']) values[key] = data[key] == null ? '' : String(data[key]);
    return { id: entityId, position, tags: Array.isArray(data.tags) ? [...data.tags] : [], weightUnit: units.weightUnit, weightUnitSource: units.weightUnitSource, initialSide: data.side || units.defaultSide, weightKg: data.weight ?? null, timeUnit: units.timeUnit, secondsCanonical: data.seconds ?? null, distanceUnit: units.distanceUnit, metersCanonical: data.meters ?? null,
        values: { ...values, ...advancedSetValues(data), ...handWeightDraftValues(data, units), ...Object.fromEntries((['weight', 'seconds', 'meters'] as const).map(key => [key, exerciseInput(data[key], key, units)])), effortScale: data.effortScale || 'RPE', setKind: effectiveSetKind(data.setKind), side: data.side || (data.status && data.status !== 'planned' ? 'both' : units.defaultSide), status: ['completed', 'failed', 'partial'].includes(data.status) ? data.status : 'completed' } };
}
export function nextDraftFromPrevious(position: number, previous: SetDraft): SetDraft {
    const source = { ...previous.values, ...Object.fromEntries((['weight', 'reps', 'seconds', 'meters'] as const).map(key => [key, draftMetric(previous, key)])), handWeights: draftHandWeights(previous) };
    const next = nextDraft(position, source, draftUnits(previous));
    // Carry the previous set's actual input, including two independent hand loads.
    // Effort, result, notes and tags belong to the new set, never the previous one.
    return { ...next, values: { ...next.values, ...Object.fromEntries(['weight', 'reps', 'seconds', 'meters', 'handMode', 'handA', 'handB', 'handAssignment'].map(key => [key, previous.values[key] || ''])), setKind: 'work' } };
}
export function nextDraft(position: number, source?: Record<string, any>, unit: WeightUnit | ExerciseUnits = 'kg'): SetDraft {
    return draftFrom({ ...Object.fromEntries([...metricKeys, ...techniqueKeys.filter(key => key !== 'techniqueNote')].map(key => [key, source?.[key]])), side: source?.side, setKind: source?.setKind, handWeights: source?.handWeights }, position, undefined, unit);
}

/** Stage prior actuals without writing records. Existing input and plan snapshots stay intact. */
export function stagePreviousSets(previous: RecordRow[], sets: RecordRow[], state: SetDraftState, exercise?: RecordRow, unit: WeightUnit | ExerciseUnits = 'kg'): SetDraftState {
    const units = unitsValue(unit);
    state = typeof unit === 'string' ? draftsInUnit(state, unit) : draftsForExercise(state, units);
    const slots = [
        ...sets.map(row => ({ row, draft: state.edits[row.id] || draftFrom(row.data, row.data.position ?? 0, row.id, unit) })),
        ...state.drafts.filter(draft => !sets.some(row => row.id === draft.id)).map(draft => ({ row: undefined, draft })),
    ].sort((a, b) => a.draft.position - b.draft.position || a.draft.id.localeCompare(b.draft.id));
    const seen = new Map<string, number>();
    const matches = previous.map(source => {
        const kind = effectiveSetKind(source.data.setKind), ordinal = seen.get(kind) || 0;
        seen.set(kind, ordinal + 1);
        return { source, slot: slots.filter(slot => slot.draft.values.setKind === kind)[ordinal] };
    });
    const recorded = (slot: typeof slots[number]) => slot.row && slot.row.data.status !== 'planned';
    const lastRecorded = matches.reduce((last, match, index) => match.slot && recorded(match.slot) ? index : last, -1);
    const staged: typeof slots = [], used = new Set<string>();
    const fields = trackingFields(exercise, units, previous.map(row => row.data));
    for (const [index, { source, slot }] of matches.entries()) {
        if (slot && recorded(slot)) continue;
        // Once a later set is recorded, earlier omitted warmups stay omitted.
        if (!slot && index < lastRecorded) continue;
        let draft = slot?.draft || nextDraft(0, { ...source.data, setKind: effectiveSetKind(source.data.setKind) }, unit);
        if (slot && !slot.row && !draft.sideEdited && draft.values.side === (draft.initialSide || 'both')
            && [...metricKeys, 'effort', 'note'].every(key => !draft.values[key]) && !draft.tags?.length
            && (!draft.values.status || draft.values.status === 'completed')) {
            draft = { ...draft, values: { ...draft.values, side: source.data.side || 'both' } };
        }
        for (const field of fields) {
            if (!slot || slot.row && !state.edits[slot.row.id] || draft.values[field.key] === '')
                draft = stageMetricValues(draft, source.data, [field.key]);
        }
        staged.push({ row: slot?.row, draft }); used.add(draft.id);
    }
    staged.push(...slots.filter(slot => !recorded(slot) && !used.has(slot.draft.id)));
    const edits = { ...state.edits }, drafts: SetDraft[] = [];
    let position = nextPosition(sets.filter(row => row.data.status !== 'planned'));
    for (const slot of staged) {
        const draft = { ...slot.draft, position: position++ };
        if (slot.row) edits[slot.row.id] = draft; else drafts.push(draft);
    }
    return { drafts, edits };
}

export type TrackingField = {
    key: 'weight' | 'reps' | 'seconds' | 'meters';
    label: string;
    step: string;
    min?: number;
    optional?: boolean;
};

function hasOptionalWeightAdjustment(exercise?: RecordRow): boolean {
    const mode = exercise?.data.trackingMode;
    return isBodyweightMode(mode) || mode === 'time_only' || mode === 'reps_only' && exercise?.data.weightMode === 'bodyweight';
}

export function hasWeightAdjustment(exercise?: RecordRow): boolean {
    return hasOptionalWeightAdjustment(exercise) || exercise?.data.trackingMode === 'weighted_time' || ['added', 'assistance'].includes(exercise?.data.weightMode);
}

export function flipWeightSign(value: string): string {
    if (!Number.isFinite(Number(value)) || Number(value) === 0) return value;
    return value.startsWith('-') ? value.slice(1) : '-' + value.replace(/^\+/, '');
}

export function trackingFields(exercise?: RecordRow, value: WeightUnit | ExerciseUnits = 'kg', observed: Record<string, any>[] = []): TrackingField[] {
    const units = typeof value === 'string' ? exerciseUnits(exercise, value) : value, unit = units.weightUnit;
    const weightLabels: Record<string, string> = {
        total: '總重量', per_hand: '單手重量', per_side: '每側重量',
        bodyweight: '自重', added: '額外負重', assistance: '輔助減重', machine: '器械顯示值',
    };
    const { weightMode, trackingMode } = exercise?.data || {};
    const optionalWeight = hasOptionalWeightAdjustment(exercise);
    const weight: TrackingField = { key: 'weight', label: t(optionalWeight ? '負重／輔助' : Object.hasOwn(weightLabels, weightMode) ? weightLabels[weightMode] : weightLabels.total) + ' ' + unit, step: 'any', min: Number(convertUnit(-5000, 'kg', unit).toFixed(9)), ...(optionalWeight ? { optional: true } : {}) };
    const reps: TrackingField = { key: 'reps', label: t('次數'), step: '1', min: 0 };
    const seconds: TrackingField = { key: 'seconds', label: units.timeUnit === 's' ? t('時間 秒') : t('時間 分'), step: 'any', min: 0 };
    const meters: TrackingField = { key: 'meters', label: units.distanceUnit === 'm' ? t('距離 m') : t('距離 km'), step: 'any', min: 0 };
    const configured: Record<string, TrackingField[]> = {
        reps_only: optionalWeight ? [weight, reps] : [reps], weighted_time: [weight, seconds], time_only: [weight, seconds], distance_time: [meters, seconds], weight_distance: [weight, meters], bodyweight_reps: [weight, reps], bodyweight_time: [weight, seconds],
    };
    const base = Object.hasOwn(configured, trackingMode) ? configured[trackingMode] : [weight, reps];
    const optional = Array.isArray(exercise?.data.optionalMetrics) ? [...exercise.data.optionalMetrics] : [];
    if (trackingMode === 'weight_reps' && observed.some(data => data.weight == null && data.reps != null && data.reps !== '' && Number.isFinite(Number(data.reps)))) optional.push('weight');
    // Historical actuals remain visible after a mode change. Extra metrics are
    // optional so a mixed bodyweight/loaded exercise can retain null weights.
    const extra = [weight, reps, seconds, meters].filter(field => !base.some(item => item.key === field.key) && observed.some(data => data[field.key] != null && data[field.key] !== '' && Number.isFinite(Number(data[field.key]))));
    return [...extra.filter(field => field.key === 'weight'), ...base, ...extra.filter(field => field.key !== 'weight')]
        .map(field => ({ ...field, ...(optional.includes(field.key) || !base.some(item => item.key === field.key) ? { optional: true } : {}) }));
}

function position(row: RecordRow): number {
    return Number.isInteger(row.data.position) && row.data.position >= 0 ? row.data.position : Number.MAX_SAFE_INTEGER;
}

export function sortByPosition(a: RecordRow, b: RecordRow): number {
    return position(a) - position(b) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
}

export function nextPosition(rows: RecordRow[]): number {
    return rows.reduce((max, row) => !row.deletedAt && position(row) !== Number.MAX_SAFE_INTEGER ? Math.max(max, row.data.position) : max, -1) + 1;
}

export function moveTrainingItem(ids: string[], sourceId: string, targetId: string): string[] | undefined {
    const from = ids.indexOf(sourceId), to = ids.indexOf(targetId);
    if (from < 0 || to < 0 || from === to) return;
    const next = ids.slice();
    next.splice(from, 1);
    next.splice(to, 0, sourceId);
    return next;
}

// The recorded training day takes precedence over import/creation time. Native
// or source start times distinguish sessions on that day before creation time.
function sessionTime(session: RecordRow): number {
    const start = Date.parse(session.data.startAt);
    if (Number.isFinite(start)) return start;
    const source = Date.parse(session.data.sourceTimestamp);
    return Number.isFinite(source) ? source : Date.parse(session.createdAt) || 0;
}

function compareSessions(a: RecordRow, b: RecordRow): number {
    return String(a.data.date).localeCompare(String(b.data.date)) || sessionTime(a) - sessionTime(b);
}

function sessionsById(rows: readonly RecordRow[]): Map<string, RecordRow> {
    return new Map(rows.filter(row => row.kind === 'sessions' && !row.deletedAt && row.data.status !== 'skipped').map(row => [row.id, row]));
}

export function previousSessionSets(rows: readonly RecordRow[], exerciseId: string, currentSession: RecordRow): { session: RecordRow; sets: RecordRow[] } | null {
    const sessions = sessionsById(rows);
    const blocks = new Map(rows.filter(row => row.kind === 'blocks' && !row.deletedAt && row.data.exerciseId === exerciseId && row.userId === currentSession.userId).map(row => [row.id, row]));
    const bySession = new Map<string, RecordRow[]>();
    for (const row of rows) {
        if (row.kind !== 'sets' || row.deletedAt || row.data.exerciseId !== exerciseId || row.data.status !== 'completed' || row.userId !== currentSession.userId) continue;
        const session = sessions.get(row.data.sessionId), block = blocks.get(row.data.blockId);
        if (!session || session.userId !== currentSession.userId || session.id === currentSession.id || compareSessions(session, currentSession) >= 0 || !block || block.data.sessionId !== session.id) continue;
        const sets = bySession.get(session.id) || [];
        sets.push(row);
        bySession.set(session.id, sets);
    }
    const session = [...sessions.values()].filter(row => bySession.has(row.id)).sort((a, b) => compareSessions(b, a) || a.id.localeCompare(b.id))[0];
    if (!session) return null;
    // An exercise may appear in multiple blocks (A/B/A). Keep their sequence,
    // rather than mixing together every block's first set.
    const sets = bySession.get(session.id)!.sort((a, b) => sortByPosition(blocks.get(a.data.blockId)!, blocks.get(b.data.blockId)!) || sortByPosition(a, b));
    return { session, sets };
}

export function recentExercises(rows: RecordRow[]): RecordRow[] {
    const sessions = sessionsById(rows);
    const exercises = rows.filter(row => row.kind === 'exercises' && !row.deletedAt);
    const exerciseIds = new Map(exercises.map(row => [row.id, row]));
    const recent = new Map<string, RecordRow>();
    for (const block of rows) {
        if (block.kind !== 'blocks' || block.deletedAt) continue;
        const session = sessions.get(block.data.sessionId), exercise = exerciseIds.get(block.data.exerciseId);
        if (!session || !exercise || session.userId !== exercise.userId || block.userId !== exercise.userId) continue;
        const previous = recent.get(exercise.id);
        if (!previous || compareSessions(session, previous) > 0) recent.set(exercise.id, session);
    }
    return exercises.sort((a, b) => {
        const aSession = recent.get(a.id), bSession = recent.get(b.id);
        if (aSession && !bSession) return -1;
        if (!aSession && bSession) return 1;
        return (aSession && bSession ? compareSessions(bSession, aSession) : 0) || String(a.data.name).localeCompare(String(b.data.name), 'zh-Hant') || a.id.localeCompare(b.id);
    });
}

/** ordinal is zero-based within the same exercise AND set kind across the session. */
export function suggestedSet(previousSets: RecordRow[], currentSet: { setKind?: string; position?: number }, ordinal: number): RecordRow | undefined {
    if (!Number.isInteger(ordinal) || ordinal < 0) return undefined;
    return previousSets.filter(row => !row.deletedAt && row.data.status === 'completed' && effectiveSetKind(row.data.setKind) === effectiveSetKind(currentSet.setKind))[ordinal];
}


/** The current edit intent survives a reload until its existing local write acknowledges it. */
export function readTrainingIntent<T>(key: string): T | undefined {
    try { const raw = sessionStorage.getItem(key); return raw ? JSON.parse(raw) : undefined; } catch { return undefined; }
}
export function retainTrainingIntent(key: string, value: unknown) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* The repository write remains available. */ }
}
export function clearTrainingIntent(key: string) {
    try { sessionStorage.removeItem(key); } catch { /* Storage unavailable. */ }
}
