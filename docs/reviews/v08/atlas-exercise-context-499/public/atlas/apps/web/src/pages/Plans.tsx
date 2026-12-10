import { planDraftChanged } from '../lib/plan-drafts.ts';
import { TrainingPrograms, ProgramActions } from '../components/TrainingProgram.tsx';
import { LoadPrescriptionFields } from '../components/LoadPrescriptionFields.tsx';
import { exerciseName } from '../lib/exercise-names.ts';
import { RecordDetails } from '../components/RecordDetails.tsx';
import { ImportSharedTemplateButton } from '../components/ShareContent.tsx';
import { exerciseUnits, exerciseInput, exerciseCanonical } from '../../../../packages/domain/exercise-settings.ts';
import type { ExerciseUnits } from '../../../../packages/domain/exercise-settings.ts';
import * as React from 'react';
import { AthleteGoals } from '../components/AthleteGoals.tsx';
import { validateData, validDate } from '../../../../packages/domain/validate.ts';
import { id, stableJson } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { Button, ControlLabel, Heading, Field, Empty, Icon, useModalCloseHandler, useModalTitle } from '../components/ui.tsx';
import { records } from '../lib/context.ts';
import type { UIContext } from '../lib/context.ts';
import { formData, numberOrNull } from '../lib/api.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { percentageLoad } from '../../../../packages/domain/strength.ts';
import { percentageFromForm } from '../components/PercentageFields.tsx';
import { AdvancedSetFields } from '../components/AdvancedSetFields.tsx';
import { advancedSetValues, advancedSetData } from '../lib/strength-input.ts';
import { getPreferences, today } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import { alignedPlanRange, executePlanCopy, planCopyKey, preparePlanCopy } from '../lib/plan-copy.ts';
import type { CopySelection, PlanCopy } from '../lib/plan-copy.ts';
import { flipWeightSign, hasWeightAdjustment, pendingTrainingWrite, trackingFields, type TrackingField } from '../lib/training.ts';
import { applyPlan, planApplicationKey, PlanApplicationChanged } from '../lib/plan-application.ts';
import { exerciseCatalog, ensureCatalogExercise, emptyExerciseFilter, filterExercises, exerciseMediaId } from '../lib/exercises.ts';
import type { ExerciseCatalog, ExerciseFilter } from '../lib/exercises.ts';
import { ExerciseThumbnail } from '../components/ExerciseThumbnail.tsx';
import { PlanLibrary, ProgramLibrary } from './PlanLibrary.tsx';
import { savedPrograms, singleDayPlans, lastProgramWeek, programHeaderData, loadProgramHeaderWrites, prepareProgramSession } from '../lib/program-library.ts';
import { preparePlanRemoval, prepareProgramRemoval } from '../lib/plan-library-actions.ts';
import { shiftScheduledDate } from '../../../../packages/domain/plan-schedule.ts';
import { PlanSchedule } from '../components/PlanSchedule.tsx';
import { planPrescriptionGroups } from '../lib/plan-summary.ts';
import './Plans.css';
import './PlanEditor.css';
import '../components/Atlas463.css';

export function PlanExercisePicker({ ctx, catalog, limit, onAdd, onCancel, active = true }: { ctx?: UIContext; active?: boolean; catalog: ExerciseCatalog; limit: number; onAdd: (ids: string[]) => void; onCancel: () => void }) {
    const [filter, setFilter] = React.useState<ExerciseFilter>({ ...emptyExerciseFilter });
    const [selected, setSelected] = React.useState<string[]>([]), [visibleCount, setVisibleCount] = React.useState(40);
    const search = React.useRef<HTMLInputElement>(null);
    React.useEffect(() => { if (active) search.current?.focus({ preventScroll: true }); }, [active]);
    const shown = filterExercises(catalog, filter);
    const changeFilter = (next: ExerciseFilter) => { setFilter(next); setVisibleCount(40); };
    return <section hidden={!active} className="plan-exercise-picker" aria-label={t('新增動作')}>
        <div className="plan-picker-body">
        <Button kind="text small" onClick={onCancel}><span className="flipped"><Icon name="arrow" size={16}/></span>{t('返回課表')}</Button>
        <label className="plan-exercise-search"><Icon name="search"/><input ref={search} type="search" aria-label={t('搜尋動作')} placeholder={t('搜尋動作、別名或器材')} value={filter.query} onChange={event => changeFilter({ ...filter, query: event.target.value })}/></label>
        <div className="plan-exercise-scopes">{[['recent', t('最近使用')], ['favorites', t('收藏')], ['all', t('全部動作')]].map(([scope, label]) => <Button key={scope} kind={'small' + (filter.scope === scope ? ' selected' : '')} aria-pressed={filter.scope === scope} onClick={() => changeFilter({ ...filter, scope: scope as ExerciseFilter['scope'] })}>{label}</Button>)}</div>
        <details className="plan-picker-filters"><summary>{t('篩選')}</summary><div className="form-grid plan-exercise-filters"><label className="field"><span>{t('器材')}</span><select aria-label={t('器材')} value={filter.equipment} onChange={event => changeFilter({ ...filter, equipment: event.target.value })}><option value="">{t('全部器材')}</option>{catalog.equipment.map(value => <option key={value} value={value}>{value}</option>)}</select></label><label className="field"><span>{t('主要部位')}</span><select aria-label={t('主要部位')} value={filter.muscle} onChange={event => changeFilter({ ...filter, muscle: event.target.value })}><option value="">{t('全部部位')}</option>{catalog.primaryMuscles.map(value => <option key={value} value={value}>{value}</option>)}</select></label></div></details>
        <div className="plan-picker-results">{shown.slice(0, visibleCount).map(exercise => {
            const metadata = catalog.metadata.get(exercise.id)!, mediaId = exerciseMediaId(catalog, exercise), checked = selected.includes(exercise.id);
            return <label className="plan-exercise-choice" key={exercise.id}><input type="checkbox" aria-label={exerciseName(exercise.data.name)} checked={checked} disabled={!checked && selected.length >= limit} onChange={() => setSelected(value => checked ? value.filter(id => id !== exercise.id) : [...value, exercise.id])}/><ExerciseThumbnail ctx={ctx} exercise={exercise} mediaId={mediaId} playing={false}/><span><strong>{exerciseName(exercise.data.name)}</strong><small>{[...metadata.primaryMuscles, metadata.equipment].filter(Boolean).join(' · ')}</small></span></label>;
        })}{!shown.length && <p className="muted">{t('找不到符合的動作')}</p>}{shown.length > visibleCount && <Button kind="text small" onClick={() => setVisibleCount(value => value + 40)}>{t`顯示更多動作（還有 ${shown.length - visibleCount} 個）`}</Button>}</div>
        {selected.length > 0 && <div className="plan-picker-selected">{selected.map(exerciseId => <Button key={exerciseId} kind="small" aria-label={t`移除 ${exerciseName(catalog.byId.get(exerciseId)?.data.name)}`} onClick={() => setSelected(value => value.filter(id => id !== exerciseId))}>{exerciseName(catalog.byId.get(exerciseId)?.data.name)}<Icon name="close" size={14}/></Button>)}</div>}
        </div>
        <div className="form-actions plan-form-actions"><span role="status" className="small">{t`已選 ${selected.length} 個動作`}</span><Button onClick={onCancel}>{t('取消')}</Button><Button kind="primary" disabled={!selected.length} onClick={() => { onAdd(selected); setSelected([]); }}>{t`加入 ${selected.length} 個動作`}</Button></div>
    </section>;
}

