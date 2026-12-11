import { exerciseName } from '../lib/exercise-names.ts';
import { planPrescriptionGroups } from '../lib/plan-summary.ts';
import { exerciseUnits, exerciseMetricUnit, type ExerciseUnits } from '../../../../packages/domain/exercise-settings.ts';
import { exercisePerformanceContext } from '../../../../packages/domain/exercise-performance.ts';
import * as React from 'react';
import { flushSync } from 'react-dom';
import { id, stableJson } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from '../lib/context.ts';
import { recordRowsByKind, recordRowsForKinds } from '../lib/record-view.ts';
import { convertUnit } from '../../../../packages/domain/preferences.ts';
import { getPreferences } from '../lib/preferences.ts';
import { effectiveSetKind, trainingEffortScale, effortDisplayValue, effortOptions, effortInputData } from '../../../../packages/domain/training-logging.ts';
import type { TrainingEffortScale } from '../../../../packages/domain/training-logging.ts';
import { t } from '../lib/i18n.ts';
import { numberOrNull } from '../lib/api.ts';
import { displayValue, fieldLabel } from '../lib/presentation.ts';
import { readScopedRows } from '../lib/scoped-records.ts';
import { exerciseNumber, draftInUnits, draftUnits, draftValue, draftMetric, draftHandWeightData, draftHandWeights, setDraftHandMode, draftsForExercise, flipWeightSign, hasWeightAdjustment, moveTrainingItem, stageMetricValues, nextDraft, nextDraftFromPrevious, nextPosition, pendingTrainingWrite, persistTrainingValue, readTrainingIntent, retainTrainingIntent, clearTrainingIntent, previousSessionSets, sortByPosition, stagePreviousSets, suggestedSet, trackingFields } from '../lib/training.ts';
import { prescribedDraftFrom as draftFrom, trainingPrescriptionTargets, stageTrainingPrescription } from '../lib/training-prescription.ts';
import { reconcileSetEdit, type SetEdit as Draft } from '../lib/training-set-edit.ts';
import { validateTrainingPrescriptionMetadata } from '../../../../packages/domain/training-autoregulation.ts';
import { TrainingPrescription } from './TrainingPrescription.tsx';
import { requestRestTimer } from './RestTimer.tsx';
import { Button, Icon } from './ui.tsx';
import { SetTags } from './SetTags.tsx';
import { ActionMenu } from './ActionMenu.tsx';
import { AdvancedSetFields } from './AdvancedSetFields.tsx';
import { TrainingMediaButton } from './TrainingMediaButton.tsx';
import { TrainingRecordButton } from './TrainingRecordButton.tsx';
import { TrainingDeleteConfirm } from './TrainingDeleteConfirm.tsx';
import { TrainingMoveButtons, TrainingReorderHandle } from './TrainingReorder.tsx';
import { coachText as c } from '../lib/coach-copy.ts';
import { advancedSetData, hasAdvancedInput } from '../lib/strength-input.ts';
import { validateTrainingMetadata } from '../../../../packages/domain/strength.ts';
import { ExerciseThumbnail } from './ExerciseThumbnail.tsx';
import { setTags, setTagLabel } from '../lib/set-tags.ts';
import { strengthCopy } from '../lib/strength-view.ts';
import './SetLogger.css';

export interface SetEntryCommit { writes: { kind: 'sets'; data: Record<string, any>; entityId: string; expectedRevision: number }[]; acknowledge(): Promise<void>; }
export interface SetEntrySaveOptions { preservePlanned?: boolean; recordEdited?: boolean; }
export interface SetEntryHandle { validate(options?: SetEntrySaveOptions): boolean; save(options?: SetEntrySaveOptions): Promise<void>; count(): number; plannedCount?(options?: SetEntrySaveOptions): number; ready?(): boolean; hasPending?(options?: SetEntrySaveOptions): boolean; pendingSetIds?(): string[]; preserve?(): Promise<void>; prepare?(options?: SetEntrySaveOptions): Promise<SetEntryCommit>; readTemplateSets?(): RecordRow['data'][]; }
type RecordIntent = { draft: Draft; data: Record<string, any>; expectedRevision: number };
type DraftState = { drafts: Draft[]; edits: Record<string, Draft>; positions?: Record<string, number>; batch?: Draft; batchCount?: number; batchQueued?: boolean; batchQueuedInput?: { draft: Draft; count: number } };

function batchSignature(draft: Draft | undefined, count = 1) {
    if (!draft) return '';
    const metrics = ['weight', 'reps', 'seconds', 'meters'] as const;
    const values = Object.entries(draft.values)
        .filter(([key, value]) => key !== 'effort' && !metrics.some(metric => metric === key) && value != null && value !== '')
        .sort(([a], [b]) => a.localeCompare(b));
    return JSON.stringify([count, metrics.map(key => draftMetric(draft, key)), numberOrNull(draft.values.effort), values, setTags(draft.tags).sort()]);
}

const setKinds = [['work', '工作組'], ['warmup', 'Warmup 暖身組'], ['test', '測試組']];
const setResults = [['completed', '完成'], ['failed', '失敗試舉'], ['partial', '部分完成']];
function effortOnly(draft: Draft): boolean {
    const effort = Number(draft.values.effort);
    return draft.values.handMode !== 'pair'
        && ['weight', 'reps', 'seconds', 'meters'].every(key => !draft.values[key])
        && draft.values.effort !== '' && Number.isFinite(effort)
        && effort >= (draft.values.effortScale === 'RIR' ? 0 : 1) && effort <= 10;
}

function setSummary(data: Record<string, any>, exercise?: RecordRow) {
    const units = exerciseUnits(exercise, getPreferences().weightUnit);
    return trackingFields(exercise, units, [data]).flatMap(field => {
        if (field.key === 'weight' && data.handWeights) return [exerciseNumber(data.handWeights.firstKg, 'weight', units) + ' + ' + exerciseNumber(data.handWeights.secondKg, 'weight', units) + ' ' + units.weightUnit];
        const value = data[field.key];
        if (value == null || value === '') return field.key === 'weight' && field.optional ? [] : ['—'];
        return [exerciseNumber(Number(value), field.key, units) + ' ' + (field.key === 'reps' ? t('次') : exerciseMetricUnit(field.key, units))];
    }).join(['weight_reps', 'bodyweight_reps'].includes(exercise?.data.trackingMode) ? ' × ' : ' · ');
}
function setAnnotation(data: Record<string, any>, tags = data.tags, includeWork = false, includeInline = true) {
    return [includeInline && data.status && !['completed', 'planned'].includes(data.status) ? displayValue(data.status) : '',
        includeWork ? displayValue(effectiveSetKind(data.setKind)) : '',
        ...setTags(tags).map(setTagLabel), includeInline && data.effort != null && data.effort !== '' ? `${data.effortScale || 'RPE'} ${data.effort}` : '',
        data.side && data.side !== 'both' ? displayValue(data.side) : '', includeInline ? data.note : ''].filter(Boolean).join(' · ');
}

function conflictValues(keys: string[], draft: Draft): string {
    return keys.map(key => {
        if (key === 'weight' && draft.values.handMode === 'pair') return draft.values.handA + ' + ' + draft.values.handB + ' ' + draftUnits(draft).weightUnit;
        if (key === 'weight' || key === 'seconds' || key === 'meters' || key === 'reps') {
            const unit = key === 'reps' ? t('次') : exerciseMetricUnit(key, draftUnits(draft));
            return (draft.values[key] || '—') + ' ' + unit;
        }
        if (key === 'effort') return draft.values.effortScale + ' ' + (draft.values.effort || '—');
        if (key === 'tags') return fieldLabel('tags') + ' ' + (setTags(draft.tags).map(setTagLabel).join(', ') || '—');
        if (key === 'position') return c('組序', 'Set order', 'セット順') + ' ' + (draft.position + 1);
        if (key === 'prescription') return c('建議重量', 'Suggested weight', '推奨重量') + ' ' + (draft.prescriptionDecision?.weightKg ?? '—') + ' kg';
        if (key === 'velocityValue') return c('速度', 'Velocity', '速度') + ' ' + (draft.values[key] || '—') + ' m/s';
        if (key === 'restSeconds') return c('休息秒數', 'Rest seconds', '休憩秒数') + ' ' + (draft.values[key] || '—');
        if (key === 'techniqueNote') return c('技術筆記', 'Technique notes', 'フォームメモ') + ' ' + (draft.values[key] || '—');
        if (['tempo', 'pauseSeconds', 'rom', 'romNote', 'variation', 'gear'].includes(key)) return displayValue({ [key]: draft.values[key] }, 'comparisonConditions');
        return fieldLabel(key) + ' ' + (draft.values[key] ? displayValue(draft.values[key], key) : '—');
    }).join(' · ');
}