function DraftPercentageFields({ prefix, value, raw }: { prefix: string; value?: any; raw: (name: string, fallback: any) => any }) {
    const [enabled, setEnabled] = React.useState(raw(prefix + 'Enabled', value ? 'on' : '') === 'on'), [percent, setPercent] = React.useState<any>(raw(prefix + 'Percent', String(value?.percent ?? 75))), [reference, setReference] = React.useState<any>(raw(prefix + 'Reference', String(value?.referenceKg ?? '')));
    const [step, setStep] = React.useState<any>(raw(prefix + 'Round', String(value?.roundingKg ?? 2.5))), [rounding, setRounding] = React.useState<any>(raw(prefix + 'Rounding', value?.rounding || 'nearest')), [kind, setKind] = React.useState<any>(raw(prefix + 'Kind', value?.referenceKind || '1rm'));
    let resolved: number | null = null; try { resolved = percentageLoad({ percent: Number(percent), referenceKg: Number(reference), referenceKind: kind, roundingKg: Number(step), rounding }).resolvedKg; } catch { }
    return <details className="percentage-prescription"><summary>{c('百分比課表', 'Percentage prescription', 'パーセンテージ処方')}{enabled && resolved != null ? ` · ${resolved} kg` : ''}</summary><label><input type="checkbox" name={prefix + 'Enabled'} checked={enabled} onChange={event => setEnabled(event.target.checked)}/>{c('以參考最大重量計算', 'Calculate from a reference max', '基準となる最大重量から計算')}</label>{enabled && <div className="form-grid"><label>{c('百分比', 'Percent', '割合')}<input name={prefix + 'Percent'} type="number" min="0" max="300" step="any" required value={percent} onChange={event => setPercent(event.target.value)}/></label><label>{c('參考重量 kg', 'Reference kg', '基準重量 kg')}<input name={prefix + 'Reference'} type="number" min="0.01" max="5000" step="any" required value={reference} onChange={event => setReference(event.target.value)}/></label><label>{c('參考類型', 'Reference type', '基準の種類')}<select aria-label={c('參考類型', 'Reference type', '基準の種類')} name={prefix + 'Kind'} value={kind} onChange={event => setKind(event.target.value as any)}><option value="1rm">1RM</option><option value="training_max">{c('訓練最大重量', 'Training max', 'トレーニング最大重量')}</option></select></label><label>{c('參考日期', 'Reference date', '基準日')}<input name={prefix + 'Date'} type="date" defaultValue={raw(prefix + 'Date', value?.referenceDate)}/></label><label>{c('最小重量增量 kg', 'Load increment kg', '最小重量増分 kg')}<input name={prefix + 'Round'} type="number" min="0.01" max="25" step="any" required value={step} onChange={event => setStep(event.target.value)}/></label><label>{c('取整方式', 'Rounding', '丸め方')}<select aria-label={c('取整方式', 'Rounding', '丸め方')} name={prefix + 'Rounding'} value={rounding} onChange={event => setRounding(event.target.value as any)}><option value="nearest">{c('四捨五入', 'Nearest', '四捨五入')}</option><option value="floor">{c('向下', 'Down', '切り捨て')}</option><option value="ceil">{c('向上', 'Up', '切り上げ')}</option></select></label><p>{c('套用時使用這個計算重量，並保留參考值與版本', 'Use this calculated load and retain its reference snapshot', '計算した重量を使い、基準値を履歴に保存')}：{resolved == null ? '—' : `${resolved} kg`}</p></div>}</details>;
}

interface PlanEntry { key: string; exerciseId: string; previous?: Record<string, any>; individual?: boolean; advanced?: Record<string, string>; loadPrescription?: Record<string, any> | null }
interface PlanDraft { copy?: boolean; baseRevision: number; baseVersion: number; ownerId: string; generation: number; sourceId: string; planId: string; versionId: string; scheduleId?: string; entries: PlanEntry[]; fields: Record<string, string>; units: [string, ExerciseUnits][] }

function PlanWeightAdjustment({ field, name, initialValue, disabled, saveSign }: {
    field: TrackingField; name: string; initialValue: string; disabled: boolean; saveSign: (value: string) => void;
}) {
    const [value, setValue] = React.useState(initialValue);
    const flipped = flipWeightSign(value);
    return <div className="plan-weight-adjustment">
        <ControlLabel label={field.label}><input type="number" name={name} min={field.min} max={field.min === undefined ? undefined : -field.min} step={field.step} inputMode="decimal" value={value} disabled={disabled} onChange={event => setValue(event.target.value)}/></ControlLabel>
        <Button kind="small" aria-label={c('切換重量正負', 'Toggle load sign', '重量の正負を切り替え')} disabled={disabled || flipped === value} onClick={() => { setValue(flipped); saveSign(flipped); }}>±</Button>
    </div>;
}

export function PlanForm({ ctx, row, version, initialName, programSession }: { ctx: UIContext; row?: RecordRow; version?: RecordRow; initialName?: string; programSession?: { cycle: RecordRow; week: number } }) {
    const [entries, setEntries] = React.useState<PlanEntry[]>(() => (version?.data.targets || []).map((previous: any) => ({ key: id(), exerciseId: previous.exerciseId, previous, individual: Array.isArray(previous.setPrescriptions) })));
    const source = React.useRef({ copy: false, baseRevision: row?.revision || 0, baseVersion: row ? Number(version?.data.version || 0) : 0 });
    const [picking, setPicking] = React.useState(false);
    const [saving, setSaving] = React.useState(false), [error, setError] = React.useState('');
    const busy = React.useRef(false), planId = React.useRef(row?.id || id()), versionId = React.useRef(id()), scheduleId = React.useRef(id());
    const mounted = React.useRef(false), latest = React.useRef(ctx), form = React.useRef<HTMLFormElement>(null); latest.current = ctx;
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const catalog = React.useMemo(() => exerciseCatalog(ctx.rows, ctx.user.id, undefined, true), [ctx.rows, ctx.user.id]);
    const inputUnits = React.useRef(new Map<string, ExerciseUnits>());
    const unitsFor = (exercise: RecordRow, key: string) => { if (!inputUnits.current.has(key)) inputUnits.current.set(key, exerciseUnits(exercise, getPreferences().weightUnit)); return inputUnits.current.get(key)!; };
    const scope = React.useRef({ repo: ctx.repo, userId: ctx.user.id, generation: ctx.privacyGeneration ?? 0, sourceId: row?.id || (programSession ? 'program:' + programSession.cycle.id + ':' + programSession.week + ':' + (version?.id || 'new') : 'new') });
    const draftKey = 'plan-form:v1:' + scope.current.userId + ':' + scope.current.sourceId;
    const current = () => mounted.current && latest.current.repo === scope.current.repo && latest.current.user.id === scope.current.userId && (latest.current.privacyGeneration ?? 0) === scope.current.generation && (!latest.current.api?.accountId || latest.current.api.accountId === scope.current.userId);
    const [ready, setReady] = React.useState(false), [restored, setRestored] = React.useState(false);
    const [draftStatus, setDraftStatus] = React.useState('');
    const [changed, setChanged] = React.useState(false);
    const draftSequence = React.useRef(0);
    const focusEntry = React.useRef<string | null>(null);
    React.useEffect(() => {
        if (picking || !focusEntry.current) return;
        const input = form.current?.querySelector<HTMLInputElement>(`[data-entry-key="${focusEntry.current}"] input[name^="count"]`);
        if (input) { focusEntry.current = null; input.focus({ preventScroll: true }); input.scrollIntoView({ block: 'nearest' }); }
    }, [picking, entries]);
    const fields = React.useRef<Record<string, string>>({}), queue = React.useRef<Promise<unknown>>(Promise.resolve()), finished = React.useRef(false);
    const openingDraft = React.useRef<PlanDraft | null>(null), wroteDraft = React.useRef(false);
    const openingFields = React.useRef<Record<string, string>>({});
    const opening = React.useRef<{ fields: Record<string, string>; entries: unknown; copy: boolean } | null>(null);
    const initialPlanName = React.useRef(row?.data.name || initialName || '');
    const [editorName, setEditorName] = React.useState(() => String(initialPlanName.current));
    const [nameInView, setNameInView] = React.useState(true);
    useModalTitle(nameInView || picking ? undefined : editorName.trim() || undefined);
    const attachName = React.useCallback((element: HTMLTextAreaElement | null) => {
        if (!element) return;
        const name = String(fields.current.name ?? initialPlanName.current);
        element.value = name;
        setEditorName(name);
        if (!opening.current) openingFields.current.name = name;
    }, []);
    const initialNote = React.useRef(row?.data.note ?? version?.data.note ?? '');
    // Seed the native editor once; draft feedback renders must not rewrite its default value.
    const attachNote = React.useCallback((element: HTMLTextAreaElement | null) => {
        if (!element) return;
        const note = String(fields.current.note ?? initialNote.current);
        element.value = note;
        if (!opening.current) openingFields.current.note = note;
    }, []);
    React.useLayoutEffect(() => {
        const identity = form.current?.querySelector('.plan-identity');
        if (!identity || picking) return;
        const observer = new IntersectionObserver(([entry]) => setNameInView(entry.isIntersecting));
        observer.observe(identity);
        return () => observer.disconnect();
    }, [ready, picking]);
    const fieldKey = (name: string) => name.replace(/\d+(?=:|[A-Z]|$)/, index => entries[Number(index)]?.key || index);
    const raw = (name: string, fallback: any) => {
        const key = fieldKey(name), value = fields.current[key] ?? fallback;
        if (!opening.current) openingFields.current[key] = String(value ?? '');
        return value;
    };
    const entryValues = () => entries.map(entry => ({
        key: entry.key, exerciseId: entry.exerciseId, previous: entry.previous,
        individual: entry.individual === true,
        advanced: entry.advanced || advancedSetValues(entry.previous || {}),
        loadPrescription: entry.loadPrescription !== undefined ? entry.loadPrescription : entry.previous?.loadPrescription ?? null,
    }));
    const unchanged = () => !!opening.current
        && opening.current.copy === source.current.copy
        && stableJson(opening.current.entries) === stableJson(entryValues())
        && Object.entries(opening.current.fields).every(([key, value]) => (fields.current[key] ?? value) === value)
        && !(!row && !openingDraft.current && (version?.data.targets || []).length > 0);
    const draftFailure = () => { if (current()) setDraftStatus(t('草稿儲存失敗')); if (current()) setError(c('草稿未能儲存，請保留此視窗並重試。', 'Draft could not be saved. Keep this window open and retry.', '下書きを保存できませんでした。この画面を閉じずに再試行してください。')); };
    const persist = (clear = false) => {
        if (!current() || !ready || finished.current && !clear) return queue.current;
        const same = unchanged();
        if (!clear && same && !wroteDraft.current) return queue.current;
        const sequence = ++draftSequence.current;
        if (!clear) setDraftStatus(t('草稿儲存中…'));
        const owner = scope.current;
        const draft: PlanDraft | null = clear ? null : same ? openingDraft.current : { ...source.current, ownerId: owner.userId, generation: owner.generation, sourceId: owner.sourceId, planId: planId.current, versionId: versionId.current, scheduleId: scheduleId.current, entries, fields: { ...fields.current }, units: [...inputUnits.current] };
        wroteDraft.current = true;
        queue.current = queue.current.catch(() => {}).then(() => current() ? owner.repo.meta(draftKey, draft, owner.generation) : undefined);
        void queue.current.then(() => {
            planDraftChanged(owner.repo);
            if (current() && sequence === draftSequence.current && !clear) {
                if (same) wroteDraft.current = false;
                setDraftStatus(draft ? t('草稿已儲存') : '');
            }
        }, draftFailure);
        return queue.current;
    };
    React.useEffect(() => {
        let active = true;
        scope.current.repo.meta<PlanDraft | null>(draftKey).then(saved => {
            if (!active || !current()) return;
            if (saved && saved.ownerId === scope.current.userId && saved.generation === scope.current.generation && saved.sourceId === scope.current.sourceId && Array.isArray(saved.entries) && saved.fields && Array.isArray(saved.units)) {
                openingDraft.current = structuredClone(saved);
                source.current = { copy: saved.copy === true, baseRevision: saved.baseRevision ?? -1, baseVersion: saved.baseVersion ?? -1 };
                fields.current = saved.fields; inputUnits.current = new Map(saved.units);
                planId.current = saved.planId; versionId.current = saved.versionId; if (saved.scheduleId) scheduleId.current = saved.scheduleId;
                setEntries(saved.entries); setRestored(true);
            }
            setReady(true);
        }).catch(draftFailure);
        return () => { active = false; };
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration]);
    React.useLayoutEffect(() => {
        if (ready && !opening.current) opening.current = {
            fields: { ...openingFields.current }, entries: structuredClone(entryValues()), copy: source.current.copy,
        };
    }, [ready, entries]);
    React.useLayoutEffect(() => {
        const note=form.current?.querySelector<HTMLTextAreaElement>('textarea[name="note"]');
        const scroller=note?.closest<HTMLElement>('.plan-form-scroll');
        if(!note||!scroller)return;
        const revealEnd=()=>{
            if(document.activeElement!==note||!note.value||note.selectionStart!==note.value.length||note.selectionEnd!==note.value.length||getComputedStyle(note).getPropertyValue('field-sizing')!=='content')return;
            const below=note.getBoundingClientRect().bottom-scroller.getBoundingClientRect().bottom;
            if(below>0)scroller.scrollTop+=below;
        };
        const observer=new ResizeObserver(revealEnd);
        observer.observe(note);observer.observe(scroller);
        note.addEventListener('keyup',revealEnd);
        return()=>{observer.disconnect();note.removeEventListener('keyup',revealEnd);};
    },[ready,picking]);
    const previousEntries = React.useRef(entries);
    React.useEffect(() => {
        if (entries !== previousEntries.current) { previousEntries.current = entries; if (ready) void persist(); }
    }, [entries, ready]);
    const discard = async () => {
        if (busy.current || !ready) return;
        busy.current = true; setSaving(true); finished.current = true;
        try { await persist(true); if (current()) ctx.close(); }
        catch { finished.current = false; draftFailure(); }
        finally { busy.current = false; if (current()) setSaving(false); }
    };
    const finishPicking = () => { setPicking(false); if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(() => form.current?.querySelector<HTMLButtonElement>('.plan-add-exercise')?.focus({ preventScroll: true })); };
    const requestClose = async () => {
        if (!current() || busy.current) return;
        if (picking) { finishPicking(); return; }
        if (!ready) { ctx.close(); return; }
        busy.current = true; setSaving(true);
        try { await persist(); if (current()) ctx.close(); }
        catch { draftFailure(); }
        finally { busy.current = false; if (current()) setSaving(false); }
    };
    useModalCloseHandler(requestClose);
    return <form ref={form} className="plan-form" onChange={event => {
        const control = event.target as HTMLInputElement;
        if (!ready || finished.current || !control.name) return;
        fields.current[fieldKey(control.name)] = control.type === 'checkbox' ? (control.checked ? 'on' : '') : control.value;
        if (control.name.startsWith('count')) {
            const index = Number(control.name.slice(5)), entry = entries[index];
            if (entry?.individual && entry.previous?.setPrescriptions?.length) {
                const count = Math.min(100, Math.max(0, Math.floor(Number(control.value) || 0)));
                const exercise = catalog.byId.get(entry.exerciseId);
                if (exercise) for (let n = entry.previous.setPrescriptions.length; n < count; n++) for (const metric of [...trackingFields(exercise, unitsFor(exercise, entry.key)).map(field => field.key), 'effort']) {
                    const key = fieldKey('set' + metric + index + ':' + n);
                    const previousKey = fieldKey('set' + metric + index + ':' + (n - 1));
                    if (fields.current[key] === undefined && fields.current[previousKey] !== undefined) fields.current[key] = fields.current[previousKey];
                }
            }
            setEntries(value => [...value]);
        }
        void persist();
    }} onSubmit={async e => {
        e.preventDefault(); if (busy.current || finished.current || picking || !ready) return;
        const owner = ctx;
        if (!current()) return;
        if (row && row.revision > 0 && !openingDraft.current && !source.current.copy && unchanged()) {
            await persist();
            if (current()) owner.close();
            return;
        }
        busy.current = true; setSaving(true); setError('');
        try {
            if (!entries.length) throw Error(t('請先新增動作。'));
            const d = formData(e.currentTarget);
            const anchorIds = new Set(entries.flatMap(entry => [entry.loadPrescription !== undefined ? entry.loadPrescription : entry.previous?.loadPrescription, ...(entry.previous?.setPrescriptions || []).map((set: any) => set.loadPrescription)]).filter(p => p?.kind === 'relative').map(p => p.anchorTargetId));
            const targets = entries.map((entry, i) => {
                const exercise = catalog.byId.get(entry.exerciseId);
                if (!exercise) throw Error(t('找不到課表動作，請移除後重新選擇。'));
                const previous = entry.previous, units = unitsFor(exercise, entry.key);
                if (!Number.isSafeInteger(Number(d['count' + i])) || Number(d['count' + i]) < 1 || Number(d['count' + i]) > 100) throw Error(t('組數需為 1 到 100'));
                const percentagePrescription = entry.individual ? previous?.percentagePrescription || null : percentageFromForm(d, 'pct' + i);
                const target: Record<string, any> = { ...(previous?.exerciseId === exercise.id ? previous : {}), exerciseId: exercise.id, nameSnapshot: exercise.data.name, setCount: Number(d['count' + i]),
                    ...(entry.advanced ? advancedSetData(entry.advanced, previous) : {}), side: d['side' + i] || previous?.side || units.defaultSide,
                    ...Object.fromEntries(trackingFields(exercise, units).map(field => [field.key, entry.individual ? previous?.[field.key] ?? null : exerciseCanonical(String(d[field.key + i] ?? ''), field.key, units, previous?.exerciseId === exercise.id ? previous?.[field.key] : null)])),
                    ...(percentagePrescription || previous?.percentagePrescription ? { percentagePrescription } : {}) };
                if (percentagePrescription) target.weight = percentagePrescription.resolvedKg;
                const load = entry.loadPrescription !== undefined ? entry.loadPrescription : previous?.loadPrescription;
                if (load) target.loadPrescription = load; else delete target.loadPrescription;
                if (previous?.prescriptionId || load || anchorIds.has(entry.key) || previous?.setPrescriptions?.some((set: any) => set.loadPrescription)) target.prescriptionId = previous?.prescriptionId || entry.key;
                if (load) { delete target.percentagePrescription; target.weight = null; }
                if (entry.individual && previous?.setPrescriptions?.length) target.setPrescriptions = Array.from({length: target.setCount}, (_, n) => { const original = previous.setPrescriptions[Math.min(n, previous.setPrescriptions.length - 1)]; return { ...original, ...Object.fromEntries(trackingFields(exercise, units).filter(field => d['set' + field.key + i + ':' + n] !== undefined).map(field => [field.key, exerciseCanonical(String(d['set' + field.key + i + ':' + n]), field.key, units, original[field.key])])), ...(d['seteffort' + i + ':' + n] !== undefined ? { effort: numberOrNull(d['seteffort' + i + ':' + n]), effortScale: original.effortScale || previous.effortScale || 'RPE' } : {}) }; });
                else delete target.setPrescriptions;
                return target;
            });
            const resolved = new Map<string, RecordRow>();
            for (const target of targets) {
                if (!current()) return;
                const choiceId = target.exerciseId;
                const exercise = resolved.get(choiceId) || await ensureCatalogExercise(owner, choiceId, current);
                if (!exercise || !current()) return;
                resolved.set(choiceId, exercise);
                target.exerciseId = exercise.id; target.nameSnapshot = exercise.data.name;
            }
            if (!current()) return;
            if (!owner.writeBatch) throw Error(t('請更新應用程式後再儲存。'));
            await persist();
            if (!current()) return;
            const conflict = () => Object.assign(Error('PLAN_CHANGED'), { code: 'PLAN_CHANGED' });
            if (!Number.isSafeInteger(source.current.baseRevision) || source.current.baseRevision < 0 || !Number.isSafeInteger(source.current.baseVersion) || source.current.baseVersion < 0) throw conflict();
            const inherited = { ...row?.data };
            if (source.current.copy) for (const key of ['schedule', 'programId', 'programWeek', 'programDay', 'programSlot']) delete inherited[key];
            else if (inherited.programId && Array.isArray(inherited.schedule)) inherited.schedule = inherited.schedule.map((entry: any) => entry.status === 'planned' ? { ...entry, planVersionId: versionId.current } : entry);
            let planData = validateData('plans', { ...inherited, name: d.name, note: d.note, restSeconds: numberOrNull(d.planRestSeconds) });
            const versionData = validateData('plan_versions', { planId: planId.current, version: source.current.baseVersion + 1, targets, note: d.note, restSeconds: numberOrNull(d.planRestSeconds) });
            let programWrites: ReturnType<typeof prepareProgramSession> | undefined;
            if (programSession && !source.current.copy) {
                const cycle = await owner.repo.get('training_blocks', programSession.cycle.id);
                if (!cycle || cycle.deletedAt) throw Error(c('課表已刪除。', 'This program was deleted.', 'このプログラムは削除されました。'));
                programWrites = prepareProgramSession(cycle, programSession.week, Number(d.programDay), planId.current, versionId.current, scheduleId.current, planData, versionData);
                planData = programWrites.filter(write => write.kind === 'plans').at(-1)!.data;
            }
            const matches = (value: RecordRow | undefined, data: any) => !!value && value.userId === scope.current.userId && !value.deletedAt && stableJson(value.data) === stableJson(data);
            const verify = async () => {
                const [plan, committed, versions] = await Promise.all([owner.repo.get('plans', planId.current), owner.repo.get('plan_versions', versionId.current), owner.repo.list('plan_versions')]);
                const competing = versions.some(value => value.userId === scope.current.userId && !value.deletedAt && value.data.planId === planId.current && value.id !== versionId.current && Number(value.data.version) >= versionData.version);
                return !competing && matches(plan, planData) && plan!.revision === source.current.baseRevision + (programWrites?.filter(write => write.kind === 'plans').length || 1) && matches(committed, versionData) && committed!.revision === 1;
            };
            const committed = await owner.repo.get('plan_versions', versionId.current);
            if (!current()) return;
            if (committed) {
                if (!await verify()) throw conflict();
            } else {
                const [plan, versions] = await Promise.all([owner.repo.get('plans', planId.current), owner.repo.list('plan_versions')]);
                if (!current()) return;
                const latestVersion = Math.max(0, ...versions.filter(value => value.userId === scope.current.userId && !value.deletedAt && value.data.planId === planId.current).map(value => Number(value.data.version)));
                if ((plan?.revision || 0) !== source.current.baseRevision || plan && (plan.deletedAt || plan.userId !== scope.current.userId) || latestVersion !== source.current.baseVersion) throw conflict();
                const planWrite = { kind: 'plans' as const, data: planData, entityId: planId.current, expectedRevision: source.current.baseRevision };
                const versionWrite = { kind: 'plan_versions' as const, data: versionData, entityId: versionId.current, expectedRevision: 0 };
                await owner.writeBatch(programWrites || (inherited.programId ? [versionWrite, planWrite] : [planWrite, versionWrite]));
            }
            if (!current()) return;
            // The atomic local write completes this save; sync proceeds independently.
            finished.current = true;
            await persist(true);
            if (current()) { owner.close(); owner.toast?.(t`已儲存「${d.name}」`, { dismissOnNavigate: true }); }
        } catch (error: any) {
            const cleanupFailed = finished.current; finished.current = false;
            if (current()) {
                setChanged(!cleanupFailed && ['PLAN_CHANGED', 'MEMORY_CHANGED'].includes(error.code));
                setError(cleanupFailed
                ? c('課表已儲存，草稿尚未清除。請重試。', 'Plan saved. Draft cleanup failed. Please retry.', 'プランは保存されました。下書きを削除できませんでした。再試行してください。')
                : ['PLAN_CHANGED', 'MEMORY_CHANGED'].includes(error.code)
                    ? c('課表已更新，草稿已保留。可另存為新課表。', 'Plan changed. Your draft is kept. Save it as a new plan.', 'プランが更新されました。下書きは新しいプランとして保存できます。')
                    : error.message && /[\u3400-\u9fff]/.test(error.message) ? error.message : t('課表尚未儲存，請重試。'));
            }
        }
        finally { busy.current = false; if (current()) setSaving(false); }
    }}>
        {ready && <div className="plan-form-scroll" hidden={picking}>
            {source.current.copy && <p role="status" className="sr-only">{c('已切換為新課表，請按「儲存新課表」。', 'New plan draft ready. Select Save new plan.', '新しいプランの下書きです。「新しいプランを保存」を押してください。')}</p>}
            <fieldset className="plan-form-fields" disabled={saving || picking || !ready}>
            <div className="plan-identity"><ControlLabel label={t('課表名稱')} required><textarea ref={attachName} name="name" rows={1} required onChange={event => setEditorName(event.currentTarget.value)}/></ControlLabel></div>
            {programSession && <Field label={programSession.cycle.data.from ? t('日期') : c('訓練日', 'Training day', 'トレーニング日')} name="programDay" value={raw('programDay', 1)} options={Array.from({ length: 7 }, (_, index) => [index + 1, programSession.cycle.data.from ? shiftScheduledDate(programSession.cycle.data.from, (programSession.week - 1) * 7 + index) : c('第 ' + (index + 1) + ' 天', 'Day ' + (index + 1), (index + 1) + ' 日目')])} required/>}
            <div className="plan-workbench">
            <details className="plan-notes"><summary><span>{t('課表筆記')}</span>{restored && <span className="plan-restored" role="status">{c('草稿', 'Draft', '下書き')}</span>}</summary><textarea ref={attachNote} name="note" aria-label={t('課表筆記')}/></details>
            <div className="plan-exercise-area"><div className="plan-editor-section-heading"><h3>{t`動作（${entries.length}）`}</h3><Button kind="plan-add-exercise" disabled={entries.length >= 100} onClick={() => setPicking(true)}><Icon name="plus"/>{t('新增動作')}</Button></div>
            <div className="plan-targets">{entries.map((entry, i) => {
                const exercise = catalog.byId.get(entry.exerciseId), target = entry.previous || {}, units = exercise ? unitsFor(exercise, entry.key) : exerciseUnits();
                const load = entry.loadPrescription !== undefined ? entry.loadPrescription : target.loadPrescription;
                const metrics = trackingFields(exercise, units);
                const adjustment = hasWeightAdjustment(exercise) ? metrics.find(field => field.key === 'weight') : undefined;
                const regularMetrics = adjustment ? metrics.filter(field => field !== adjustment) : metrics;
                const metricInput = (field: TrackingField, name: string, value: any) => {
                    const displayed = raw(name, field.key === 'reps' ? value : exerciseInput(value, field.key, units));
                    const disabled = !entry.individual && !!load && field.key === 'weight';
                    return field === adjustment
                        ? <PlanWeightAdjustment key={field.key} field={field} name={name} initialValue={displayed} disabled={disabled} saveSign={value => { fields.current[fieldKey(name)] = value; void persist(); }}/>
                        : <Field key={field.key} label={field.label} name={name} disabled={disabled} type="number" min={field.min} step={field.step} value={displayed}/>;
                };
                const anchors = entries.slice(0, i).filter(item => item.exerciseId === entry.exerciseId).map((item, index) => ({ id: item.previous?.prescriptionId || item.key, name: `${index + 1} · ${exerciseName(catalog.byId.get(item.exerciseId)?.data.name)}` }));
                return <section className="plan-target-card" data-entry-key={entry.key} key={entry.key} aria-label={t`動作 ${i + 1}`}><header><span className="plan-target-index">{i + 1}</span><h3>{exerciseName(exercise?.data.name) || exerciseName(target.nameSnapshot)}</h3><details className="plan-target-actions" onKeyDown={event=>{if(event.key==='Escape'&&event.currentTarget.open){event.preventDefault();event.stopPropagation();event.currentTarget.open=false;event.currentTarget.querySelector('summary')?.focus();}}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))event.currentTarget.open=false;}} onToggle={event=>{if(event.currentTarget.open)event.currentTarget.querySelector('div')?.scrollIntoView({block:'nearest'});}}><summary aria-label={c('動作 '+(i+1)+' 選項','Exercise '+(i+1)+' options','種目 '+(i+1)+' の操作')}><Icon name="more" size={20}/></summary><div onClick={event=>{if((event.target as HTMLElement).closest('button')){const details=event.currentTarget.closest('details')!;details.open=false;details.querySelector('summary')?.focus();}}}><Button kind="text small" disabled={i === 0} aria-label={c('上移動作', 'Move exercise up', '種目を上へ')} onClick={() => setEntries(value => { const next = [...value]; [next[i - 1], next[i]] = [next[i], next[i - 1]]; return next; })}>↑ <span>{c('上移', 'Move up', '上へ')}</span></Button><Button kind="text small" disabled={i === entries.length - 1} aria-label={c('下移動作', 'Move exercise down', '種目を下へ')} onClick={() => setEntries(value => { const next = [...value]; [next[i], next[i + 1]] = [next[i + 1], next[i]]; return next; })}>↓ <span>{c('下移', 'Move down', '下へ')}</span></Button><Button kind="text small" aria-label={t`移除動作 ${i + 1}`} onClick={() => setEntries(value => value.filter(item => item.key !== entry.key))}><Icon name="close" size={18}/><span>{c('移除動作', 'Remove exercise', '種目を削除')}</span></Button></div></details></header><input type="hidden" name={'exercise' + i} value={entry.exerciseId}/><div className="plan-target-metrics">
                    <Field label={t('組數')} name={'count' + i} type="number" min="1" max="100" required value={raw('count' + i, target.setCount ?? 3)}/>
                    {exercise && !entry.individual && regularMetrics.map(field => metricInput(field, field.key + i, field.key === 'reps' ? target.reps ?? 5 : target[field.key]))}
                    {exercise && !entry.individual && adjustment && metricInput(adjustment, 'weight' + i, target.weight)}
                </div>
                {target.setPrescriptions?.length > 0 && <label><input type="checkbox" checked={entry.individual === true} onChange={event => setEntries(value => value.map(item => item.key === entry.key ? { ...item, individual: event.target.checked } : item))}/>{c('逐組設定', 'Set each prescription', 'セットごとに設定')}</label>}
                {entry.individual && exercise && <div className="plan-individual-sets">{Array.from({ length: Math.min(100, Math.max(0, Math.floor(Number(raw('count' + i, target.setCount ?? 3))) || 0)) }, (_, n) => target.setPrescriptions?.[Math.min(n, target.setPrescriptions.length - 1)] || {}).map((set: any, n: number) => <div key={n} className="form-grid">
                    <strong>{c((n + 1) + ' 組', 'Set ' + (n + 1), (n + 1) + ' セット')}</strong>
                    {regularMetrics.map(field => metricInput(field, 'set' + field.key + i + ':' + n, set[field.key]))}
                    <Field label={set.effortScale || target.effortScale || 'RPE'} name={'seteffort' + i + ':' + n} type="number" min={(set.effortScale || target.effortScale) === 'RIR' ? 0 : 1} max={10} step="any" value={raw('seteffort' + i + ':' + n, set.effort ?? '')}/>
                    {adjustment && metricInput(adjustment, 'setweight' + i + ':' + n, set.weight)}
                </div>)}</div>}
                <details className="plan-target-options"><summary>{c('休息、器材與其他設定', 'Rest, equipment and more', '休憩・器具・その他の設定')}</summary><AdvancedSetFields inline group="rest-equipment" values={entry.advanced || advancedSetValues(target)} onChange={advanced => setEntries(value => value.map(item => item.key === entry.key ? { ...item, advanced } : item))}/><details className="plan-target-more"><summary aria-label={c('技術與處方設定', 'Technique and prescription settings', 'フォームと処方の設定')} title={c('技術與處方設定', 'Technique and prescription settings', 'フォームと処方の設定')}><Icon name="more" size={20}/></summary><AdvancedSetFields inline group="technique" values={entry.advanced || advancedSetValues(target)} onChange={advanced => setEntries(value => value.map(item => item.key === entry.key ? { ...item, advanced } : item))}/>{exercise && <details className="plan-target-side"><summary>{t('側別')}{target.side && target.side !== 'both' ? ' · ' + ({ left: t('左'), right: t('右'), alternating: t('交替') } as Record<string, string>)[target.side] : ''}</summary><Field label={t('側別')} name={'side' + i} value={raw('side' + i, target.side || units.defaultSide)} options={[["both", t('雙側／未分側')], ['left', t('左')], ['right', t('右')], ['alternating', t('交替')]]}/></details>}{!entry.individual && <LoadPrescriptionFields value={load} anchors={anchors} onChange={loadPrescription => setEntries(value => value.map(item => item.key === entry.key ? { ...item, loadPrescription } : item))}/>}
                    {!entry.individual && !load && <DraftPercentageFields prefix={'pct' + i} value={target.percentagePrescription} raw={raw}/>}</details></details></section>;
            })}</div>
            </div></div>
        </fieldset></div>}
        {ready && <PlanExercisePicker ctx={ctx} active={picking} catalog={catalog} limit={100 - entries.length} onCancel={finishPicking} onAdd={ids => {
            const added = ids.slice(0, 100 - entries.length).map(exerciseId => ({ key: id(), exerciseId }));
            focusEntry.current = added[0]?.key || null;
            setEntries(value => [...value, ...added]); setPicking(false);
        }}/>}
        {!picking && <>{error && <p role="alert" className="error-box">{error}</p>}<div className="form-actions plan-form-actions plan-completion"><span role="status" aria-live="polite">{draftStatus}</span><Button kind="plan-close-action" disabled={saving || !ready} onClick={requestClose}>{t('關閉')}</Button><details className="plan-draft-actions" onKeyDown={event=>{if(event.key==='Escape'&&event.currentTarget.open){event.preventDefault();event.stopPropagation();event.currentTarget.open=false;event.currentTarget.querySelector('summary')?.focus();}}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))event.currentTarget.open=false;}}><summary aria-label={t('更多操作')} title={t('更多操作')}><Icon name="more" size={20}/></summary><div>{ready && <Field label={c('預設休息秒數', 'Default rest seconds', '既定の休憩秒数')} name="planRestSeconds" type="number" min="0" max="3600" step="1" disabled={saving} value={raw("planRestSeconds", version?.data.restSeconds ?? row?.data.restSeconds)}/>}<Button disabled={saving || !ready} onClick={discard}>{c('捨棄草稿', 'Discard draft', '下書きを破棄')}</Button>{changed && !source.current.copy && <Button disabled={saving || !ready} onClick={async () => {
            if (busy.current || finished.current || source.current.copy || !ready || !current()) return;
            busy.current = true; setSaving(true);
            planId.current = id(); versionId.current = id();
            source.current = { copy: true, baseRevision: 0, baseVersion: 0 };
            setChanged(false); setError('');
            try { await persist(); } catch { draftFailure(); }
            finally { busy.current = false; if (current()) setSaving(false); }
        }}>{c('另存為新課表', 'Save as new plan', '新しいプランとして保存')}</Button>}</div></details><Button type="submit" kind="primary" disabled={saving || !ready}>{saving ? t('儲存中…') : source.current.copy ? c('儲存新課表', 'Save new plan', '新しいプランを保存') : c('儲存', 'Save', '保存')}</Button></div></>}
    </form>;
}