export function SetLogger({ ctx, session, block, exercise: definition, mediaId, equipment, register, disabled, headerAction, onAnalysis }: {
    ctx: UIContext; session: RecordRow; block: RecordRow; exercise?: RecordRow;
    mediaId?: string;
    equipment?: string;
    onEdit: (row: RecordRow) => void;
    disabled: boolean; register: (blockId: string, entry: SetEntryHandle | null) => void;
    headerAction?: React.ReactNode;
    onAnalysis?: () => void;
}) {
    const exercise = React.useMemo(() => definition && { ...definition, data: exercisePerformanceContext(definition.data, block.data) }, [definition, block.data]);
    const allSets = recordRowsByKind(ctx.rows, 'sets'), allBlocks = recordRowsByKind(ctx.rows, 'blocks');
    const historyRows = recordRowsForKinds(ctx.rows, ['sessions', 'blocks', 'sets']);
    const [state, setState] = React.useState<DraftState | null>(null);
    const [showRecorded,setShowRecorded]=React.useState(true);
    const [recentlyRecorded, setRecentlyRecorded] = React.useState<string | null>(null);
    React.useEffect(()=>setShowRecorded(true),[session.id,session.data.status]);
    const storedSets = React.useMemo(() => allSets.filter(row => row.userId === ctx.user.id && row.data.sessionId === session.id && row.data.blockId === block.id).sort(sortByPosition), [allSets, ctx.user.id, session.id, block.id]);
    const storedById = React.useMemo(() => new Map(storedSets.map(row => [row.id, row])), [storedSets]);
    const removedEdits = Object.values(state?.edits || {}).filter(edit => !storedById.has(edit.id));
    const syncChanges = React.useMemo(() => {
        const changed = new Map<string, ReturnType<typeof reconcileSetEdit>>();
        for (const edit of Object.values(state?.edits || {})) {
            const row = storedById.get(edit.id);
            if (row && edit.base !== undefined && edit.base?.revision !== row.revision) changed.set(edit.id, reconcileSetEdit(edit, row));
        }
        return changed;
    }, [state, storedById]);
    const sets = React.useMemo(() => {
        const positions = state?.positions;
        return positions ? storedSets.map(row => positions[row.id] === undefined ? row : { ...row, data: { ...row.data, position: positions[row.id] } }).sort(sortByPosition) : storedSets;
    }, [storedSets, state?.positions]);
    const history = React.useMemo(() => previousSessionSets(historyRows, block.data.exerciseId, session), [historyRows, block.data.exerciseId, session]);
    const referenceSets = React.useMemo(() => {
        if (!history) return [];
        const blocks = allBlocks.filter(row => row.data.exerciseId === block.data.exerciseId).sort(sortByPosition);
        const occurrence = blocks.filter(row => row.data.sessionId === session.id).findIndex(row => row.id === block.id);
        const previousBlock = blocks.filter(row => row.data.sessionId === history.session.id)[occurrence];
        return history.sets.filter(row => row.data.blockId === previousBlock?.id);
    }, [allBlocks, history, block, session.id]);
    const fallbackUnit = getPreferences().weightUnit;
    const effortScale = trainingEffortScale(ctx.rows, ctx.user.id);
    const [displayUnits, setDisplayUnits] = React.useState<Partial<ExerciseUnits>>({});
    const configuredUnits = exerciseUnits(exercise, fallbackUnit);
    const units = { ...configuredUnits,
        ...(exercise?.data.trackingMode === 'distance_time' && !exercise.data.distanceUnit ? { distanceUnit: 'km' as const } : {}),
        ...(exercise?.data.trackingMode === 'distance_time' && !exercise.data.timeUnit ? { timeUnit: 'min' as const } : {}),
        ...displayUnits }, unitsRef = React.useRef(units); unitsRef.current = units;
    const observed = React.useMemo(() => allSets.filter(row => row.userId === ctx.user.id && row.data.exerciseId === block.data.exerciseId).map(row => row.data), [allSets, ctx.user.id, block.data.exerciseId]);
    const current = React.useRef<DraftState>({ drafts: [], edits: {} });
    const observedValues = [...observed, ...(state?.drafts || []).map(draft => draft.values), ...Object.values(state?.edits || {}).map(draft => draft.values), ...(state?.batch ? [state.batch.values] : [])];
    const fields = trackingFields(exercise, units, observedValues);
    const mounted = React.useRef(false);
    const loaded = React.useRef(false);
    const owner = { repo: ctx.repo, userId: ctx.user.id, generation: ctx.privacyGeneration, blockId: block.id, api: ctx.api };
    const latestOwner = React.useRef(owner); latestOwner.current = owner;
    const isCurrent = () => mounted.current && latestOwner.current.repo === owner.repo && latestOwner.current.userId === owner.userId && latestOwner.current.generation === owner.generation && latestOwner.current.blockId === owner.blockId
        && (!latestOwner.current.api?.accountId || latestOwner.current.api?.accountId === owner.userId);
    const sectionRef = React.useRef<HTMLElement>(null);
    React.useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;
        const viewport = window.visualViewport;
        let frame = 0;
        const reveal = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const active = document.activeElement;
                const editingField = active instanceof HTMLElement && section.contains(active) && active.matches('input:not([type=checkbox]):not([type=radio]),select,textarea');
                section.toggleAttribute('data-short-edit', editingField && window.innerWidth <= 480 && (viewport?.height || window.innerHeight) < 480);
                if (!(active instanceof HTMLElement) || !section.contains(active)) return;
                const row = active.closest<HTMLElement>('.training-pending-row') || active;
                const fieldBounds = active.getBoundingClientRect(), rowBounds = row.getBoundingClientRect();
                const header = document.querySelector<HTMLElement>('.topbar');
                const command = section.closest('.workout-editor')?.querySelector<HTMLElement>('.workout-command-bar');
                const nav = document.querySelector<HTMLElement>('.mobile-nav');
                const viewportTop = viewport?.offsetTop || 0;
                const pinnedCommand = command && getComputedStyle(command).position === 'sticky' && command.getBoundingClientRect().top <= viewportTop + 1;
                const top = Math.max(viewportTop, header?.getClientRects().length ? header.getBoundingClientRect().bottom : 0,
                    pinnedCommand ? command!.getBoundingClientRect().bottom : 0) + 8;
                const bottom = Math.min(viewportTop + (viewport?.height || window.innerHeight),
                    nav?.getClientRects().length ? nav.getBoundingClientRect().top : window.innerHeight) - 8;
                const toast = document.querySelector<HTMLElement>('.app-shell > .toast');
                const notice = toast?.getClientRects().length ? toast.getBoundingClientRect() : undefined;
                const crossesField = notice && notice.right > fieldBounds.left && notice.left < fieldBounds.right && notice.bottom > top && notice.top < bottom;
                const regions = crossesField ? [{ top, bottom: Math.min(bottom, notice.top - 8) }, { top: Math.max(top, notice.bottom + 8), bottom }] : [{ top, bottom }];
                const fitDistance = (bounds: DOMRect, region: { top: number; bottom: number }) =>
                    bounds.top < region.top ? bounds.top - region.top : bounds.bottom > region.bottom ? bounds.bottom - region.bottom : 0;
                const room = regions.filter(region => region.bottom - region.top >= fieldBounds.height);
                const region = (room.length ? room : regions).sort((a, b) => Math.abs(fitDistance(fieldBounds, a)) - Math.abs(fitDistance(fieldBounds, b)))[0];
                const available = region.bottom - region.top;
                const bounds = rowBounds.height <= available ? rowBounds : fieldBounds;
                const compact = (viewport?.height || window.innerHeight) < 480 && bounds.height < available && !crossesField;
                const heading = section.querySelector<HTMLElement>(':scope > header')?.getBoundingClientRect();
                const context = heading ? bounds.top - heading.top : 0;
                const compactTop = region.top + Math.min(Math.max((available - bounds.height) / 2, context), available - bounds.height);
                const distance = compact ? bounds.top - compactTop : fitDistance(bounds, region);
                if (Math.abs(distance) > 1) window.scrollBy({ top: distance, behavior: 'instant' });
            });
        };
        const shell = section.closest('.app-shell');
        const notifications = new MutationObserver(changes => {
            if (changes.some(change => [...change.addedNodes, ...change.removedNodes].some(node => node instanceof Element && node.matches('.toast')))) reveal();
        });
        if (shell) notifications.observe(shell, { childList: true });
        section.addEventListener('focusin', reveal);
        section.addEventListener('focusout', reveal);
        section.addEventListener('change', reveal);
        window.addEventListener('resize', reveal);
        viewport?.addEventListener('resize', reveal);
        viewport?.addEventListener('scroll', reveal);
        return () => {
            cancelAnimationFrame(frame);
            notifications.disconnect();
            section.removeAttribute('data-short-edit');
            section.removeEventListener('focusin', reveal);
            section.removeEventListener('focusout', reveal);
            section.removeEventListener('change', reveal);
            window.removeEventListener('resize', reveal);
            viewport?.removeEventListener('resize', reveal);
            viewport?.removeEventListener('scroll', reveal);
        };
    }, [block.id]);
    const pendingFocus = React.useRef<{ id: string; keyboard: boolean } | null>(null);
    const busy = React.useRef(false);
    const recordedInputs = React.useRef(new Set<string>());
    const addHeld = React.useRef(false);
    const [saving, setSaving] = React.useState('');
    const [error, setError] = React.useState('');
    const [reading, setReading] = React.useState(false);
    const [orderAnnouncement, setOrderAnnouncement] = React.useState('');
    const [removedDraft, setRemovedDraft] = React.useState<Draft | null>(null);
    const [removedSet, setRemovedSet] = React.useState<{ id: string; index: number } | null>(null);
    React.useEffect(() => { setRemovedDraft(null); setRemovedSet(null); }, [block.id, ctx.repo, ctx.user.id, ctx.privacyGeneration]);
    const retryRead = React.useRef<() => void>(() => {});
    React.useEffect(() => {
        if (typeof window === 'undefined') return;
        const release = () => { addHeld.current = false; };
        window.addEventListener('blur', release);
        return () => window.removeEventListener('blur', release);
    }, []);
    const metaKey = 'training-input:' + block.id;
    // The explicit record action must survive the browser unloading before IndexedDB commits.
    // Keep just this tab's in-flight action until the existing local transaction acknowledges it.
    const recordIntentKey = `atlas-record-set:${ctx.user.id}:${block.id}`;
    function readRecordIntent(): RecordIntent | undefined { return readTrainingIntent<RecordIntent>(recordIntentKey); }
    function retainRecordIntent(intent: RecordIntent) { retainTrainingIntent(recordIntentKey, intent); }
    function clearRecordIntent() { clearTrainingIntent(recordIntentKey); }
    const entered = (draft: Draft) => draft.values.handMode === 'pair' || hasAdvancedInput(draft.values) || ['weight', 'reps', 'seconds', 'meters', 'effort', 'note'].some(key => draft.values[key] != null && draft.values[key] !== '') || !!setTags(draft.tags).length || !!draft.values.status && draft.values.status !== 'completed';
    function convert(next: DraftState, restoring = false): DraftState {
        const batch = next.batch ? draftsForExercise({ drafts: [next.batch], edits: {} }, unitsRef.current).drafts[0] : undefined;
        const batchCount = next.batchCount ?? 1;
        const consumed = next.batchQueued === true || !!batch && (next.drafts.some(draft => draft.id === batch.id) || sets.some(row => row.id === batch.id))
            || !!next.batchQueuedInput && batchSignature(next.batchQueuedInput.draft, next.batchQueuedInput.count) === batchSignature(batch, batchCount);
        const converted: DraftState = draftsForExercise(next, unitsRef.current);
        for (const edit of Object.values(converted.edits)) {
            const row = storedById.get(edit.id);
            if (edit.base === undefined && row) edit.base = restoring && row.revision > 1 ? null : { revision: row.revision, data: row.data };
        }
        return { ...converted, ...(next.positions ? { positions: next.positions } : {}), ...(batch ? { batch, batchCount, batchQueued: consumed, batchQueuedInput: next.batchQueuedInput } : {}) };
    }

    function ordinal(position: number, kind: string, drafts = current.current.drafts) {
        return sets.filter(row => {
            const draft = current.current.edits[row.id];
            return effectiveSetKind(draft?.values.setKind || row.data.setKind) === effectiveSetKind(kind) && (draft?.position ?? row.data.position) < position;
        }).length + drafts.filter(draft => draft.position < position && effectiveSetKind(draft.values.setKind) === effectiveSetKind(kind) && !sets.some(row => row.id === draft.id)).length;
    }
    function suggestion(draft: Draft) {
        return suggestedSet(referenceSets, { setKind: draft.values.setKind }, ordinal(draft.position, draft.values.setKind));
    }
    function freshPosition(drafts: Draft[], edits = current.current.edits) {
        return Math.max(nextPosition(sets), ...drafts.map(draft => draft.position + 1), ...Object.values(edits).map(draft => draft.position + 1));
    }
    React.useEffect(() => {
        let live = true;
        mounted.current = true;
        busy.current = false; recordedInputs.current.clear(); loaded.current = false; current.current = { drafts: [], edits: {} }; setSaving(''); setError(''); setState(null);
        let inFlight = false;
        const read = async () => {
            if (!live || !isCurrent() || inFlight || loaded.current || busy.current) return;
            inFlight = true; setReading(true); setError('');
            try {
                await pendingTrainingWrite(ctx.repo, metaKey).catch(() => {});
                if (!live || !isCurrent()) return;
                const saved = await ctx.repo.meta<DraftState>(metaKey);
                if (!live || !isCurrent()) return;
                let initial: DraftState = saved && Array.isArray(saved.drafts) && saved.edits ? saved : { drafts: [], edits: {} };
                const intent = readRecordIntent();
                if (intent?.draft?.id && intent.data?.sessionId === session.id && intent.data?.blockId === block.id && intent.data?.exerciseId === block.data.exerciseId) {
                    const actual = await ctx.repo.get('sets', intent.draft.id);
                    if (!live || !isCurrent()) return;
                    const { validateData } = await import('../../../../packages/domain/validate.ts');
                    if (!live || !isCurrent()) return;
                    const canonical = validateData('sets', intent.data);
                    let committed = !!actual && !actual.deletedAt && stableJson(actual.data) === stableJson(canonical);
                    if (!committed && !actual?.deletedAt && (actual?.revision ?? 0) === intent.expectedRevision) {
                        try { await ctx.write('sets', canonical, intent.draft.id, false, intent.expectedRevision); committed = true; }
                        catch { /* Restore the exact entered values for the existing retry/conflict flow. */ }
                    }
                    if (!live || !isCurrent()) return;
                    const drafts = initial.drafts.filter(draft => draft.id !== intent.draft.id);
                    const edits = { ...initial.edits };
                    delete edits[intent.draft.id];
                    if (!committed) {
                        if (actual || intent.expectedRevision > 0) edits[intent.draft.id] = intent.draft;
                        else drafts.push(intent.draft);
                        setError(t('這一組尚未儲存，輸入仍保留在這裡，請再試一次。'));
                    }
                    initial = { ...initial, drafts, edits };
                    await persistTrainingValue(ctx.repo, metaKey, initial);
                    if (!live || !isCurrent()) return;
                    clearRecordIntent();
                }
                const converted = convert(initial, true);
                current.current = converted; loaded.current = true;
                setState(converted);
            } catch {
                if (live && isCurrent()) setError(c('暫時無法讀取保留的輸入，請重試。', 'Saved input could not be loaded. Try again.', '保存した入力を読み込めません。再試行してください。'));
            } finally {
                inFlight = false;
                if (live && isCurrent()) setReading(false);
            }
        };
        retryRead.current = () => { void read(); };
        void read();
        return () => { live = false; mounted.current = false; };
    }, [ctx.repo, metaKey, ctx.user.id, ctx.privacyGeneration]);
    React.useEffect(() => {
        if (state) update(current.current);
    }, [fallbackUnit, exercise?.data.weightUnit, exercise?.data.timeUnit, exercise?.data.distanceUnit, exercise?.data.defaultSide]);
    React.useLayoutEffect(() => {
        const target = pendingFocus.current;
        if (!target || saving) return;
        const nextRow = sectionRef.current?.querySelector<HTMLTableRowElement>(`tr[data-draft-id="${target.id}"]`);
        const control = nextRow?.querySelector<HTMLInputElement>('input');
        if (control && !control.disabled) {
            control.focus({ preventScroll: !target.keyboard });
            control.select();
            pendingFocus.current = null;
        }
    }, [state, ctx.rows, saving]);

    function update(next: DraftState) {
        if (!isCurrent() || !loaded.current) return;
        next = convert({ ...current.current, ...next });
        current.current = next;
        setState(next);
        persistTrainingValue(ctx.repo, metaKey, next).catch(() => { if (isCurrent()) setError(t('這次輸入尚未保留，請重試儲存整次訓練。')); });
    }
    function chooseUnit(key: 'distanceUnit' | 'timeUnit', value: string) {
        const nextUnits = { ...units, [key]: value } as ExerciseUnits;
        unitsRef.current = nextUnits;
        setDisplayUnits({ ...displayUnits, [key]: value });
        const input = current.current;
        update({ ...input, drafts: input.drafts.map(draft => draftInUnits(draft, nextUnits)),
            edits: Object.fromEntries(Object.entries(input.edits).map(([id, draft]) => [id, draftInUnits(draft, nextUnits)])),
            ...(input.batch ? { batch: draftInUnits(input.batch, nextUnits) } : {}) });
    }
    function change(draft: Draft, row?: RecordRow, rendered?: Draft) {
        if (disabled || busy.current || !isCurrent() || !loaded.current) return;
        const state = current.current;
        const latest = row ? state.edits[row.id] : state.drafts.find(item => item.id === draft.id);
        if (rendered && latest) {
            // Apply the fields changed by this event to the current input, not its earlier render.
            let merged = latest;
            for (const [key, value] of Object.entries(draft.values)) if (value !== rendered.values[key]) merged = draftValue(merged, key, value);
            const changed = Object.fromEntries(Object.entries(draft).filter(([key, value]) => key !== 'values' && key !== 'base' && value !== rendered[key as keyof Draft]));
            draft = { ...merged, ...changed, values: merged.values };
        }
        recordedInputs.current.delete(draft.id);
        update(row ? { ...state, edits: { ...state.edits, [row.id]: draft } } : { ...state, drafts: state.drafts.map(item => item.id === draft.id ? draft : item) });
    }
    React.useLayoutEffect(() => {
        if (!state) return;
        const input = current.current;
        const merged = [...syncChanges].filter(([key, value]) => !value.conflicts.length && input.edits[key] === state.edits[key]);
        if (merged.length) update({ ...input, edits: { ...input.edits, ...Object.fromEntries(merged.map(([key, value]) => [key, value.draft])) } });
    }, [syncChanges]);
    function checkSyncConflicts() {
        const key = removedEdits[0]?.id || [...syncChanges].find(([, result]) => result.conflicts.length)?.[0];
        if (key) sectionRef.current?.querySelector<HTMLButtonElement>(`[data-sync-conflict="${key}"] button`)?.focus();
        return !key;
    }
    function resolveRemoved(edit: Draft, keep: boolean) {
        if (disabled || busy.current || !isCurrent() || !loaded.current) return;
        const input = current.current, edits = { ...input.edits }, positions = { ...input.positions };
        if (!edits[edit.id]) return;
        delete edits[edit.id]; delete positions[edit.id];
        const drafts = [...input.drafts];
        if (keep) {
            const { base, ...copy } = edit;
            drafts.push({ ...copy, id: id(), position: freshPosition(drafts, edits), added: true });
        }
        update({ ...input, edits, drafts, positions: Object.keys(positions).length ? positions : undefined });
    }
    const hasBatchInput = () => !current.current.batchQueued && !!current.current.batch && entered(current.current.batch);
    function restoreBatch() {
        if (!isCurrent() || disabled || busy.current || !loaded.current) return false;
        const state = current.current, draft = state.batch, count = state.batchCount ?? 1;
        if (!draft || !hasBatchInput()) return false;
        if (!Number.isInteger(count) || count < 1 || count > 50) { setError(t('組數請填 1 到 50。')); return false; }
        if (count > 5 && !confirm(t`確定要新增 ${count} 組？`)) return false;
        const position = freshPosition(state.drafts);
        const drafts = Array.from({ length: count }, (_, index) => ({ ...draft, added: true as const, id: index === 0 ? draft.id : id(), position: position + index, values: { ...draft.values }, tags: [...(draft.tags || [])] }));
        update({ ...state, drafts: [...state.drafts, ...drafts], batchQueued: true, batchQueuedInput: { draft, count } });
        setError('');
        return true;
    }
    function remainsPlanned(draft: Draft, row: RecordRow | undefined, options: SetEntrySaveOptions) {
        if (!options.preservePlanned || row && row.data.status !== 'planned') return false;
        if (!options.recordEdited || draft.values.status === 'planned') return true;
        if (effortOnly(draft)) return false;
        // In an after-training log, saving entered sets records the performance.
        // Untouched prescriptions are excluded by pendingEntries; incomplete rows stay pending.
        const fields = trackingFields(exercise, draftUnits(draft), observedValues);
        const complete = fields.every(field => field.optional || (field.key === 'weight' && draft.values.handMode === 'pair'
            ? !!draftHandWeights(draft) : draft.values[field.key] !== ''));
        const measured = fields.some(field => draftMetric(draft, field.key) !== null) || draft.values.effort !== '';
        return !complete || !measured;
    }
    function setData(draft: Draft, row: RecordRow | undefined, options: SetEntrySaveOptions = {}) {
        const values = draft.values, tags = setTags(draft.tags);
        const data = {
            ...row?.data, ...Object.fromEntries((['weight', 'reps', 'seconds', 'meters'] as const).map(key => [key, draftMetric(draft, key)])),
            sessionId: session.id, blockId: block.id, exerciseId: block.data.exerciseId, position: draft.position,
            setKind: effectiveSetKind(values.setKind), side: values.side, effort: numberOrNull(values.effort), effortScale: values.effortScale,
            ...(draft.prescriptionDecision ? { prescriptionDecision: draft.prescriptionDecision, prescriptionHistory: draft.prescriptionHistory || [] } : {}),
            note: values.note, status: remainsPlanned(draft, row, options) ? 'planned' : values.status || 'completed', ...(tags.length || row?.data.tags !== undefined ? { tags } : {}), ...advancedSetData(values, row?.data), ...draftHandWeightData(draft, row?.data),
        };
        validateTrainingMetadata('sets', data); validateTrainingPrescriptionMetadata(data); return data;
    }
    async function complete(draft: Draft, row: RecordRow | undefined, explicit = false, options: SetEntrySaveOptions = {}) {
        if (busy.current || !isCurrent()) return false;
        busy.current = true; setSaving(draft.id); setError('');
        let committed = false;
        try {
            const data = setData(draft, row, options);
            if (explicit) retainRecordIntent({ draft: { ...draft, ...(row ? { base: { revision: row.revision, data: row.data } } : {}) }, data, expectedRevision: row?.revision ?? 0 });
            await ctx.write('sets', data, draft.id, false, row?.revision ?? 0);
            committed = true;
            if (!isCurrent()) return false;
            const state = current.current;
            const latest = state.edits[draft.id] || state.drafts.find(item => item.id === draft.id);
            const acknowledged = !latest || stableJson(setData(latest, row, options)) === stableJson(data);
            const drafts = state.drafts.filter(item => item.id !== draft.id || !acknowledged);
            const edits = { ...state.edits };
            if (acknowledged) delete edits[draft.id];
            else recordedInputs.current.delete(draft.id);
            // Preserve a result chosen for a future Record action in the existing input draft.
            if (acknowledged && data.status === 'planned' && ['partial', 'failed'].includes(draft.values.status)) edits[draft.id] = draft;
            update({ ...state, drafts, edits });
            await pendingTrainingWrite(ctx.repo, metaKey);
            if (explicit) clearRecordIntent();
            return true;
        } catch {
            if (isCurrent()) {
                if (explicit && !committed) clearRecordIntent();
                setError(t('這一組尚未儲存，輸入仍保留在這裡，請再試一次。'));
            }
            return false;
        } finally { if (isCurrent()) { busy.current = false; setSaving(''); } }
    }
    async function recordSet(draft: Draft, row: RecordRow | undefined) {
        if (disabled || busy.current || !loaded.current || !isCurrent() || recordedInputs.current.has(draft.id) || !checkSyncConflicts()) return false;
        if (row && row.data.status !== 'planned' && !current.current.edits[row.id]) return false;
        draft = current.current.edits[draft.id] || current.current.drafts.find(item => item.id === draft.id) || draft;
        recordedInputs.current.add(draft.id);
        const firstRecord = !row || row.data.status === 'planned';
        const saved = await complete(draft, row, true);
        if (!saved) { recordedInputs.current.delete(draft.id); return false; }
        const settings = recordRowsByKind(ctx.rows, 'preferences').filter(item => item.userId === ctx.user.id && item.data.key === 'training_logging').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
        const exerciseRecorded = firstRecord && rows.every(item => item.draft.id === draft.id || item.row && item.row.data.status !== 'planned')
            && !current.current.drafts.length && !Object.keys(current.current.edits).length && !current.current.positions && !hasBatchInput();
        const keepingRest = settings?.data.timerEnabled === true || !!sectionRef.current?.querySelector('.set-rest-stopwatch[aria-pressed="true"]');
        if (exerciseRecorded && !keepingRest) {
            setRecentlyRecorded(null);
            setShowRecorded(false);
        } else setRecentlyRecorded(draft.id);
        if (firstRecord && settings?.data.timerEnabled === true) {
            const seconds = Number(advancedSetData(draft.values, row?.data).restSeconds ?? block.data.restSeconds ?? exercise?.data.restSeconds ?? settings.data.defaultRestSeconds ?? 90);
            if (seconds > 0) requestRestTimer(session.id, block.id, seconds);
        }
        return true;
    }
    async function unrecordSet(draft: Draft, row: RecordRow | undefined) {
        if (!row || row.data.status === 'planned' || disabled || busy.current || !loaded.current || !isCurrent() || !checkSyncConflicts()) return false;
        const saved = await complete({ ...draft, values: { ...draft.values, status: 'planned' } }, row, true);
        if (saved) recordedInputs.current.delete(draft.id);
        return saved;
    }
    async function remove(draft: Draft, row: RecordRow | undefined, index: number, confirmed = false): Promise<boolean> {
        if (disabled || busy.current || !isCurrent() || !loaded.current) return false;
        if (row && !confirmed) {
            ctx.modal(t('刪除這一組'), <TrainingDeleteConfirm ctx={ctx} date={session.data.date} name={(exerciseName(block.data.nameSnapshot) || exerciseName(exercise?.data.name) || t('動作')) + ' · ' + t`第 ${index + 1} 組`} count={1} onDelete={() => remove(draft, row, index, true)} errorMessage={() => t('這一組尚未刪除，請重試。')}/>);
            return false;
        }
        if (row) {
            busy.current = true; setSaving(row.id); setError('');
            try { await ctx.write('sets', {}, row.id, true); }
            catch { if (isCurrent()) setError(t('這一組尚未刪除，請重試。')); return false; }
            finally { if (isCurrent()) { busy.current = false; setSaving(''); } }
            if (!isCurrent()) return false;
        }
        const state = current.current, edits = { ...state.edits }, positions = { ...state.positions };
        delete edits[draft.id]; delete positions[draft.id];
        update({ ...state, drafts: state.drafts.filter(item => item.id !== draft.id), edits, positions: Object.keys(positions).length ? positions : undefined });
        setRemovedDraft(row ? null : draft);
        setRemovedSet(row && ctx.repo.restoreSet ? { id: row.id, index } : null);
        setOrderAnnouncement(row && !ctx.repo.restoreSet ? c(`第 ${index + 1} 組已刪除。`, `Set ${index + 1} deleted.`, `セット ${index + 1} を削除しました。`) : c(`第 ${index + 1} 組已刪除，可復原。`, `Set ${index + 1} deleted. Undo is available.`, `セット ${index + 1} を削除しました。元に戻せます。`));
        return true;
    }
    async function restoreRemovedSet() {
        if (!removedSet || !ctx.repo.restoreSet || !loaded.current || !isCurrent() || disabled || busy.current) return;
        busy.current = true; setSaving(removedSet.id); setError('');
        try {
            const row = await ctx.repo.get('sets', removedSet.id);
            if (!isCurrent()) return;
            if (!row || row.userId !== ctx.user.id || row.data.blockId !== block.id) throw Error(t('找不到這一組。'));
            if (row.deletedAt) await ctx.repo.restoreSet(row.id, row.data, row.revision);
            if (!isCurrent()) return;
            await ctx.refresh();
            if (!isCurrent()) return;
            setShowRecorded(true);
            setRemovedSet(null);
            setOrderAnnouncement(c(`第 ${removedSet.index + 1} 組已復原。`, `Set ${removedSet.index + 1} restored.`, `セット ${removedSet.index + 1} を元に戻しました。`));
        } catch {
            if (isCurrent()) setError(c('這一組尚未復原，請再試一次。', 'The set could not be restored. Try again.', 'セットを元に戻せませんでした。もう一度お試しください。'));
        } finally { if (isCurrent()) { busy.current = false; setSaving(''); } }
    }
    function restoreRemovedDraft() {
        if (!removedDraft || !loaded.current || !isCurrent() || disabled || busy.current) return;
        update({ ...current.current, drafts: [...current.current.drafts, removedDraft] });
        setRemovedDraft(null);
    }
    function addSet(event?: React.MouseEvent<HTMLButtonElement>) {
        if (!loaded.current || !isCurrent() || disabled || busy.current) return;
        const input = current.current;
        const slots = [...sets.map(row => input.edits[row.id] || draftFrom(row.data, row.data.position ?? 0, row.id, unitsRef.current)),
            ...input.drafts.filter((draft: Draft) => (draft.added || entered(draft)) && !sets.some(row => row.id === draft.id))].sort((a, b) => a.position - b.position || a.id.localeCompare(b.id));
        const last = slots.at(-1);
        const position = freshPosition(input.drafts, input.edits);
        const next = last ? nextDraftFromPrevious(position, last, unitsRef.current.defaultSide) : nextDraft(position, undefined, unitsRef.current);
        const draft: Draft = { ...next, added: true };
        pendingFocus.current = event?.detail === 0 ? { id: draft.id, keyboard: true } : null;
        update({ ...input, drafts: [...input.drafts, draft] });
        setError('');
    }
    function bringPrevious() {
        if (!loaded.current || !isCurrent() || disabled || busy.current) return;
        const next = stagePreviousSets(referenceSets, sets, current.current, exercise, units);
        const existingIds = new Set([...sets.map(row => row.id), ...current.current.drafts.map(draft => draft.id)]);
        const count = next.drafts.filter(draft => !existingIds.has(draft.id)).length;
        if (count > 5 && !confirm(t`確定要新增 ${count} 組？`)) return;
        update(next);
    }
    const localDrafts = (state?.drafts || []).filter((draft: Draft) => (draft.added || entered(draft)) && !sets.some(row => row.id === draft.id));
    const rows: { row: RecordRow | undefined; draft: Draft }[] = [
        ...sets.map(row => ({ row, draft: state?.edits[row.id] ? state.edits[row.id] : draftFrom(row.data, row.data.position ?? 0, row.id, units) })),
        ...localDrafts.map(draft => ({ row: undefined, draft: draft })),
    ].sort((a, b) => a.draft.position - b.draft.position || a.draft.id.localeCompare(b.draft.id));
    const setIds = rows.map(({ draft }) => draft.id);
    function reorderSet(source: string, target: string) {
        if (disabled || busy.current || !isCurrent() || !loaded.current) return false;
        const next = moveTrainingItem(setIds, source, target);
        if (!next) return false;
        const byId = new Map(next.map((id, index) => [id, index]));
        const reposition = (draft: Draft) => byId.has(draft.id) ? { ...draft, position: byId.get(draft.id)! } : draft;
        const positions = Object.fromEntries(storedSets.flatMap(row => byId.get(row.id) === row.data.position ? [] : [[row.id, byId.get(row.id)!]]));
        const input = current.current;
        update({ drafts: input.drafts.map(reposition), edits: Object.fromEntries(Object.entries(input.edits).map(([id, draft]) => [id, reposition(draft)])), positions: Object.keys(positions).length ? positions : undefined });
        const from = setIds.indexOf(source) + 1, to = next.indexOf(source) + 1;
        setOrderAnnouncement(c(`第 ${from} 組移到第 ${to} 組`, `Set ${from} moved to position ${to}`, `セット ${from} を ${to} 番目に移動`));
        return true;
    }
    const isBackoffAnchor = !!block.data.prescriptionId && ctx.rows.some(row => row.kind === 'sets' && row.userId === ctx.user.id && !row.deletedAt && row.data.sessionId === session.id && row.data.exerciseId === block.data.exerciseId && (row.data.loadPrescription || row.data.plannedSnapshot?.loadPrescription)?.anchorTargetId === block.data.prescriptionId);
    const anchorSaving = React.useRef(false);
    async function saveAnchor() {
        if (anchorSaving.current || disabled || busy.current || !loaded.current || !isCurrent() || !checkSyncConflicts()) return;
        anchorSaving.current = true;
        try {
            const staged = pendingEntries();
            for (const { draft } of staged) {
                const missing = trackingFields(exercise, draftUnits(draft), observedValues).find(field => !field.optional && draft.values[field.key] === '');
                if (missing) { setError(t('請填寫每組必要數值。RPE／RIR 可留空。')); return; }
                setData(draft, staged.find(item => item.draft.id === draft.id)?.row);
            }
            if (current.current.positions && ctx.writeBatch) {
                const prepared = prepare();
                busy.current = true; setSaving('anchor');
                try {
                    const commit = await prepared;
                    if (!isCurrent()) return;
                    if (commit.writes.length) await ctx.writeBatch(commit.writes);
                    await commit.acknowledge();
                } finally { if (isCurrent()) { busy.current = false; setSaving(''); } }
            } else for (const { draft, row } of staged) if (!await complete(draft, row)) return;
        } catch (reason) { if (isCurrent()) setError(reason instanceof Error ? reason.message : t('這一組尚未儲存，輸入仍保留在這裡，請再試一次。')); }
        finally { anchorSaving.current = false; }
    }
    const pendingEntries = (options: SetEntrySaveOptions = {}) => [
        ...sets.filter(row => row.data.status === 'planned' ? !options.preservePlanned || !!current.current.edits[row.id] : !!current.current.edits[row.id]).map(row => ({ row, draft: current.current.edits[row.id] || draftFrom(row.data, row.data.position ?? 0, row.id, unitsRef.current) })),
        ...current.current.drafts.filter((draft: Draft) => (draft.added || entered(draft)) && !sets.some(row => row.id === draft.id && (row.data.status !== 'planned' || options.preservePlanned))).map(draft => ({ row: undefined, draft })),
    ].sort((a, b) => a.draft.position - b.draft.position || a.draft.id.localeCompare(b.draft.id));
    function requireReadySets() {
        if (!isCurrent() || !loaded.current || busy.current) throw Error(t('這次訓練尚未準備完成。'));
        if (!checkSyncConflicts()) throw Error(c('請先選擇這組要保留的數值。', 'Choose which set values to keep.', 'このセットで残す値を選んでください。'));
        if (hasBatchInput()) throw Error(t('請先恢復保留的組數。'));
    }
    async function prepare(options: SetEntrySaveOptions = {}): Promise<SetEntryCommit> {
        requireReadySets();
        await persistTrainingValue(ctx.repo, metaKey, current.current);
        if (!isCurrent()) throw Error(t('這次訓練已關閉。'));
        const positions = current.current.positions;
        const staged = pendingEntries(options);
        const originals = new Map(storedSets.map(row => [row.id, row]));
        // A local write can rebase the draft before its acknowledgment. Compare
        // the submitted field values, so a revision-only rebase is not a new edit.
        const submittedData = new Map(staged.map(({ draft, row }) => [draft.id, stableJson(setData(draft, row))]));
        const submitted = (draft: Draft) => submittedData.get(draft.id) === stableJson(setData(draft, originals.get(draft.id)));
        const writes: SetEntryCommit['writes'] = staged.flatMap(({ draft, row }) => {
            const data = setData(draft, row, options), original = originals.get(draft.id);
            return original && stableJson(original.data) === stableJson(data) ? [] : [{ kind: 'sets' as const, data, entityId: draft.id, expectedRevision: row?.revision || 0 }];
        });
        for (const row of storedSets) {
            const position = positions?.[row.id];
            if (position !== undefined && position !== row.data.position && !submittedData.has(row.id)) writes.push({ kind: 'sets', data: { ...row.data, position }, entityId: row.id, expectedRevision: row.revision });
        }
        return { writes, async acknowledge() {
            if (!isCurrent()) return;
            const state = current.current, drafts = state.drafts.filter(draft => !submittedData.has(draft.id)), edits = { ...state.edits };
            const retainResult = (draft: Draft) => remainsPlanned(draft, originals.get(draft.id), options) && ['partial', 'failed'].includes(draft.values.status);
            for (const [entityId, draft] of Object.entries(edits)) if (submitted(draft) && !retainResult(draft)) delete edits[entityId];
            // Only rows created by this commit can have newer input staged as a new draft.
            // A draft left by an immediate reload of an earlier save must not replace a saved-row edit.
            for (const draft of state.drafts) if (!originals.has(draft.id) && submittedData.has(draft.id) && (!submitted(draft) || retainResult(draft)) && !edits[draft.id]) edits[draft.id] = draft;
            update({ ...state, drafts, edits, positions: state.positions === positions ? undefined : state.positions });
            await pendingTrainingWrite(ctx.repo, metaKey);
        } };
    }
    React.useLayoutEffect(() => {
        register(block.id, {
            ready: () => loaded.current,
            readTemplateSets() {
                requireReadySets();
                return rows.map(({ row, draft }) => row && !current.current.edits[row.id] ? row.data : setData(draft, row));
            },
            preserve() {
                if (!isCurrent() || !loaded.current || busy.current) return Promise.reject(Error(t('請等這一組處理完成後再更換動作。')));
                return persistTrainingValue(ctx.repo, metaKey, current.current).then(() => {});
            },
            pendingSetIds: () => [...Object.keys(current.current.edits), ...current.current.drafts.map(draft => draft.id)],
            hasPending: (options: SetEntrySaveOptions = {}) => !!pendingEntries(options).length || !!Object.keys(current.current.edits).length || !!current.current.positions || hasBatchInput(),
            prepare,
            plannedCount(options: SetEntrySaveOptions = {}) {
                const pending = new Map(pendingEntries(options).map(entry => [entry.draft.id, entry]));
                return sets.filter(row => {
                    const entry = pending.get(row.id);
                    return entry ? remainsPlanned(entry.draft, row, options) || entry.draft.values.status === 'planned' : row.data.status === 'planned';
                }).length + [...pending.values()].filter(entry => !entry.row && remainsPlanned(entry.draft, undefined, options)).length;
            },
            count: () => sets.length + current.current.drafts.filter((draft: Draft) => (draft.added || entered(draft)) && !sets.some(row => row.id === draft.id)).length + removedEdits.length + (hasBatchInput() ? Math.max(1, current.current.batchCount ?? 1) : 0),
            validate(options: SetEntrySaveOptions = {}) {
                if (!isCurrent() || disabled || busy.current || !checkSyncConflicts()) return false;
                if (!loaded.current) { if (!error) setError(t('正在讀取記組資料…')); return false; }
                if (hasBatchInput()) { setError(t('請先恢復保留的組數。')); sectionRef.current?.querySelector<HTMLButtonElement>('.set-recover-input')?.focus(); return false; }
                for (const { draft, row } of pendingEntries(options)) {
                    if (!setResults.some(([value]) => value === (draft.values.status || 'completed'))) { setError(t('請選擇每組的結果。')); return false; }
                    const effort = Number(draft.values.effort);
                    const planned = remainsPlanned(draft, row, options);
                    const invalidField = !planned && !effortOnly(draft) && trackingFields(exercise, draftUnits(draft), observedValues).find(field => !field.optional && (field.key === 'weight' && draft.values.handMode === 'pair' ? !draftHandWeights(draft) : draft.values[field.key] === ''));
                    if (invalidField || draft.values.effort !== '' && (!Number.isFinite(effort) || effort < 0 || effort > 10)) {
                        setError(t('請填寫每組必要數值。RPE／RIR 可留空。'));
                        const control = sectionRef.current?.querySelector<HTMLInputElement>(`tr[data-draft-id="${draft.id}"] input${invalidField ? `[name="${invalidField.key}"]` : ''}`);
                        control?.focus(); return false;
                    }
                    const inputs = sectionRef.current?.querySelectorAll<HTMLInputElement>(`tr[data-draft-id="${draft.id}"] input`);
                    if (inputs && !Array.from(inputs).filter(input => !planned || input.value !== '').every(input => input.reportValidity())) return false;
                }
                setError(''); return true;
            },
            async save(options: SetEntrySaveOptions = {}) {
                if (!isCurrent()) throw Error(t('這次訓練已關閉。'));
                if (!checkSyncConflicts()) throw Error(c('請先選擇這組要保留的數值。', 'Choose which set values to keep.', 'このセットで残す値を選んでください。'));
                if (!loaded.current) throw Error(t('暫時無法讀取保留的輸入，請重新開啟這次訓練。'));
                if (hasBatchInput()) throw Error(t('請先恢復保留的組數。'));
                await persistTrainingValue(ctx.repo, metaKey, current.current);
                if (!isCurrent()) throw Error(t('這次訓練已關閉。'));
                for (const { draft, row } of pendingEntries(options)) if (!await complete(draft, row, false, options)) throw Error(t('部分組數尚未儲存，請重試。'));
            },
        });
    });
    React.useEffect(() => () => register(block.id, null), [block.id, register]);
    const savedSetIds = sets.map(row => row.id).sort().join(',');
    React.useEffect(() => {
        if (!state || !loaded.current) return;
        let disposed = false;
        void (async () => { for (const row of sets) {
            const key = `training-video-draft:${block.id}:${row.id}`, ids = await ctx.repo.meta<string[]>(key);
            if (!ids?.length || disposed || !isCurrent()) continue;
            const links = ctx.repo.readScopedView ? await readScopedRows(ctx, [{ kinds: ['media_links'], targetKind: 'sets', targetIds: [row.id] }]) : await ctx.repo.list('media_links');
            for (const mediaId of ids) { if (disposed || !isCurrent()) return; if (!links.some(link => !link.deletedAt && link.data.mediaId === mediaId && link.data.targetKind === 'sets' && link.data.targetId === row.id)) await ctx.write('media_links', { schemaVersion: 1, mediaId, targetKind: 'sets', targetId: row.id, note: '' }); }
            await ctx.repo.meta(key, null);
        } })().catch(reason => { if (!disposed && isCurrent()) setError(reason.message); });
        return () => { disposed = true; };
    }, [savedSetIds, !!state, ctx.repo, ctx.user.id, ctx.privacyGeneration, block.id]);
    const recoveryCount = state?.batchCount ?? 1;
    const recordedCount=rows.filter(({row})=>row&&row.data.status!=='planned').length;
    const linkedPlan=recordRowsByKind(ctx.rows,'plan_versions').find(row=>row.id===(block.data.referencePlanVersionId||session.data.planVersionId)&&row.userId===ctx.user.id&&!row.deletedAt);
    const planTargets=linkedPlan?.data.targets||[];
    const referencedTarget=Number.isInteger(block.data.referenceTargetIndex)?planTargets[block.data.referenceTargetIndex]:undefined;
    const plannedTarget=referencedTarget?.exerciseId===block.data.exerciseId?referencedTarget:planTargets.find((target:any)=>block.data.prescriptionId?target.prescriptionId===block.data.prescriptionId:target.exerciseId===block.data.exerciseId);
    const nextIndex=rows.findIndex(({row})=>!row||row.data.status==='planned'||!!state?.edits[row.id]);
    const sharedColumns = fields.length === 2 && fields[0].key === 'weight' && fields[1].key === 'reps' && rows.every(({ draft }) => {
        const shown = syncChanges.get(draft.id)?.draft || draft;
        const own = trackingFields(exercise, draftUnits(shown), observedValues);
        return shown.values.handMode !== 'pair' && own.length === fields.length && own.every((field, index) => field.key === fields[index].key && field.label === fields[index].label);
    });
    const foldedBlock=recordedCount===rows.length&&rows.length>0&&!showRecorded&&!recentlyRecorded&&!Object.keys(state?.edits||{}).length;
    const blockContext = <p className="block-context">{recordedCount>0&&<button type="button" className="set-completed-toggle" aria-label={recordedCount+' '+c('組已記錄','recorded','セット記録済み')+', '+(showRecorded?c('收合已記錄','Hide recorded sets','記録済みを閉じる'):c('查看已記錄','Show recorded sets','記録済みを表示'))} aria-expanded={showRecorded} onClick={()=>{ if (showRecorded) setRecentlyRecorded(null); setShowRecorded(value=>!value); }}><span>{recordedCount}</span>{' '}<span className="set-completed-label">{c('組已記錄','recorded','セット記録済み')}</span><Icon name="arrow" size={12}/></button>}<span className="set-block-metadata">{sharedColumns ? fields[0].label : [equipment ?? exercise?.data.equipment, recordedCount ? '' : c(rows.length + ' 組', rows.length + ' sets', rows.length + ' セット')].filter(Boolean).join(' · ')}</span>{fields.some(field => field.key === 'meters') && <select className="set-unit-select" aria-label={c('距離單位', 'Distance unit', '距離単位')} value={units.distanceUnit} disabled={disabled || !!saving} onChange={event => chooseUnit('distanceUnit', event.target.value)}><option value="km">km</option><option value="m">m</option></select>}{fields.some(field => field.key === 'seconds') && <select className="set-unit-select" aria-label={c('時間單位', 'Time unit', '時間単位')} value={units.timeUnit} disabled={disabled || !!saving} onChange={event => chooseUnit('timeUnit', event.target.value)}><option value="min">min</option><option value="s">s</option></select>}</p>;
    return <section ref={sectionRef} className={"block-panel routine-block"+(foldedBlock?" is-recorded-block":"")} data-recorded-folded={foldedBlock} aria-label={t`${exerciseName(block.data.nameSnapshot)}記組`} aria-busy={!!saving || reading}>
        <header><div className="set-block-heading"><ExerciseThumbnail ctx={ctx} exercise={exercise} mediaId={mediaId} playing={false}/><div className="set-block-title"><h2>{onAnalysis ? <button type="button" className="exercise-analysis-link" disabled={disabled || !!saving || !state} aria-label={strengthCopy(`分析 ${exerciseName(block.data.nameSnapshot)}`, `Analyze ${exerciseName(block.data.nameSnapshot)}`)} onClick={onAnalysis}>{exerciseName(block.data.nameSnapshot)}</button> : exerciseName(block.data.nameSnapshot)}</h2>{foldedBlock && blockContext}</div></div>{headerAction}</header>
        <div className="set-entry-body">
        {!foldedBlock && <div className="set-entry-context">{blockContext}
        {plannedTarget&&session.data.status==='active'&&<div className="set-plan-reference">
            <strong>{c('課表','Plan','プラン')}</strong><span>{planPrescriptionGroups(plannedTarget,exercise,units.weightUnit).map(group=>group.count+' × '+group.text).join(' / ')}</span>
        </div>}</div>}
        <span className="sr-only" role="status">{orderAnnouncement}</span>
        {!state ? !error && <p className="pad muted">{t("正在讀取記組資料…")}</p> : !!rows.length && <div className="table-scroll routine-table-wrap"><table className="set-table routine-set-table" data-fields={fields.length} data-shared-columns={sharedColumns || undefined} data-reorder-list>
            <thead><tr><th scope="col" className="set-number">{t("組")}</th><th scope="col" className="previous-cell">{t("前次紀錄")}</th>{fields.map(field => <th scope="col" className={'metric-cell metric-' + field.key} key={field.key}>{sharedColumns && field.key === 'weight' ? units.weightUnit + (exercise?.data.weightMode === 'per_hand' ? c('/單手', '/hand', '/片手') : '') : field.label}</th>)}<th scope="col" className="set-effort-cell">{effortScale}</th><th scope="col" className="row-options"><span className="sr-only">{t("更多操作")}</span></th></tr></thead>
            {rows.map(({ row, draft }, index) => {
                const draftKey = `training-video-draft:${block.id}:${draft.id}`;
                const conflict = syncChanges.get(draft.id);
                const original = storedById.get(draft.id);
                const choice = original && conflict?.conflicts.length ? reconcileSetEdit(draft, original, true).draft : undefined;
                const addedVideo = async (asset: RecordRow, replacedSourceId?: string) => {
                    if (row) return;
                    const ids = (await ctx.repo.meta<string[]>(draftKey) || []).filter(id => id !== replacedSourceId);
                    await ctx.repo.meta(draftKey, [...new Set([...ids, asset.id])]);
                    const saved = await ctx.repo.get('sets', draft.id);
                    if (saved && !saved.deletedAt && saved.userId === ctx.user.id) {
                        await ctx.write('media_links', { schemaVersion: 1, mediaId: asset.id, targetKind: 'sets', targetId: draft.id, note: '' });
                        await ctx.repo.meta(draftKey, ids);
                    }
                };
                return <SetInputRow key={draft.id} compactActions={sharedColumns} hidden={!showRecorded&&draft.id!==recentlyRecorded&&!!row&&row.data.status!=='planned'&&!state.edits[row.id]} next={index===nextIndex} draft={conflict?.draft || draft} index={index} effortScale={effortScale}
                    syncConflict={row && conflict && choice && <div className="notice set-sync-choice" data-sync-conflict={row.id} role="group" aria-label={c(`第 ${index + 1} 組的同步差異`, `Sync differences for set ${index + 1}`, `セット ${index + 1} の同期差分`)}>
                        <strong>{draft.base === null ? c('草稿與同步紀錄不同', 'The draft differs from the synced set', '下書きと同期済みのセットが異なります') : c('另一裝置也修改了這組', 'Another device edited this set', '別の端末でもこのセットが編集されました')}</strong>
                        <p>{c('我的輸入', 'My input', '自分の入力')} · {conflictValues(conflict.conflicts, conflict.draft)}</p>
                        <p>{c('同步紀錄', 'Synced set', '同期済みのセット')} · {conflictValues(conflict.conflicts, choice)}</p>
                        <div className="button-row"><Button kind="small" disabled={!!saving || disabled} onClick={() => change(choice, row)}>{c('採用同步值', 'Use synced values', '同期した値を使う')}</Button>
                            <Button kind="small" disabled={!!saving || disabled} onClick={() => change(conflict.draft, row)}>{c('保留我的修改', 'Keep my edits', '自分の変更を残す')}</Button></div>
                    </div>}
                    reorder={ctx.writeBatch && rows.length > 1 ? { before: setIds[index - 1], after: setIds[index + 1], move: target => reorderSet(draft.id, target) } : undefined}
                    fields={trackingFields(exercise, draftUnits(draft), observedValues)} showUnits={fields.some((field, index) => field.label !== trackingFields(exercise, draftUnits(draft), observedValues)[index]?.label)} exercise={exercise} previous={suggestion(draft)} busy={!!saving || disabled || !!choice} saving={saving === draft.id} planned={!!row && row.data.status === 'planned'} previouslyRecorded={!!row && row.data.status !== 'planned'} onRecord={() => recordSet(draft, row)} onUnrecord={() => unrecordSet(draft, row)} recorded={!!row && row.data.status !== 'planned' && !state.edits[row.id]} onChange={next => change(next, row, draft)} onComplete={keyboard => {
                    const next = rows[index + 1];
                    if (next && keyboard) pendingFocus.current = { id: next.draft.id, keyboard: true };
                    else sectionRef.current?.querySelector<HTMLButtonElement>('.add-set-row')?.focus();
                    setState({ ...current.current });
                }} onRemove={() => remove(draft, row, index)}
                    recordAction={<TrainingRecordButton ctx={ctx} target={row ? { kind: 'sets', id: row.id } : undefined} draftKey={draftKey} playExisting disabled={!!saving || disabled} label={c(`錄製第 ${index + 1} 組影片`, `Record video for set ${index + 1}`, `セット ${index + 1} を録画`)} onAdded={addedVideo}/>}
                    mediaAction={<><TrainingRecordButton ctx={ctx} target={row ? { kind: 'sets', id: row.id } : undefined} draftKey={draftKey} mode="upload" disabled={!!saving || disabled} label={c(`上傳第 ${index + 1} 組影片`, `Upload video for set ${index + 1}`, `セット ${index + 1} の動画を追加`)} onAdded={addedVideo}/><TrainingMediaButton ctx={ctx} target={row} disabled={!!saving || disabled} label={c('所有附件', 'All attachments', 'すべての添付ファイル')} accessibleLabel={c(`第 ${index + 1} 組圖片與影片`, `Images and videos for set ${index + 1}`, `セット ${index + 1} の写真・動画`)}/></>}/>;
            })}
        </table></div>}
        <div className="set-block-tools"><SetRestStopwatch ctx={ctx} blockId={block.id} disabled={disabled}/>{!!referenceSets.length && <div className="set-previous-tools"><Button kind="small use-previous-sets" aria-label={t("帶入上次紀錄")} disabled={!state || !!saving || disabled} onClick={bringPrevious}>{c('上次組數','Previous','前回のセット')}</Button><ActionMenu label={t`查看前次 ${referenceSets.length} 組`} className="set-previous-menu"><div className="chart-menu-items set-previous-history"><time dateTime={history!.session.data.date}>{history!.session.data.date}</time><ol>{referenceSets.map((row, index) => <li key={row.id}><span className={'set-badge ' + row.data.setKind}>{index + 1}</span><div><strong>{setSummary(row.data, exercise)}</strong><small>{setAnnotation(row.data, row.data.tags, true)}</small></div></li>)}</ol></div></ActionMenu></div>}
                <div className="set-add-actions"><Button kind="small add-set-row" aria-label={t("新增組")} title={t("新增組")} data-ux-action="add_set" disabled={!state || !!saving || disabled} onClick={addSet} onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
            if (event.key !== 'Enter') return;
            if (event.repeat || addHeld.current) { event.preventDefault(); event.stopPropagation(); } else addHeld.current = true;
        }} onKeyUp={(event: React.KeyboardEvent<HTMLButtonElement>) => { if (event.key === 'Enter') addHeld.current = false; }} onBlur={() => { addHeld.current = false; }}><Icon name="plus" size={18}/><span className="set-add-label">{t('新增組')}</span></Button>{(removedDraft || removedSet) && <Button kind="text small undo-set-delete" disabled={!!saving || disabled} onClick={() => removedSet ? void restoreRemovedSet() : restoreRemovedDraft()}>{c('復原刪除', 'Undo delete', '削除を元に戻す')}</Button>}</div>
{state && definition && <TrainingPrescription ctx={ctx} session={session} block={block} exercise={definition} targets={trainingPrescriptionTargets(sets, state, units)} disabled={!!saving || disabled} onApply={async (decision, targetIds) => {
            if (!isCurrent() || !loaded.current || disabled || busy.current) throw Error(c('這次訓練已關閉，請重新開啟。', 'Reopen this training session.', 'このトレーニングを開き直してください。'));
            const next = stageTrainingPrescription({ state: current.current, sets, exercise: definition, block, decision, targetIds, units: unitsRef.current });
            update({ ...current.current, ...next });
            await pendingTrainingWrite(ctx.repo, metaKey);
        }}/>}
        </div>
        {isBackoffAnchor && state && !!pendingEntries().length && <Button kind="small" disabled={!!saving || disabled} onClick={() => void saveAnchor()}>{c('儲存主組', 'Save top set', '主セットを保存')}</Button>}
        </div>

        {removedEdits.map(edit => <div key={edit.id} className="notice set-sync-choice" data-sync-conflict={edit.id}>
            <strong>{c('這組已從訓練移除', 'This set was removed from the workout', 'このセットはトレーニングから削除されました')}</strong>
            <p>{[setSummary({ ...edit.values, ...Object.fromEntries(fields.map(field => [field.key, draftMetric(edit, field.key)])) }, exercise), setAnnotation(edit.values, edit.tags)].filter(Boolean).join(' · ')}</p>
            <div className="button-row"><Button kind="small" disabled={!!saving || disabled} onClick={() => resolveRemoved(edit, true)}>{c('保留為新組', 'Keep as a new set', '新しいセットとして残す')}</Button>
                <Button kind="text small" disabled={!!saving || disabled} onClick={() => resolveRemoved(edit, false)}>{c('捨棄這組草稿', 'Discard this draft set', 'この下書きを破棄')}</Button></div>
        </div>)}
        {state && hasBatchInput() && <div className="set-recover-input-wrap">{(!Number.isInteger(recoveryCount) || recoveryCount < 1 || recoveryCount > 50) && <label className="field"><span>{t('組數')}</span><input type="number" aria-label={t('恢復組數')} min="1" max="50" step="1" value={Number.isFinite(recoveryCount) ? recoveryCount : ''} disabled={!!saving || disabled} onChange={event => update({ ...current.current, batchCount: Number(event.target.value) })}/></label>}<Button kind="text small set-recover-input" disabled={!!saving || disabled} onClick={restoreBatch}>{Number.isInteger(recoveryCount) && recoveryCount >= 1 && recoveryCount <= 50 ? t`恢復 ${recoveryCount} 組` : t('恢復輸入')}</Button></div>}
        {error && <div className="error-box" role="alert">{t(error)}{!state && <Button kind="small" disabled={reading || !!saving} onClick={() => { if (isCurrent()) retryRead.current(); }}>{c('重試', 'Retry', '再試行')}</Button>}</div>}
    </section>;
}