const emptySelection = (): CopySelection => ({ plans: [], training_blocks: [], goals: [] });
function CopyForm({ ctx, initial }: { ctx: UIContext; initial?: Partial<CopySelection> }) {
    const [selection, setSelection] = React.useState<CopySelection>({ ...emptySelection(), ...initial });
    const sourceRange = (selected: CopySelection) => {
        const dates = ctx.rows.filter(row => row.kind === 'plans' && selected.plans.includes(row.id)).flatMap(row => [row.data.from, row.data.to]).filter(Boolean).sort();
        return { from: dates[0] || today(), to: dates.at(-1) || today() };
    };
    const [source, setSource] = React.useState(() => sourceRange(selection));
    const [targetFrom, setTargetFrom] = React.useState(today());
    const [batch, setBatch] = React.useState<PlanCopy | null>(null);
    const [ready, setReady] = React.useState(false), [saving, setSaving] = React.useState(false), [progress, setProgress] = React.useState(0), [error, setError] = React.useState('');
    const busy = React.useRef(false), mounted = React.useRef(false);
    React.useEffect(() => {
        mounted.current = true;
        ctx.repo.meta<PlanCopy | null>(planCopyKey).then(saved => { if (mounted.current) { setBatch(saved || null); setReady(true); } }).catch(() => { if (mounted.current) setError(t('暫時無法讀取上次的複製，請重新開啟。')); });
        return () => { mounted.current = false; };
    }, [ctx.repo]);
    let targetTo = '';
    try { targetTo = alignedPlanRange(source.from, source.to, targetFrom).to; } catch {}
    const groups = [['plans', t('課表')]] as const;
    return <form onSubmit={async e => {
        e.preventDefault(); if (busy.current || !ready) return; busy.current = true; setSaving(true); setError('');
        try {
            if (!batch && !selection.plans.length) throw Error(t('請至少選取一份課表。'));
            const pending = batch || preparePlanCopy(ctx.rows, ctx.user.id, selection, source.from, source.to, targetFrom, t('（複本）'));
            setBatch(pending);
            await ctx.repo.meta(planCopyKey, pending);
            const completed = await executePlanCopy(pending, ctx.repo, ctx.write, n => { if (mounted.current) setProgress(n); }, () => mounted.current);
            if (completed) {
                await ctx.repo.meta(planCopyKey, null);
                if (mounted.current) { ctx.close(); ctx.toast(t('已建立複本。')); }
            }
        } catch (error: any) { if (mounted.current) setError(t(/[\u3400-\u9fff]/.test(error.message) ? error.message : '這次複製尚未完成，請重試。')); }
        finally { busy.current = false; if (mounted.current) setSaving(false); }
    }}>
        {batch ? <><p>{t`新的日期範圍：${batch.from} — ${batch.to}`}</p><p>{t`已完成 ${progress}／${batch.operations.length} 個項目`}</p><p className="small muted">{t('重試會接續這次複製。')}</p></> : <>
            {groups.map(([kind, label]) => <fieldset key={kind}><legend>{label}</legend>{singleDayPlans(ctx.rows, ctx.user.id).map(row => <label className="picker-exercise" key={row.id}><input type="checkbox" aria-label={t`複製${label}：${row.data.name}`} checked={selection[kind].includes(row.id)} disabled={!ready || saving} onChange={e => {
                const next = { ...selection, [kind]: e.target.checked ? [...selection[kind], row.id] : selection[kind].filter(value => value !== row.id) };
                setSelection(next); setSource(sourceRange(next));
            }}/><span className="picker-exercise-text"><strong>{row.data.name}</strong>{row.data.from && <small>{row.data.from} — {row.data.to}</small>}</span></label>)}{!singleDayPlans(ctx.rows, ctx.user.id).length && <p className="muted small">{t('尚無可複製的項目')}</p>}</fieldset>)}
            <div className="form-grid"><label className="field"><span>{t('原範圍開始')}</span><input name="sourceFrom" type="date" required value={source.from} onChange={e => setSource({ ...source, from: e.target.value })}/></label><label className="field"><span>{t('原範圍結束')}</span><input name="sourceTo" type="date" required min={source.from} value={source.to} onChange={e => setSource({ ...source, to: e.target.value })}/></label><label className="field"><span>{t('新的開始日期')}</span><input name="targetFrom" type="date" required value={targetFrom} onChange={e => setTargetFrom(e.target.value)}/></label><label className="field"><span>{t('新的結束日期')}</span><input name="targetTo" type="date" value={targetTo} readOnly/></label></div>
        </>}
        {error && <p className="error-box" role="alert">{error}</p>}<div className="form-actions"><Button disabled={saving} onClick={ctx.close}>{t('取消')}</Button><Button type="submit" kind="primary" disabled={!ready || saving}>{t(saving ? '正在複製…' : batch ? '繼續複製' : '建立複本')}</Button></div>
    </form>;
}

export function PlanApplicationForm({ ctx, plan, version, active, initialDate }: { ctx: UIContext; plan: RecordRow; version: RecordRow; active: () => boolean; initialDate?: string }) {
    const [ready, setReady] = React.useState(false), [saving, setSaving] = React.useState(false);
    const [pendingDate, setPendingDate] = React.useState(''), [error, setError] = React.useState(''), [changed, setChanged] = React.useState(false);
    const mounted = React.useRef(false), busy = React.useRef(false);
    const current = () => mounted.current && active();
    React.useEffect(() => {
        mounted.current = true;
        (async () => {
            try {
                const key = planApplicationKey(plan.id);
                await pendingTrainingWrite(ctx.repo, key).catch(() => {});
                if (!current()) return;
                const saved = await ctx.repo.meta<{ userId: string; planId: string; operations: { kind: string; data: { date?: string } }[] } | null>(key);
                if (!current()) return;
                if (saved) {
                    if (saved.userId !== ctx.user.id || saved.planId !== plan.id) throw new PlanApplicationChanged();
                    setPendingDate(saved.operations.find(operation => operation.kind === 'sessions')?.data.date || '');
                }
                setReady(true);
            } catch { if (current()) setError(t('暫時無法讀取上次的訓練，請關閉後重新開啟。')); }
        })();
        return () => { mounted.current = false; };
    }, [ctx.repo, ctx.user.id, plan.id]);
    async function start(date: string, newRecord = false) {
        if (!ready || busy.current || !current()) return;
        busy.current = true; setSaving(true); setError(''); setChanged(false); setPendingDate(date);
        try {
            const sessionId = await applyPlan(ctx.repo, ctx.write, ctx.user.id, plan, version, date, current, newRecord, {}, ctx.writeBatch);
            if (sessionId && current()) { ctx.close(); ctx.goto('/train?session=' + encodeURIComponent(sessionId)); ctx.toast(t('已建立訓練草稿。')); }
        } catch (error) {
            if (current()) { setError(t(error instanceof PlanApplicationChanged ? error.message : '課表尚未完整帶入，請按「繼續帶入」接續。')); setChanged(error instanceof PlanApplicationChanged); }
        } finally { busy.current = false; if (current()) setSaving(false); }
    }
    return <form onSubmit={event => { event.preventDefault(); const date = pendingDate || String(formData(event.currentTarget).date || ''); start(date); }}>
        <p><strong>{plan.data.name}</strong></p><p className="small muted">{t`${version.data.targets?.length || 0} 個動作`}</p>
        <Field key={pendingDate || 'new'} label={t('日期')} name="date" type="date" value={pendingDate || (validDate(initialDate) ? initialDate : today())} required disabled={!ready || saving || !!pendingDate}/>
        {error && <p role="alert" className="error-box">{error}</p>}
        <div className="form-actions"><Button disabled={saving} onClick={ctx.close}>{t('取消')}</Button>{changed ? <Button kind="primary" disabled={!ready || saving} onClick={() => start(pendingDate, true)}>{t('另建一份紀錄')}</Button> : <Button kind="primary" type="submit" data-ux-action="import_plan" disabled={!ready || saving}>{saving ? t('建立中…') : pendingDate ? t('繼續帶入') : c('開始訓練', 'Start workout', 'トレーニングを開始')}</Button>}</div>
    </form>;
}