/** Keep the native edit transaction while synchronizing explicit external value changes. */
function SetMetricInput({ value, beforeEdit, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { beforeEdit?: (value: string) => void }) {
    const input = React.useRef<HTMLInputElement>(null);
    const initial = React.useRef(value);
    const prepare = React.useRef(beforeEdit); prepare.current = beforeEdit;
    React.useLayoutEffect(() => {
        const node = input.current; if (!node) return;
        const start = () => prepare.current?.(node.value);
        node.addEventListener("beforeinput", start);
        return () => node.removeEventListener("beforeinput", start);
    }, []);
    React.useLayoutEffect(() => {
        if (!input.current) return;
        const next = String(value ?? '');
        if (input.current.value !== next) input.current.value = next;
    }, [value]);
    return <input {...props} ref={input} defaultValue={initial.current}/>;
}

function SetInputRow({ hidden, next, compactActions, draft, index, effortScale, fields, showUnits, exercise, previous, busy, saving, planned, recorded = false, previouslyRecorded = false, onRecord, onUnrecord, onChange, onComplete, onRemove, mediaAction, recordAction, reorder, syncConflict }: {
    hidden?:boolean; next?:boolean; compactActions?:boolean;
    draft: Draft; index: number; effortScale: TrainingEffortScale; fields: ReturnType<typeof trackingFields>; showUnits: boolean; exercise?: RecordRow; previous?: RecordRow;
    busy: boolean; saving: boolean; planned: boolean; recorded?: boolean; previouslyRecorded?: boolean; onRecord: () => Promise<boolean>; onUnrecord: () => Promise<boolean>; onChange: (draft: Draft) => void; onComplete: (keyboard: boolean) => void; onRemove: () => void; mediaAction?: React.ReactNode; recordAction?: React.ReactNode;
    reorder?: { before?: string; after?: string; move: (targetId: string) => boolean }; syncConflict?: React.ReactNode;
}) {
    const combinedActions = false;
    const wideMetrics = compactActions && fields.some(field => String(draft.values[field.key] ?? '').length > (field.key === 'weight' ? 4 : 3));
    const moreLabel = t`編輯第 ${index + 1} 組`;
    const [expanded, setExpanded] = React.useState(false);
    const [editingNote, setEditingNote] = React.useState(false);
    const enterHeld = React.useRef(false);
    React.useEffect(() => {
        if (typeof window === 'undefined') return;
        const release = () => { enterHeld.current = false; };
        window.addEventListener('blur', release);
        return () => window.removeEventListener('blur', release);
    }, []);
    const rowRef = React.useRef<HTMLTableRowElement>(null);
    const detailsRef = React.useRef<HTMLTableRowElement>(null);
    const noteRef = React.useRef<HTMLTextAreaElement>(null);
    const detailsId = React.useId();
    const units = draftUnits(draft), unit = units.weightUnit;
    const setValue = (key: string, value: string) => onChange(draftValue(draft, key, value));
    const shownEffort = effortDisplayValue(draft.values.effort, draft.values.effortScale, effortScale);
    const flippedWeight = flipWeightSign(draft.values.weight ?? '');
    const syncWeightValidity = (input: HTMLInputElement) => {
        const value = input.value;
        input.setCustomValidity(value !== '' && (!Number.isFinite(Number(value)) || Number(value) < Number(convertUnit(-5000, 'kg', unit).toFixed(9)) || Number(value) > Number(convertUnit(5000, 'kg', unit).toFixed(9))) ? t('請輸入有效重量。') : '');
    };
    React.useLayoutEffect(() => {
        const input = rowRef.current?.querySelector<HTMLInputElement>('input[name="weight"]');
        if (input) syncWeightValidity(input);
    }, [draft.values.weight, unit]);
    const pairMode = draft.values.handMode === 'pair';
    const validInputs = () => (!pairMode || !!draftHandWeights(draft)) && [...Array.from(rowRef.current?.querySelectorAll('input') || []), ...Array.from(detailsRef.current?.querySelectorAll('input') || [])].every(input => input.reportValidity());
    const finish = (keyboard: boolean) => { if (validInputs()) onComplete(keyboard); };
    const record = async (keyboard = false) => {
        if (recorded || !validInputs()) return false;
        const saved = await onRecord();
        if (saved) requestAnimationFrame(() => {
            const row = rowRef.current;
            if (!row?.closest('tbody')?.hidden) return;
            const next = row.closest('.workout-exercises')?.querySelector<HTMLElement>('.routine-block:not(.is-recorded-block) tbody[data-next-set=true]');
            const control = next?.querySelector<HTMLElement>(keyboard ? 'input:not(:disabled)' : '.set-number button:not(:disabled)')
                || row.closest('.routine-block')?.querySelector<HTMLElement>('.set-completed-toggle');
            control?.focus({ preventScroll: !keyboard });
            if (control && row.closest('.routine-block')?.classList.contains('is-recorded-block')) {
                const bounds = control.getBoundingClientRect();
                const navigation = document.querySelector<HTMLElement>('.mobile-nav');
                const bottom = navigation?.getClientRects().length ? navigation.getBoundingClientRect().top : window.innerHeight;
                const top = document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0;
                if (bounds.top < top || bounds.bottom > bottom) control.scrollIntoView({ block: 'center' });
            }
        });
        return saved;
    };
    const badgeText = draft.values.setKind === 'warmup' ? t('暖') : draft.values.setKind === 'test' ? t('測') : index + 1;
    const recordActionText = previouslyRecorded ? c('儲存', 'Save', '保存') : c('記錄', 'Log', '記録');
    const recordLabel = recorded ? c(`第 ${index + 1} 組已記錄`, `Set ${index + 1} recorded`, `Set ${index + 1} recorded`)
        : `${badgeText} ${recordActionText} · ${previouslyRecorded ? c(`儲存第 ${index + 1} 組修改`, `Save changes to set ${index + 1}`, `Save changes to set ${index + 1}`)
        : c(`記錄第 ${index + 1} 組`, `Log set ${index + 1}`, `セット ${index + 1} を記録`)}`;
    const annotation = setAnnotation(draft.values, draft.tags, false, false);
    const noteLabel = t`第 ${index + 1} 組筆記`;
    const badge = <span className={'set-badge ' + effectiveSetKind(draft.values.setKind)} title={displayValue(effectiveSetKind(draft.values.setKind))}>{badgeText}</span>;
    const prescription = draft.prescriptionDecision;
    const changedPrescription = !!prescription && (draftMetric(draft, 'weight') !== prescription.weightKg || draftMetric(draft, 'reps') !== prescription.reps);
    return <tbody data-reorder-id={draft.id} hidden={hidden} data-next-set={next||undefined} onBlurCapture={event => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        if (previouslyRecorded && !recorded && event.target instanceof HTMLElement && event.target.matches('input,select,textarea')) void record();
    }}>
        <tr ref={rowRef} className="pending-set training-pending-row" data-combined-actions={combinedActions || undefined} data-wide-metrics={wideMetrics || undefined} data-draft-id={draft.id} data-record-status={planned ? 'planned' : recorded ? 'completed' : 'draft'} onKeyDownCapture={event => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
            if (event.repeat || enterHeld.current) { event.preventDefault(); event.stopPropagation(); }
            else enterHeld.current = true;
        }} onKeyUpCapture={event => { if (event.key === 'Enter') enterHeld.current = false; }} onBlurCapture={event => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) enterHeld.current = false;
        }}>
            <td className="set-number"><span className="set-record-control" data-recorded={recorded} title={recordLabel}>{reorder ? <TrainingReorderHandle label={combinedActions ? moreLabel : recorded ? c(`調整第 ${index + 1} 組順序`, `Reorder set ${index + 1}`, `Reorder set ${index + 1}`) : recordLabel} disabled={busy} expanded={recorded ? expanded : undefined} controls={recorded && expanded ? detailsId : undefined} onMove={reorder.move} onClick={event => {
                if (!recorded) { void record(event.detail === 0); return; }
                flushSync(() => { setEditingNote(false); setExpanded(!expanded); });
                if (!expanded && event.detail === 0) detailsRef.current?.querySelector<HTMLButtonElement>('.set-move-actions button')?.focus();
            }}>{badge}{' '}{!recorded&&<span className="set-record-label">{recordActionText}</span>}{combinedActions&&<span className="set-combined-more" aria-hidden="true"><SetOptionsIcon/></span>}<span className="set-record-mark" aria-hidden="true"><Icon name="check" size={13}/></span></TrainingReorderHandle> : <Button kind="text small set-record-button" disabled={busy || recorded && !combinedActions} aria-label={combinedActions ? moreLabel : recordLabel} aria-expanded={combinedActions ? expanded : undefined} aria-controls={combinedActions ? detailsId : undefined} onClick={(event: React.MouseEvent<HTMLButtonElement>) => { if (combinedActions) { setEditingNote(false); setExpanded(!expanded); } else void record(event.detail === 0); }}>{badge}{' '}{!recorded&&<span className="set-record-label">{recordActionText}</span>}{combinedActions&&<span className="set-combined-more" aria-hidden="true"><SetOptionsIcon/></span>}<span className="set-record-mark" aria-hidden="true"><Icon name="check" size={13}/></span></Button>}</span>{draft.values.status && draft.values.status !== 'completed' && <small title={displayValue(draft.values.status)}>{draft.values.status === 'partial' ? c('部分', 'Partial', '一部') : displayValue(draft.values.status)}</small>}</td>
            <td className="previous-cell">{previous ? <Button kind="text small previous-value" onClick={() => onChange(stageMetricValues(draft, previous.data, fields.map(field => field.key)))} disabled={busy} aria-label={t`帶入第 ${index + 1} 組前次紀錄` + ": " + setSummary(previous.data, exercise)} title={t("帶入這組的前次數值")}>{setSummary(previous.data, exercise)}<Icon name="download" size={13}/></Button> : <span className="muted">—</span>}</td>
            {fields.map((field, fieldIndex) => <td className={'metric-cell metric-' + field.key} key={field.key}><label><span className={showUnits ? "small metric-label" : "mobile-label metric-label"}>{compactActions && field.key === 'weight' ? units.weightUnit + (exercise?.data.weightMode === 'per_hand' ? c('/單手', '/hand', '/片手') : '') : field.label}</span>{field.key === 'weight' && pairMode ? <Button kind="text small paired-weight" disabled={busy} aria-label={c('編輯雙手重量', 'Edit hand weights', '両手の重量を編集')} onClick={() => setExpanded(true)}>{draft.values.handA || '—'} + {draft.values.handB || '—'}</Button> : <SetMetricInput aria-label={t`第 ${index + 1} 組${field.label}`} name={field.key} type={field.key === 'weight' ? 'text' : 'number'} pattern={field.key === 'weight' ? '(?:\\+|-)?(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)' : undefined} inputMode={field.key === 'reps' ? 'numeric' : 'decimal'} enterKeyHint={fieldIndex < fields.length - 1 ? 'next' : 'done'} required={!field.optional && !effortOnly(draft)} min={field.min} max={field.key === 'weight' ? Number(convertUnit(5000, 'kg', unit).toFixed(9)) : field.key === 'reps' ? 100000 : field.key === 'seconds' ? convertUnit(604800, 's', units.timeUnit) : convertUnit(10000000, 'm', units.distanceUnit)} step={field.step} value={draft.values[field.key]} placeholder={field.optional ? t('選填') : '—'} disabled={busy} onFocus={e => e.currentTarget.select()} beforeEdit={value => { if (recorded) flushSync(() => setValue(field.key, value)); }} onChange={e => {
                const value = e.target.value;
                if (field.key === 'weight') syncWeightValidity(e.currentTarget);
                setValue(field.key, value);
            }} onKeyDown={e => {
                if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
                if (e.key === 'Enter') { e.preventDefault(); const inputs = rowRef.current?.querySelectorAll('input'); if (fieldIndex < fields.length - 1) inputs?.[fieldIndex + 1]?.focus(); else finish(true); }
            }}/>}</label></td>)}
            <td className="set-effort-cell"><span className="inline-set-label">{effortScale}</span><div className="set-effort-controls"><select aria-label={t`第 ${index + 1} 組 ${effortScale}`} name="effort" value={shownEffort} disabled={busy} onChange={event => {
                const effort = effortInputData(draft.values, effortScale, event.target.value);
                onChange({ ...draft, values: { ...draft.values, effort: effort.effort == null ? '' : String(effort.effort), effortScale: effort.effortScale } });
            }}>{effortOptions(effortScale, shownEffort).map(value => <option key={value} value={value}>{value || '—'}</option>)}</select></div>{prescription && <small className="set-prescription-target">{prescription.targetRpe != null ? c('目標', 'Target', '目標') + ' RPE ' + prescription.targetRpe : prescription.targetPercent + (prescription.method === 'relative' ? c('% 主組', '% top set', '% 主セット') : '% Training 1RM')}{changedPrescription ? c(' · 已手動修改', ' · edited', '・手動変更') : ''}</small>}</td>
            {!combinedActions && <td className="row-options"><div className="set-row-controls"><Button kind="text small set-fields" disabled={busy} onClick={() => { setEditingNote(false); setExpanded(!expanded); }} aria-label={moreLabel} aria-expanded={expanded} aria-controls={detailsId}><Icon name="settings" size={20}/></Button></div></td>}
        </tr>
        {syncConflict && <tr className="set-detail-row"><td colSpan={fields.length + 4}>{syncConflict}</td></tr>}
        {!expanded && (annotation || draft.values.note || editingNote) && <tr className="set-detail-row set-summary-row" data-detail-for={draft.id}><td colSpan={fields.length + 4}>
            {annotation && <span className="set-annotation">{annotation}</span>}
            {editingNote ? <textarea ref={noteRef} className="set-note-inline" name="note" rows={1} maxLength={20000} aria-label={noteLabel} value={draft.values.note} disabled={busy} onChange={event => setValue('note', event.target.value)}/>
                : draft.values.note && <button type="button" className="set-annotation set-note-preview" disabled={busy} onClick={() => {
                    flushSync(() => setEditingNote(true));
                    noteRef.current?.focus();
                }}><span className="sr-only">{noteLabel} </span>{draft.values.note}</button>}
        </td></tr>}
        {expanded && <tr ref={detailsRef} id={detailsId} className="set-detail-row pending-details"><td colSpan={fields.length + 4}><div className="set-extra-fields">
            {reorder && <div className="set-move-actions"><TrainingMoveButtons before={reorder.before} after={reorder.after} disabled={busy} onMove={reorder.move}/></div>}
            {previous && <Button kind="text small previous-inline" disabled={busy} onClick={() => onChange(stageMetricValues(draft, previous.data, fields.map(field => field.key)))}>{t('帶入前次數值')} · {setSummary(previous.data, exercise)}</Button>}
            <label className="field"><span>{t("結果")}</span><select aria-label={t`第 ${index + 1} 組結果`} value={draft.values.status || 'completed'} disabled={busy} onChange={e => { if (e.target.value === 'planned') void onUnrecord(); else setValue('status', e.target.value); }}>{setResults.map(([value, name]) => <option value={value} key={value}>{t(name)}</option>)}{previouslyRecorded && <option value="planned">{c('還原為未記錄', 'Mark as unrecorded', '未記録に戻す')}</option>}</select></label>
            <label className="field"><span>{t("組別")}</span><select aria-label={t`第 ${index + 1} 組組別`} value={effectiveSetKind(draft.values.setKind)} disabled={busy} onChange={e => setValue('setKind', e.target.value)}>{setKinds.map(([value, name]) => <option value={value} key={value}>{t(name)}</option>)}</select></label>
            <label className="field"><span>{t("側別")}</span><select aria-label={t`第 ${index + 1} 組側別`} value={pairMode ? 'both' : draft.values.side} disabled={busy || pairMode} onChange={e => setValue('side', e.target.value)}>{[['both', t('雙側／未分側')], ['left', t('左')], ['right', t('右')], ['alternating', t('交替')]].map(([value, name]) => <option value={value} key={value}>{name}</option>)}</select></label>
            {fields.some(field => field.key === 'weight') && <div className="set-hand-weights">
                <label className="hand-weight-toggle"><input type="checkbox" checked={pairMode} disabled={busy} onChange={e => onChange(setDraftHandMode(draft, e.target.checked, exercise?.data.weightMode))}/>{c('雙手不同重量', 'Different hand weights', '左右異なる重量')}</label>
                {pairMode && <div className="hand-weight-grid">
                    <label className="field"><span>{draft.values.handAssignment === 'unknown' ? c('重量 A', 'Weight A', '重量 A') : t('左手')} · {unit}</span><input type="number" inputMode="decimal" min="0" step="any" max={convertUnit(5000, 'kg', unit)} required value={draft.values.handA || ''} disabled={busy} aria-label={c('第一手重量', 'First hand weight', '片手 A の重量')} onChange={e => setValue('handA', e.target.value)}/></label>
                    <label className="field"><span>{draft.values.handAssignment === 'unknown' ? c('重量 B', 'Weight B', '重量 B') : t('右手')} · {unit}</span><input type="number" inputMode="decimal" min="0" step="any" max={convertUnit(5000, 'kg', unit)} required value={draft.values.handB || ''} disabled={busy} aria-label={c('第二手重量', 'Second hand weight', '片手 B の重量')} onChange={e => setValue('handB', e.target.value)}/></label>
                    <label className="field"><span>{c('手別', 'Hand order', '左右')}</span><select aria-label={c('手別', 'Hand order', '左右')} value={draft.values.handAssignment || 'left_right'} disabled={busy} onChange={e => setValue('handAssignment', e.target.value)}><option value="left_right">{c('左、右', 'Left, right', '左、右')}</option><option value="unknown">{c('左右未記錄', 'Unknown', '左右不明')}</option></select></label>
                </div>}
            </div>}
            {!pairMode && hasWeightAdjustment(exercise) && fields.some(field => field.key === 'weight') && <Button kind="text small set-weight-sign" disabled={busy || flippedWeight === (draft.values.weight ?? '')} aria-label={c('切換第 ' + (index + 1) + ' 組重量正負', 'Toggle set ' + (index + 1) + ' weight sign', '重量の正負を切り替え')} onClick={() => setValue('weight', flippedWeight)}>± {t('重量')}</Button>}
            <SetTags value={draft.tags} disabled={busy} label={t`第 ${index + 1} 組標籤`} onChange={tags => onChange({ ...draft, tags })}/>
            <AdvancedSetFields values={draft.values} disabled={busy} onChange={values => onChange({ ...draft, values })}/>
            <label className="field set-note-field"><span>{t('筆記')}</span><textarea rows={1} maxLength={20000} aria-label={noteLabel} name="note" value={draft.values.note} disabled={busy} onChange={e => setValue('note', e.target.value)}/></label>
            <div className="set-media-options">{recordAction}{mediaAction}<Button kind="text small danger-text set-delete" disabled={busy} onClick={onRemove} aria-label={t`刪除第 ${index + 1} 組`}><DeleteSetIcon/>{t('刪除這組')}</Button></div>
        </div></td></tr>}
    </tbody>;
}