export function ProgramForm({ ctx, row }: { ctx: UIContext; row?: RecordRow }) {
    const [saving, setSaving] = React.useState(false), [error, setError] = React.useState('');
    return <form onSubmit={async event => {
        event.preventDefault(); if (saving) return; setSaving(true); setError('');
        const values = formData(event.currentTarget);
        try {
            if (row) {
                await ctx.writeBatch!(await loadProgramHeaderWrites(ctx.repo, ctx.user.id, row.id, values as any));
                ctx.close();
            } else {
                const saved = await ctx.write('training_blocks', programHeaderData(values as any));
                ctx.close(); ctx.goto('/plans?program=' + saved.id);
            }
        } catch (reason: any) { setError(reason.message); }
        finally { setSaving(false); }
    }}>
        <fieldset disabled={saving} className="program-form-fields">
            <Field label={t('課表名稱')} name="name" required value={row?.data.name}/>
            <div className="form-grid"><Field label={c('週數', 'Weeks', '週数')} name="weekCount" type="number" min={lastProgramWeek(row?.data.program)} step="1" value={row ? row.data.program.weekCount : 8}/><Field label={c('開始日期', 'Start date', '開始日')} name="from" type="date" value={row?.data.from}/></div>
            <Field label={t('課表筆記')} name="note" type="textarea" value={row?.data.note}/>
        </fieldset>
        {error && <p role="alert" className="error-box">{error}</p>}
        <div className="form-actions"><Button disabled={saving} onClick={ctx.close}>{t('取消')}</Button><Button type="submit" kind="primary" disabled={saving}>{t(saving ? '儲存中…' : row ? '儲存' : '建立課表')}</Button></div>
    </form>;
}

function RemoveLibraryItem({ ctx, row, onDeleted }: { ctx: UIContext; row: RecordRow; onDeleted?: () => void }) {
    const [saving, setSaving] = React.useState(false), [error, setError] = React.useState('');
    const program = row.kind === 'training_blocks', count = program ? (row.data.program.weeks || []).reduce((sum: number, week: any) => sum + week.sessions.length, 0) : 0;
    return <form onSubmit={async event => {
        event.preventDefault(); if (saving) return; setSaving(true); setError('');
        try {
            const rows = (await Promise.all([ctx.repo.list('training_blocks'), ctx.repo.list('plans')])).flat();
            const writes = program ? prepareProgramRemoval(rows, ctx.user.id, row.id) : preparePlanRemoval(rows, ctx.user.id, row.id);
            if (writes.length) await ctx.writeBatch!(writes);
            ctx.close(); onDeleted?.();
        } catch (reason: any) { setError(reason.message); setSaving(false); }
    }}><p>{row.data.name}{program && ' · ' + count + ' ' + c('堂', 'sessions', '回')}</p>
        {error && <p role="alert" className="error-box">{error}</p>}
        <div className="form-actions"><Button disabled={saving} onClick={ctx.close}>{t('取消')}</Button><Button type="submit" kind="danger" disabled={saving}>{t(saving ? '刪除中…' : '刪除')}</Button></div>
    </form>;
}