function SetOptionsIcon() {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>;
}

function DeleteSetIcon() {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V4h6v2M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>;
}

function SetRestStopwatch({ ctx, blockId, disabled }: { ctx: UIContext; blockId: string; disabled: boolean }) {
    const key = 'training-rest:' + blockId;
    const [timer, setTimer] = React.useState<{ startedAt: number | null; seconds: number }>({ startedAt: null, seconds: 0 });
    const [now, setNow] = React.useState(Date.now()), [ready, setReady] = React.useState(false), [saving, setSaving] = React.useState(false);
    React.useEffect(() => {
        let live = true; setReady(false);
        void ctx.repo.meta<typeof timer>(key).then(value => { if (live) { setTimer(value || { startedAt: null, seconds: 0 }); setNow(Date.now()); setReady(true); } })
            .catch(() => { if (live) setReady(true); });
        return () => { live = false; };
    }, [ctx.repo, key]);
    React.useEffect(() => {
        if (timer.startedAt === null) return;
        const tick = () => setNow(Date.now()), interval = window.setInterval(tick, 1000);
        window.addEventListener('focus', tick); document.addEventListener('visibilitychange', tick);
        return () => { clearInterval(interval); window.removeEventListener('focus', tick); document.removeEventListener('visibilitychange', tick); };
    }, [timer.startedAt]);
    const elapsed = timer.startedAt === null ? timer.seconds : Math.max(0, Math.floor((now - timer.startedAt) / 1000));
    const clock = String(Math.floor(elapsed / 60)).padStart(2, '0') + ':' + String(elapsed % 60).padStart(2, '0');
    const toggle = async () => {
        if (saving || !ready || disabled) return;
        const time = Date.now(), next = timer.startedAt === null ? { startedAt: time, seconds: 0 } : { startedAt: null, seconds: Math.max(0, Math.floor((time - timer.startedAt) / 1000)) };
        setSaving(true);
        try { await ctx.repo.meta(key, next); setTimer(next); setNow(time); }
        catch (reason: any) { ctx.toast(t(reason.message)); }
        finally { setSaving(false); }
    };
    return <Button kind={'small set-rest-stopwatch' + (timer.startedAt !== null ? ' active' : '')} disabled={disabled || !ready || saving} aria-pressed={timer.startedAt !== null} onClick={() => void toggle()}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="14" r="8"/><path d="M9 2h6m-3 0v4m0 4v5l3 2"/></svg>
        {timer.startedAt === null ? c('休息', 'Rest', '休憩') : c('結束休息', 'End rest', '休憩終了')}
        {(elapsed > 0 || timer.startedAt !== null) && <span className="rest-elapsed" aria-live="off">{clock}</span>}
    </Button>;
}