function ProgramTemplatePicker({ ctx, onSelect }: { ctx: UIContext; onSelect: (plan: RecordRow, version: RecordRow) => void }) {
    const [query, setQuery] = React.useState('');
    const plans = singleDayPlans(ctx.rows, ctx.user.id).filter(plan => plan.data.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
    return <section className="program-template-picker">
        <Field label={c('搜尋單日模板', 'Search day templates', '1日テンプレートを検索')} type="search" onChange={(event: React.ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}/>
        {plans.map(plan => {
            const version = records(ctx, 'plan_versions').filter(row => row.data.planId === plan.id).sort((a, b) => b.data.version - a.data.version)[0];
            return version && <Button key={plan.id} onClick={() => onSelect(plan, version)}>{plan.data.name}<Icon name="plus" size={16}/></Button>;
        })}
    </section>;
}

export function Plans({ ctx }: { ctx: UIContext }) {
    const routeParams = () => new URLSearchParams(typeof location === 'undefined' ? '' : location.hash.split('?')[1] || '');
    const routeView = (): 'library' | 'templates' | 'schedule' => routeParams().get('view') === 'schedule' ? 'schedule' : routeParams().get('view') === 'templates' ? 'templates' : 'library';
    const [view, setView] = React.useState<'library' | 'templates' | 'schedule'>(routeView);
    const [programId, setProgramId] = React.useState(() => routeParams().get('program') || '');
    const sourceRoute = React.useRef<{ hash: string; repo: UIContext['repo']; userId: string; privacy: number; resolved: boolean } | null>(null);
    React.useEffect(() => {
        if (typeof window === 'undefined' || typeof location === 'undefined') return;
        const openSource = () => {
            setView(routeView()); setProgramId(routeParams().get('program') || '');
            const hash = location.hash, previous = sourceRoute.current;
            const privacy = ctx.privacyGeneration || 0;
            if (previous?.hash === hash) {
                if (previous.repo !== ctx.repo || previous.userId !== ctx.user.id || previous.privacy !== privacy) {
                    ctx.close(); sourceRoute.current = { hash, repo: ctx.repo, userId: ctx.user.id, privacy, resolved: true }; return;
                }
                if (previous.resolved) return;
            }
            const route = { hash, repo: ctx.repo, userId: ctx.user.id, privacy, resolved: false };
            sourceRoute.current = route;
            if (hash.split('?')[0] !== '#/plans') return;
            const params = new URLSearchParams(hash.split('?')[1] || '');
            const kind = params.get('kind'), record = params.get('record');
            if (!kind && !record) return;
            const copy = (zh: string, en: string) => getPreferences().locale === 'zh-TW' ? zh : en;
            const row = ['plans', 'plan_versions', 'training_blocks', 'goals'].includes(kind || '') && ctx.api.accountId === ctx.user.id ? ctx.rows.find(item => item.kind === kind && item.id === record && item.userId === ctx.user.id && !item.deletedAt && !item.data.contextPurged && !item.data.privacyErased && !item.data.tombstone) : undefined;
            if (!row) {
                if (previous?.hash !== hash) ctx.modal(copy('紀錄', 'Record'), <p role="status">{copy('找不到這筆紀錄，可能已刪除。請同步後重新開啟紀錄。', 'This record is unavailable or deleted. Sync and reopen the record.')}</p>);
                return;
            }
            let content: React.ReactNode;
            const owned = (item: RecordRow) => item.userId === ctx.user.id && !item.deletedAt && !item.data.contextPurged && !item.data.privacyErased;
            const plan = row.kind === 'plans' ? row : row.kind === 'plan_versions' ? ctx.rows.find(item => item.kind === 'plans' && item.id === row.data.planId && owned(item)) : undefined;
            const version = row.kind === 'plan_versions' ? row : row.kind === 'plans' ? ctx.rows.filter(item => item.kind === 'plan_versions' && item.data.planId === row.id && owned(item)).sort((a, b) => b.data.version - a.data.version)[0] : undefined;
            if (plan && !version) return;
            route.resolved = true;
            if (params.get('action') === 'start' && plan && version) {
                const active = () => sourceRoute.current === route && ctx.api.accountId === ctx.user.id;
                const requestedDate = params.get('date') || '';
                ctx.modal(c('套用課表', 'Use this plan', 'プランを使用'), <PlanApplicationForm ctx={ctx} plan={plan} version={version} active={active} initialDate={validDate(requestedDate) ? requestedDate : undefined}/>);
                return;
            }
            content = plan && version ? row.kind === 'plan_versions' ? <section aria-label={copy('引用的課表版本', 'Cited plan version')}>
                <ol>{(version.data.targets || []).map((target: any, index: number) => {
                    const exercise = ctx.rows.find(item => item.kind === 'exercises' && item.id === target.exerciseId && owned(item));
                    const groups = planPrescriptionGroups(target, exercise, getPreferences().weightUnit);
                    return <li key={index}><strong>{exerciseName(target.nameSnapshot) || exerciseName(exercise?.data.name)}</strong>{groups.map((group, n) => <p className="small" key={n}>{group.count} {copy('組', 'sets')} × {group.text}</p>)}</li>;
                })}</ol>
                {version.data.note && <p className="preserve">{version.data.note}</p>}
                <Button onClick={() => {
                    const latestVersion = ctx.rows.filter(item => item.kind === 'plan_versions' && item.data.planId === plan.id && owned(item)).sort((a, b) => b.data.version - a.data.version)[0];
                    if (latestVersion) ctx.modal(copy('編輯目前課表', 'Edit current plan'), <PlanForm ctx={ctx} row={plan} version={latestVersion}/>);
                }}>{copy('編輯目前課表', 'Edit current plan')}</Button>
            </section> : <PlanForm ctx={ctx} row={plan} version={version}/> : <><RecordDetails data={row.data} rows={ctx.rows}/>{row.kind === 'goals' && <dl className="record-details">{[
                [copy('合計目標', 'Total target'), row.data.totalTargetKg ?? row.data.target, 'kg'],
                [copy('GL 目標', 'GL target'), row.data.glTarget, ''],
                [copy('深蹲', 'Squat'), row.data.squatTargetKg, 'kg'],
                [copy('臥推', 'Bench press'), row.data.benchTargetKg, 'kg'],
                [copy('硬舉', 'Deadlift'), row.data.deadliftTargetKg, 'kg'],
                [copy('協會', 'Federation'), row.data.federation, ''],
                [copy('量級', 'Weight class'), row.data.weightClass, ''],
            ].filter(([, value]) => value != null && value !== '').map(([label, value, unit]) => <div key={label}><dt>{label}</dt><dd>{value} {unit}</dd></div>)}</dl>}</>;
            ctx.modal(copy('紀錄', 'Record'), <React.Fragment key={ctx.user.id + ':' + row.kind + ':' + row.id}><p>{row.data.name || exerciseName(row.data.nameSnapshot)}{row.kind === 'plan_versions' && ` · ${copy('版本', 'Version')} ${row.data.version}`} · {row.data.date || row.data.targetDate || row.data.validFrom || row.data.startDate || row.data.from || row.createdAt.slice(0, 10)}{(row.data.to || row.data.validTo || row.data.endDate) && ` — ${row.data.to || row.data.validTo || row.data.endDate}`}</p>{content}</React.Fragment>);
        };
        openSource();
        window.addEventListener('hashchange', openSource);
        return () => window.removeEventListener('hashchange', openSource);
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration, ctx.rows]);

    const mounted = React.useRef(false), latest = React.useRef(ctx);
    latest.current = ctx;
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, [ctx.repo, ctx.user.id]);
    const versions = records(ctx, 'plan_versions');
    const copy = (initial?: Partial<CopySelection>) => ctx.modal(t('複製課表'), <CopyForm ctx={ctx} initial={initial}/>);
    function start(plan: RecordRow) {
        if (!mounted.current) return;
        const version = versions.filter(v => v.data.planId === plan.id).sort((a, b) => b.data.version - a.data.version)[0];
        if (!version) return;
        const active = () => mounted.current && latest.current.repo === ctx.repo && latest.current.user.id === ctx.user.id;
        const requestedDate = new URLSearchParams(typeof location === 'undefined' ? '' : location.hash.split('?')[1] || '').get('date') || '';
        ctx.modal(c('套用課表', 'Use this plan', 'プランを使用'), <PlanApplicationForm ctx={ctx} plan={plan} version={version} active={active} initialDate={validDate(requestedDate) ? requestedDate : undefined}/>);
    }
    const programs = savedPrograms(ctx.rows, ctx.user.id), templates = singleDayPlans(ctx.rows, ctx.user.id);
    const cycle = programs.find(row => row.id === programId);
    const createProgram = () => ctx.modal(t('新增課表'), <ProgramForm ctx={ctx}/>);
    const createTemplate = () => ctx.modal(c('新增單日模板', 'New day template', '1日テンプレートを追加'), <PlanForm ctx={ctx}/>);
    const editProgram = (row: RecordRow) => ctx.modal(c('編輯課表', 'Edit program', 'プログラムを編集'), <ProgramForm ctx={ctx} row={row}/>);
    const editPlan = (plan: RecordRow, version?: RecordRow) => ctx.modal(t('修改課表'), <PlanForm ctx={ctx} row={plan} version={version}/>);
    const removePlan = (row: RecordRow) => ctx.modal(c('刪除課表', 'Delete plan', 'プランを削除'), <RemoveLibraryItem ctx={ctx} row={row}/>);
    const removeProgram = (row: RecordRow) => ctx.modal(c('刪除課表', 'Delete plan', 'プランを削除'), <RemoveLibraryItem ctx={ctx} row={row} onDeleted={() => ctx.goto('/plans')}/>);
    const addSession = (cycle: RecordRow, week: number, template?: RecordRow, version?: RecordRow) => ctx.modal(c('新增一堂', 'Add session', 'セッションを追加'), <PlanForm key={cycle.id + ':' + week + ':' + (template?.id || 'new')} ctx={ctx} version={version} initialName={template?.data.name} programSession={{ cycle, week }}/>);
    return <div id="atlas463-plans" className="plans-page" data-atlas-composition="cue-sheet"><Heading title={t('課表')} action={<div className="form-actions plan-heading-actions"><select className="plan-mobile-view" aria-label={c('課表檢視', 'Plan view', 'プランの表示')} value={view} onChange={event => { const next = event.target.value as typeof view; setView(next); ctx.goto(next === 'library' ? '/plans' : '/plans?view=' + next); }}><option value="library">{c('課表庫', 'Plan library', 'プラン一覧')}</option><option value="schedule">{c('日曆', 'Calendar', 'カレンダー')}</option><option value="templates">{c('單日模板', 'Day templates', '1日テンプレート')}</option></select>
        <Button kind="text small plan-back" onClick={() => ctx.goto('/train?view=history')}><span className="flipped"><Icon name="arrow" size={18}/></span>{c('返回訓練', 'Back to training', 'トレーニングに戻る')}</Button>
        <details className="plan-page-tools"><summary aria-label={t('更多操作')} title={t('更多操作')}><Icon name="more" size={20}/></summary><div onClick={event => { if ((event.target as HTMLElement).closest('button')) event.currentTarget.closest('details')!.open = false; }}>{view === 'library' && cycle && <ProgramActions ctx={ctx} cycle={cycle} onEdit={() => editProgram(cycle)} onDelete={() => removeProgram(cycle)}/>}{view === 'templates' && <><ImportSharedTemplateButton ctx={ctx}/><Button onClick={() => copy()}>{t('複製課表')}</Button></>}<Button onClick={() => ctx.modal(c('比賽與週期', 'Meets and training cycles', '大会とトレーニング周期'), <AthleteGoals ctx={ctx}/>)}>{c('比賽與週期', 'Meets and training cycles', '大会とトレーニング周期')}</Button></div></details>
        {view !== 'schedule' && <Button kind="primary" aria-label={view === 'templates' ? c('新增單日模板', 'New day template', '1日テンプレートを追加') : t('新增課表')} onClick={view === 'templates' ? createTemplate : createProgram}><Icon name="plus"/><span className="plan-create-label">{view === 'templates' ? c('新增單日模板', 'New day template', '1日テンプレートを追加') : t('新增課表')}</span><span className="plan-create-short" aria-hidden="true">{c('新增','New','追加')}</span></Button>}
    </div>}/>
    <nav className="plan-views" aria-label={c('課表檢視', 'Plan views', 'プランの表示')}>
        <Button kind={'text' + (view === 'library' ? ' selected' : '')} aria-current={view === 'library' ? 'page' : undefined} onClick={() => { setView('library'); ctx.goto('/plans'); }}>{c('課表庫', 'Plan library', 'プラン一覧')}</Button>
        <Button kind={'text' + (view === 'schedule' ? ' selected' : '')} aria-current={view === 'schedule' ? 'page' : undefined} onClick={() => { setView('schedule'); ctx.goto('/plans?view=schedule'); }}>{c('日曆', 'Calendar', 'カレンダー')}</Button>
        <Button kind={'text' + (view === 'templates' ? ' selected' : '')} aria-current={view === 'templates' ? 'page' : undefined} onClick={() => { setView('templates'); ctx.goto('/plans?view=templates'); }}>{c('單日模板', 'Day templates', '1日テンプレート')}</Button>
    </nav>
    {view === 'library' && cycle && <TrainingPrograms key={cycle.id} ctx={ctx} cycle={cycle} onEdit={editPlan} onStart={start} onDeleteSession={removePlan} onAdd={week => addSession(cycle, week)} hasTemplates={templates.length > 0} onTemplate={week => ctx.modal(c('加入單日模板', 'Add day template', '1日テンプレートを追加'), <ProgramTemplatePicker ctx={ctx} onSelect={(plan, version) => addSession(cycle, week, plan, version)}/>)}/>}
    {view === 'library' && !cycle && (programs.length ? <ProgramLibrary ctx={ctx} onResume={editPlan} onOpen={row => ctx.goto('/plans?program=' + row.id)} onEdit={editProgram} onDelete={removeProgram}/> : <Empty title={t('尚無課表')}/>)}
    {view === 'schedule' && <PlanSchedule ctx={ctx} params={routeParams()} onCreateTemplate={createTemplate}/>}
    {view === 'templates' && (templates.length ? <PlanLibrary ctx={ctx} onEdit={editPlan} onStart={start} onCopy={plan => copy({ plans: [plan.id] })} onDelete={removePlan}/> : <Empty title={c('尚無單日模板', 'No day templates yet', '1日テンプレートはまだありません')} action={<ImportSharedTemplateButton ctx={ctx}/>}/>)}
    </div>;
}
