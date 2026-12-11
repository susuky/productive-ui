import { ActionMenu } from '../components/ActionMenu.tsx';
import {SessionActivityButton} from '../components/SessionActivityButton.tsx';
import {ActivityContext} from '../components/ActivityController.tsx';
import {WorkoutRecovery} from '../components/WorkoutRecovery.tsx';
import { exerciseName } from '../lib/exercise-names.ts';
import { exerciseUnits, exerciseMetrics, exerciseInput, exerciseCanonical, isBodyweightMode, readableExerciseDefinitions } from '../../../../packages/domain/exercise-settings.ts';
import { exercisePerformanceContext } from '../../../../packages/domain/exercise-performance.ts';
import * as React from 'react';
import '../components/Atlas463.css';
import { TrainingDate } from '../components/TrainingDate.tsx';
import { TechniqueFollowUps } from '../components/TechniqueReview.tsx';
import { WorkoutProgress } from '../components/AthleteProgress.tsx';
import './Training.css';
import '../components/WorkoutLedger.css';
import './ExerciseBrowser.css';
import './ExerciseLibraryThumb.css';
import './ExerciseAnalysis.css';
import { getPreferences, today, number, measurement } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import { validDate } from '../../../../packages/domain/validate.ts';
import { id, stableJson, TRACKING_MODES, WEIGHT_MODES, DomainError } from '../../../../packages/domain/types.ts';
import type { Kind, RecordRow } from '../../../../packages/domain/types.ts';
import type { BatchWrite, RecordQuery } from '../../../../packages/storage/repository.ts';
import { pageCoachInputToken, recordRowsForKinds } from '../lib/record-view.ts';
import { Button, Field, Empty, Heading, Icon } from '../components/ui.tsx';
import { TrainingDeleteConfirm } from '../components/TrainingDeleteConfirm.tsx';
import { sessionDisplayName, displayValue } from '../lib/presentation.ts';
import { SetTags } from '../components/SetTags.tsx';
import { setTags } from '../lib/set-tags.ts';
import { effectiveSetKind, trainingEffortScale, effortDisplayValue, effortOptions, effortInputData } from '../../../../packages/domain/training-logging.ts';
import { formData, numberOrNull } from '../lib/api.ts';
import { records } from '../lib/context.ts';
import { moveTrainingItem, nextPosition, pendingTrainingWrite, persistTrainingValue, sortByPosition } from '../lib/training.ts';
import { SetLogger, type SetEntryHandle } from '../components/SetLogger.tsx';
import { TrainingMoveButtons, TrainingReorderHandle } from '../components/TrainingReorder.tsx';
import type { UIContext } from '../lib/context.ts';
import { emptyExerciseFilter, exerciseCatalog, exerciseMediaId, blockExerciseMedia, filterExercises, saveExerciseFavorite, ensureCatalogExercise, isCatalogExercise } from '../lib/exercises.ts';
import { blockInputData } from '../../../../packages/domain/exercise-media.ts';
import type { ExerciseCatalog, ExerciseFilter } from '../lib/exercises.ts';
import { sessionSupersets } from '../../../../packages/domain/supersets.ts';
import { saveSessionSuperset } from '../lib/training-supersets.ts';
import { SupersetForm } from '../components/SupersetForm.tsx';
import { RestTimer, requestRestTimer } from '../components/RestTimer.tsx';
import { advancedSetValues, advancedSetData } from '../lib/strength-input.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { WorkoutCopyForm } from '../components/WorkoutCopyForm.tsx';
import { WorkoutPlanReference } from '../components/WorkoutPlanReference.tsx';
import { ShareTrainingButton } from '../components/ShareContent.tsx';
import { TrainingMediaButton } from '../components/TrainingMediaButton.tsx';
import { CompetitionForm, CompetitionComparison } from '../components/CompetitionForm.tsx';
import { sessionTemplateTargets } from '../lib/training-template.ts';
import { PlanForm } from './Plans.tsx';
import { ExerciseDemo } from '../components/ExerciseDemo.tsx';
import { ExerciseThumbnail, exerciseImageAsset } from '../components/ExerciseThumbnail.tsx';
import { MediaAttachments } from '../components/MediaAttachments.tsx';
import { cacheMedia } from '../lib/media.ts';
import { WorkoutCalendar } from '../components/WorkoutCalendar.tsx';
import { SessionForm } from '../components/WorkoutForm.tsx';
import { changeWorkoutExercise, deleteWorkoutExercise, deleteWorkoutSession, nameWorkoutAfterFirstExercise } from '../lib/workout-actions.ts';
import { trainingHistory, TRAINING_HISTORY_PAGE_SIZE, type TrainingHistoryBlockSummary } from '../lib/training-history.ts';
import { currentAnalysisReturn, exerciseAnalysisUrl, restoreStrengthScroll, safeAnalysisReturn, strengthCopy } from '../lib/strength-view.ts';
import { mergeScopeRows, readScopedExerciseMedia, readScopedRows, readScopedWorkouts, sameRecordScope, useScopedRows } from '../lib/scoped-records.ts';
export { SessionForm } from '../components/WorkoutForm.tsx';
export function ExerciseForm({ ctx, row, onSaved, initialName = '' }: any) {
    const [mode, setMode] = React.useState(row?.data.trackingMode || 'weight_reps');
    const initialDisplayName = React.useRef(exerciseName(row?.data.name ?? initialName.trim()));
    const [busy, setBusy] = React.useState(false), [error, setError] = React.useState('');
    const entityId = React.useRef(row?.id || id()), locked = React.useRef(false), mounted = React.useRef(false), latest = React.useRef(ctx); latest.current = ctx;
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const metrics = exerciseMetrics(mode), secondary = row?.data.secondaryMuscles;
    const [attachmentIds, setAttachmentIds] = React.useState<string[]>(() => [...new Set<string>([...(Array.isArray(row?.data.attachmentIds) ? row.data.attachmentIds : []), ...ctx.rows.filter((item: RecordRow) => item.userId === ctx.user.id && !item.deletedAt && item.kind === 'media_links' && item.data.targetKind === 'exercises' && item.data.targetId === row?.id).map((item: RecordRow) => item.data.mediaId)])]);
    const [mediaBusy, setMediaBusy] = React.useState(false);
    const [animationBusy, setAnimationBusy] = React.useState(false);
    const formRef = React.useRef<HTMLFormElement>(null);
    const generateAnimation = async () => {
        if (animationBusy || mediaBusy || busy || !formRef.current) return;
        const data = formData(formRef.current), name = String(data.name || '').trim(), equipment = String(data.equipment || '').trim();
        if (!name) { setError(t('請先輸入動作名稱。')); return; }
        if (attachmentIds.length >= 20) { setError(t('動作最多保留 20 張圖片。')); return; }
        const origin = ctx, current = () => mounted.current && latest.current.repo === origin.repo && latest.current.user.id === origin.user.id;
        setAnimationBusy(true); setError('');
        try {
            const result = await origin.api.request('/v1/exercises/cover/generate', 'POST', { name, equipment }, { timeoutMs: 270_000 });
            if (!current()) return;
            const animation = result.animation;
            if (animation?.mimeType !== 'image/gif' || typeof animation.base64 !== 'string') throw Error('生成服務未回傳動作 GIF。');
            const bytes = Uint8Array.from(atob(animation.base64), character => character.charCodeAt(0));
            const file = new File([bytes], 'exercise-' + id() + '.gif', { type: 'image/gif' });
            const asset = await cacheMedia(origin, file, undefined, () => {}, 'ai_generated');
            await origin.repo.meta('media:' + asset.id + ':thumbnail', 'data:' + result.mimeType + ';base64,' + result.base64);
            if (current()) setAttachmentIds(previous => [...new Set([...previous, asset.id])]);
        } catch (failure: any) { if (current()) setError(t(failure.message || '無法生成動作 GIF。')); }
        finally { if (current()) setAnimationBusy(false); }
    };

    const catalog = exerciseCatalog(ctx.rows, ctx.user.id, undefined, true);
    const primary = Array.isArray(row?.data.primaryMuscles) ? row.data.primaryMuscles.join('、') : '';
    const equipmentOptions = [...new Set([...catalog.equipment, row?.data.equipment].filter(Boolean))];
    const muscleOptions = [...new Set([...catalog.primaryMuscles, primary].filter(Boolean))];
    const secondaryText = Array.isArray(secondary) ? secondary.filter((value: unknown) => typeof value === 'string').join(', ') : typeof secondary === 'string' ? secondary : '';
    return <form ref={formRef} className="exercise-form" onSubmit={async e => {
        e.preventDefault(); if (locked.current || mediaBusy || animationBusy) return;
        const owner = ctx, current = () => mounted.current && latest.current.repo === owner.repo && latest.current.user.id === owner.user.id && latest.current.privacyGeneration === owner.privacyGeneration;
        const d = formData(e.currentTarget), { weightUnit: _w, timeUnit: _t, distanceUnit: _d, ...previous } = row?.data || {};
        locked.current = true; setBusy(true); setError('');
        try {
            const exerciseData = { ...previous, name: row && d.name === initialDisplayName.current ? row.data.name : d.name, trackingMode: d.trackingMode, weightMode: isBodyweightMode(d.trackingMode) ? 'added' : d.weightMode || previous.weightMode || 'total', equipment: d.equipment, attachmentIds,
                aliases: String(d.aliases || '').split(',').map(s => s.trim()).filter(Boolean), primaryMuscles: String(d.primaryMuscles || '').split(/[,，、]/).map(s => s.trim()).filter(Boolean), secondaryMuscles: String(d.secondaryMuscles || '').split(/[,，、]/).map(s => s.trim()).filter(Boolean), family: d.family, movementPattern: String(d.movementPattern || '').trim(), note: d.note, restSeconds: numberOrNull(d.restSeconds),
                ...(metrics.includes('weight') && d.weightUnit ? { weightUnit: d.weightUnit } : {}), ...(metrics.includes('seconds') ? { timeUnit: d.timeUnit } : {}), ...(metrics.includes('meters') ? { distanceUnit: d.distanceUnit } : {}), defaultSide: d.defaultSide };
            const detached = owner.rows.filter((item: RecordRow) => item.userId === owner.user.id && !item.deletedAt && item.kind === 'media_links' && item.data.targetKind === 'exercises' && item.data.targetId === entityId.current && !attachmentIds.includes(item.data.mediaId));
            const saved = detached.length && owner.writeBatch ? (await owner.writeBatch([{ kind: 'exercises', data: exerciseData, entityId: entityId.current, expectedRevision: row?.revision || 0 }, ...detached.map((item: RecordRow) => ({ kind: 'media_links' as const, data: {}, entityId: item.id, remove: true, expectedRevision: item.revision }))]))[0] : await owner.write('exercises', exerciseData, entityId.current, false, row?.revision || 0);
            if (current()) { if (onSaved) onSaved(saved); else owner.close(); }
        } catch (failure: any) { if (current()) setError(t(failure instanceof DomainError ? failure.message : '動作尚未儲存，請重試。')); }
        finally { locked.current = false; if (current()) setBusy(false); }
    }}><div className="form-grid"><Field label={t('動作名稱')} name="name" required value={initialDisplayName.current}/><Field label={t('器材')} name="equipment" value={row?.data.equipment} options={[["", t('未指定')], ...equipmentOptions.map(value => [value, value])]}/>
        <Field label={t('記錄方式')} name="trackingMode" value={mode} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setMode(e.target.value)} options={TRACKING_MODES.map((v, i) => [v, [t('重量 × 次數'), t('次數'), t('負重 × 時間'), t('持續時間'), t('距離 × 時間'), t('負重 × 距離'), t('自重 × 次數'), t('自重 × 時間')][i]])}/>
        <Field label={t('主要部位')} name="primaryMuscles" value={primary} options={[["", t('未指定')], ...muscleOptions.map(value => [value, value])]}/>
        {metrics.includes('weight') && !isBodyweightMode(mode) && <Field label={t('重量的意義')} name="weightMode" value={row?.data.weightMode || 'total'} options={WEIGHT_MODES.map((v, i) => [v, [t('總重量'), t('單手'), t('每側'), t('自重'), t('額外負重'), t('輔助減重'), t('器械顯示值')][i]])}/>}
        {metrics.includes('weight') && <Field label={t('動作重量單位')} name="weightUnit" value={row?.data.weightUnit || ''} options={[["", t('依顯示設定')], ['kg', 'kg'], ['lb', 'lb']]}/>}
        {metrics.includes('seconds') && <Field label={t('動作時間單位')} name="timeUnit" value={row?.data.timeUnit || 's'} options={[["s", t('秒')], ['min', t('分')]]}/>}
        {metrics.includes('meters') && <Field label={t('動作距離單位')} name="distanceUnit" value={row?.data.distanceUnit || 'm'} options={['m', 'km']}/>}
        </div><div className="button-row"><Button kind="small" disabled={busy || mediaBusy || animationBusy} onClick={() => void generateAnimation()}>{animationBusy ? c('生成中…', 'Generating…', '生成中…') : c('AI 生成動作', 'Generate exercise', 'AIで動作を生成')}</Button></div><MediaAttachments ctx={ctx} imagesOnly purpose="exercise" draftOnly attachmentIds={attachmentIds} onAdded={rows => setAttachmentIds(previous => [...new Set([...previous, ...rows.map(row => row.id)])])} onRemoved={id => setAttachmentIds(previous => previous.filter(value => value !== id))} onBusyChange={setMediaBusy}/><details className="exercise-advanced"><summary>{t('詳細設定')}</summary><div className="form-grid"><Field label={t('預設側別')} name="defaultSide" value={row?.data.defaultSide || 'both'} options={[["both", t('雙側／未分側')], ['left', t('左')], ['right', t('右')], ['alternating', t('交替')]]}/>
        <Field label={t('別名（逗號分隔）')} name="aliases" value={row?.data.aliases?.join(', ')}/><Field label={t('次要部位（逗號分隔）')} name="secondaryMuscles" value={secondaryText}/><Field label={t('動作族群（可空白）')} name="family" value={row?.data.family}/></div>
        <Field label={t('動作模式')} name="movementPattern" value={row?.data.movementPattern || ''} maxLength={100}/>
        <Field label={c('預設休息秒數', 'Default rest seconds', '既定の休憩秒数')} name="restSeconds" type="number" min="0" max="3600" step="1" value={row?.data.restSeconds}/>
        <Field label={t('說明')} name="note" type="textarea" value={row?.data.note}/></details>{error && <p className="error-box" role="alert">{error}</p>}<div className="form-actions"><Button kind="primary" type="submit" disabled={busy || mediaBusy || animationBusy}>{t('儲存動作')}</Button></div></form>;
}
export function SetForm({ ctx, block, row, previous }: any) {
    const definition = ctx.repo?.readScopedView ? readableExerciseDefinitions(ctx.rows, ctx.user.id).get(block.data.exerciseId) : records(ctx, 'exercises').find(item => item.id === block.data.exerciseId);
    const exercise = definition && { ...definition, data: exercisePerformanceContext(definition.data, block.data) };
    const metrics = exerciseMetrics(exercise?.data.trackingMode);
    const [units] = React.useState(() => exerciseUnits(exercise, getPreferences().weightUnit));
    const v = row?.data || { ...previous?.data, effort: null, note: '' };
    const [error, setError] = React.useState(''), [busy, setBusy] = React.useState(false), [confirmDelete, setConfirmDelete] = React.useState(false);
    const locked = React.useRef(false);
    const effortScale = trainingEffortScale(ctx.rows, ctx.user.id);
    const shownEffort = effortDisplayValue(v.effort, v.effortScale, effortScale);
    const [tags, updateTags] = React.useState(() => setTags(row?.data.tags));
    const advanced = advancedSetValues(v);
    const entityId = React.useRef(row?.id || id()), mounted = React.useRef(false), latest = React.useRef(ctx); latest.current = ctx;
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    async function persist(data: Record<string, unknown>, remove = false) {
        if (locked.current) return false;
        const owner = ctx, current = () => mounted.current && latest.current.repo === owner.repo && latest.current.user.id === owner.user.id;
        locked.current = true; setBusy(true); setError('');
        try {
            await owner.write('sets', data, entityId.current, remove);
            if (current()) owner.close();
            return true;
        } catch (e: any) {
            if (current()) setError(t(e instanceof DomainError ? e.message : remove ? '這一組尚未刪除，請再試一次。' : '這一組尚未儲存，輸入仍保留在這裡，請再試一次。'));
            return false;
        } finally { locked.current = false; if (current()) setBusy(false); }
    }
    return <form aria-busy={busy} onSubmit={async e => {
        e.preventDefault(); if (locked.current) return; const d = formData(e.currentTarget);
        const data = { ...(row ? v : {}), sessionId: block.data.sessionId, blockId: block.id, exerciseId: block.data.exerciseId, position: row?.data.position ?? nextPosition(records(ctx, 'sets').filter((r: any) => r.data.blockId === block.id)),
            ...Object.fromEntries((['weight', 'reps', 'seconds', 'meters'] as const).map(key => [key, metrics.includes(key) ? exerciseCanonical(String(d[key] ?? ''), key, units, v[key]) : v[key] ?? null])), ...effortInputData(v, effortScale, String(d.effort ?? '')), side: d.side, setKind: effectiveSetKind(d.setKind), status: d.status, ...(tags.length || row?.data.tags !== undefined ? { tags } : {}), note: d.note, ...advancedSetData(advanced, row?.data) };
        await persist(data);
    }}><fieldset disabled={busy || confirmDelete} className="set-edit-fields"><div className="form-grid">{metrics.includes('weight') && <Field label={isBodyweightMode(exercise?.data.trackingMode) ? t('負重／輔助') + ' ' + units.weightUnit : t`重量（${units.weightUnit}）`} name="weight" type="text" inputMode="decimal" pattern={'(?:\\+|-)?(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)'} value={exerciseInput(v.weight, 'weight', units)}/>}{metrics.includes('reps') && <Field label={t('次數')} name="reps" type="number" inputMode="numeric" min="0" step="1" value={v.reps}/>}
        {metrics.includes('seconds') && <Field label={t(units.timeUnit === 'min' ? '時間（分）' : '時間（秒）')} name="seconds" type="number" min="0" step="any" value={exerciseInput(v.seconds, 'seconds', units)}/>}{metrics.includes('meters') && <Field label={t(units.distanceUnit === 'km' ? '距離（km）' : '距離（m）')} name="meters" type="number" min="0" step="any" value={exerciseInput(v.meters, 'meters', units)}/>}
        <Field key={effortScale} label={effortScale} name="effort" value={shownEffort} options={effortOptions(effortScale, shownEffort).map(value => [value, value || '—'])}/><Field label={t('側別')} name="side" value={v.side || (row ? 'both' : units.defaultSide)} options={[["both", t('雙側／未分側')], ['left', t('左')], ['right', t('右')], ['alternating', t('交替')]]}/><Field label={t('組別')} name="setKind" value={effectiveSetKind(v.setKind)} options={[["work", t('工作組')], ['warmup', t('Warmup 暖身組')], ['test', t('測試組')]]}/><Field label={t('結果')} name="status" value={v.status || 'completed'} options={[["completed", t('完成')], ['failed', t('失敗試舉')], ['partial', t('部分完成')], ['planned', t('待記錄')]]}/></div><SetTags value={tags} onChange={updateTags}/><Field label={t('筆記')} name="note" type="textarea" value={row?.data.note || ''}/></fieldset>{error && <p className="error-box" role="alert">{error}</p>}{confirmDelete ? <TrainingDeleteConfirm ctx={ctx} title={t('刪除這一組')} date={records(ctx, 'sessions').find(item => item.id === block.data.sessionId)?.data.date || ''} name={exerciseName(block.data.nameSnapshot) || exerciseName(exercise?.data.name) || t('動作')} count={1} onCancel={() => setConfirmDelete(false)} onDelete={() => persist({}, true)} errorMessage={() => error}/> : <div className="form-actions">{row && <Button disabled={busy} kind="danger" onClick={() => setConfirmDelete(true)}>{t('刪除')}</Button>}<Button disabled={busy} kind="primary" type="submit">{row ? t('儲存修改') : t('加入這一組')}</Button></div>}</form>;
}

function ExerciseFilters({ catalog, filter, onChange, disabled = false, compact = false, tools }: { catalog: ExerciseCatalog; filter: ExerciseFilter; onChange: (filter: ExerciseFilter) => void; disabled?: boolean; compact?: boolean; tools?: React.ReactNode }) {
    const filters = <><div className="picker-filters" role="group" aria-label={t("動作清單範圍")}>{([['recent', '最近使用'], ['favorites', '收藏'], ['all', '全部動作']] as const).map(([scope, label]) => <Button key={scope} kind={filter.scope === scope ? 'small selected' : 'small'} aria-pressed={filter.scope === scope} disabled={disabled} onClick={() => onChange({ ...filter, scope })}>{t(label)}</Button>)}</div>
        <div className="form-grid exercise-filter-controls"><label className="field"><span>{t('器材')}</span><select aria-label={t('器材')} value={filter.equipment} disabled={disabled} onChange={e => onChange({ ...filter, equipment: e.target.value })}><option value="">{t('全部器材')}</option>{catalog.equipment.map(value => <option key={value} value={value}>{value}</option>)}</select></label><label className="field"><span>{t('主要部位')}</span><select aria-label={t('主要部位')} value={filter.muscle} disabled={disabled} onChange={e => onChange({ ...filter, muscle: e.target.value })}><option value="">{t('全部部位')}</option>{catalog.primaryMuscles.map(value => <option key={value} value={value}>{value}</option>)}</select></label></div></>;
    const activeFilters = [filter.equipment, filter.muscle].filter(Boolean).length;
    return <><label className="picker-search"><Icon name="search"/><input type="search" enterKeyHint="search" aria-label={t("搜尋動作、別名或器材")} placeholder={t("搜尋動作")} value={filter.query} disabled={disabled} onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.blur(); } }} onChange={e => onChange({ ...filter, query: e.target.value })}/>{filter.query && <Button kind="text small" aria-label={t('清除動作搜尋')} disabled={disabled} onClick={() => onChange({ ...filter, query: '' })}><Icon name="close" size={16}/></Button>}</label>
        {compact ? <div className="picker-control-row"><details className="picker-filter-disclosure"><summary>{t('篩選')}<span>{[filter.scope === 'recent' ? t('最近使用') : filter.scope === 'favorites' ? t('收藏') : '', activeFilters ? String(activeFilters) : ''].filter(Boolean).join(' · ')}</span></summary><div className="picker-expanded-filters">{filters}</div></details><div className="picker-list-tools">{tools}</div></div> : filters}
    </>;
}

function ExerciseFilterEmpty({ catalog, filter, onChange, onCreate, disabled = false }: { catalog: ExerciseCatalog; filter: ExerciseFilter; onChange: (filter: ExerciseFilter) => void; onCreate?: () => void; disabled?: boolean }) {
    return <div className="picker-empty"><p>{filter.query || filter.equipment || filter.muscle ? t('找不到符合的動作') : filter.scope === 'favorites' ? t('還沒有收藏的動作') : filter.scope === 'recent' ? t('還沒有最近使用的動作') : t('找不到符合的動作')}</p>{filter.query.trim() && onCreate && <Button kind="small" disabled={disabled} onClick={onCreate}>{t`新增「${filter.query.trim()}」`}</Button>}{!!catalog.exercises.length && <Button kind="text" disabled={disabled} onClick={() => onChange({ ...emptyExerciseFilter })}>{t('查看全部動作')}</Button>}</div>;
}

export function useExerciseFavorites(ctx: UIContext, onSaved?: (row: RecordRow) => void, onAdopted?: (row: RecordRow, choiceId: string) => void, blocked = () => false) {
    const [busy, setBusy] = React.useState(false), [error, setError] = React.useState('');
    const locked = React.useRef(false), mounted = React.useRef(false), latest = React.useRef(ctx), preferenceId = React.useRef(id());
    latest.current = ctx;
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const save = async (exerciseId: string, favorite: boolean) => {
        if (locked.current || blocked()) return;
        const owner = ctx, current = () => mounted.current && latest.current.repo === owner.repo && latest.current.user.id === owner.user.id;
        locked.current = true; setBusy(true); setError('');
        try {
            const row = await saveExerciseFavorite(owner, exerciseId, favorite, preferenceId.current, current, onAdopted);
            if (row && current()) onSaved?.(row);
        } catch { if (current()) setError(t('收藏尚未儲存，請再按一次。')); }
        finally { locked.current = false; if (current()) setBusy(false); }
    };
    return { busy, error, save, pending: () => locked.current };
}

function FavoriteButton({ exercise, favorite, disabled, onChange }: { exercise: RecordRow; favorite: boolean; disabled: boolean; onChange: (id: string, favorite: boolean) => void }) {
    return <Button kind="text small exercise-favorite" aria-pressed={favorite} aria-label={favorite ? t`取消收藏${exerciseName(exercise.data.name)}` : t`收藏${exerciseName(exercise.data.name)}`} title={favorite ? t('已收藏') : t('加入收藏')} disabled={disabled} onClick={() => onChange(exercise.id, !favorite)}><svg width="20" height="20" viewBox="0 0 24 24" fill={favorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.3-5.7-3-5.7 3 1.1-6.3-4.5-4.4 6.3-.9Z"/></svg></Button>;
}

export function ExerciseDetails({ ctx, exercise, catalog, onBack, onEdit, action, disabled = false }: { ctx?: UIContext; exercise: RecordRow; catalog: ExerciseCatalog; onBack: () => void; onEdit: () => void; action?: React.ReactNode; disabled?: boolean }) {
    const heading = React.useRef<HTMLHeadingElement>(null);
    const [playing, setPlaying] = React.useState(() => typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    React.useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [exercise.id]);
    const metadata = catalog.metadata.get(exercise.id)!, mediaId = exerciseMediaId(catalog, exercise);
    const customImage = exerciseImageAsset(ctx, exercise);
    const aliases = metadata.aliases.filter(value => value !== exercise.data.name);
    return <section className="exercise-details" aria-label={t('動作詳細資料')}>
        <Button kind="text small exercise-details-back" onClick={onBack}><span className="flipped"><Icon name="arrow" size={16}/></span>{t('返回動作清單')}</Button>
        <h3 ref={heading} tabIndex={-1}>{exerciseName(exercise.data.name)}</h3>
        {action && <div className="exercise-details-actions">{action}</div>}
        {customImage ? <div className="exercise-custom-preview"><ExerciseThumbnail ctx={ctx} exercise={exercise} playing={playing} alt={exerciseName(exercise.data.name)}/>{customImage.data.mimeType === 'image/gif' && <Button kind="small" onClick={() => setPlaying(value => !value)}>{playing ? c('暫停', 'Pause', '一時停止') : c('播放動作', 'Play exercise', '動作を再生')}</Button>}</div> : mediaId && <ExerciseDemo key={exercise.id} exercise={exercise} mediaId={mediaId}/>}
        <dl className="exercise-details-data">
            {!!metadata.primaryMuscles.length && <><dt>{t('主要部位')}</dt><dd>{metadata.primaryMuscles.join(' · ')}</dd></>}
            {metadata.equipment && <><dt>{t('器材')}</dt><dd>{metadata.equipment}</dd></>}
            <dt>{t('記錄方式')}</dt><dd>{displayValue(exercise.data.trackingMode)}</dd>
            {exerciseMetrics(exercise.data.trackingMode).includes('weight') && <><dt>{t('重量的意義')}</dt><dd>{displayValue(exercise.data.weightMode)}</dd></>}
            {!!aliases.length && <><dt>{t('別名')}</dt><dd>{aliases.join(' · ')}</dd></>}
        </dl>
        {exercise.data.note && <p className="preserve">{exercise.data.note}</p>}
        {!isCatalogExercise(exercise) && <Button kind="small" disabled={disabled} onClick={onEdit}>{t('編輯動作')}</Button>}
    </section>;
}

export function ExerciseName({ ctx, exercise, metadata, mediaId, expanded, onClick, autoPlay = false }: { ctx?: UIContext; exercise: RecordRow; metadata: { primaryMuscles: string[]; equipment: string }; mediaId?: string; expanded: boolean; onClick: (event: React.MouseEvent<HTMLButtonElement>) => void; autoPlay?: boolean }) {
    return <button type="button" className="exercise-name library-exercise-name" id={'exercise-name-' + exercise.id} aria-label={mediaId ? t`查看${exerciseName(exercise.data.name)}示範` : t`查看${exerciseName(exercise.data.name)}詳細資料`} aria-expanded={expanded} aria-controls={mediaId ? 'exercise-demo-' + exercise.id : undefined} onClick={onClick}>
        <ExerciseThumbnail ctx={ctx} exercise={exercise} mediaId={mediaId} playing={autoPlay}/>
        <span className="library-exercise-text"><strong>{exerciseName(exercise.data.name)}</strong><small>{[...metadata.primaryMuscles, metadata.equipment].filter(Boolean).join(' · ')}</small></span><Icon name="arrow" size={16}/></button>;
}

function useExerciseRecency(ctx: UIContext, throughDate?: string) {
    const owner = ctx.repo?.readScopedView ? ctx : undefined;
    const recentLimit = 40;
    const range = validDate(throughDate) ? { to: throughDate } : {};
    const workouts = useScopedRows(owner, ['active', 'completed'].map(status => ({ kinds: ['sessions'], status, limit: recentLimit, ...range })));
    const sessions = React.useMemo(() => workouts.rows ? trainingHistory(workouts.rows, ctx.user.id).sessions.slice(0, recentLimit) : [], [workouts.rows, ctx.user.id]);
    const blocks = useScopedRows(owner, sessions.length ? [{ kinds: ['blocks'], sessionIds: sessions.map(row => row.id) }] : undefined);
    const rows = React.useMemo(() => blocks.rows ? [...sessions, ...blocks.rows] : undefined, [sessions, blocks.rows]);
    return { rows, pending: !!owner && (!workouts.rows || !!sessions.length && !blocks.rows), failed: workouts.failed || blocks.failed, retry: workouts.failed ? workouts.retry : blocks.retry };
}

export function ExerciseLibrary({ ctx }: { ctx: UIContext }) {
    const [filter, setFilter] = React.useState({ ...emptyExerciseFilter });
    const [animatePreviews, setAnimatePreviews] = React.useState(() => typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const [visibleCount, setVisibleCount] = React.useState(40);
    const [preview, setPreview] = React.useState('');
    const trigger = React.useRef<HTMLButtonElement | null>(null), pageScroll = React.useRef(0);
    const recency = useExerciseRecency(ctx);
    const catalog = React.useMemo(() => exerciseCatalog(recency.rows ? mergeScopeRows(recency.rows, ctx.rows) : ctx.rows, ctx.user.id, undefined, true), [ctx.rows, ctx.user.id, recency.rows]);
    const favorites = useExerciseFavorites(ctx, undefined, (row, choiceId) => setPreview(value => value === choiceId ? row.id : value));
    const shown = filterExercises(catalog, filter), detail = catalog.byId.get(preview);
    const changeFilter = (value: ExerciseFilter) => { setFilter(value); setVisibleCount(40); setPreview(''); };
    const create = () => ctx.modal(t('新增自訂動作'), <ExerciseForm ctx={ctx} initialName={filter.query}/>);
    const openDetails = (exercise: RecordRow, event: React.MouseEvent<HTMLButtonElement>) => {
        trigger.current = event.currentTarget; pageScroll.current = window.scrollY; setPreview(exercise.id);
        if (window.matchMedia('(max-width: 760px)').matches) window.scrollTo({ top: 0, behavior: 'instant' });
    };
    const closeDetails = () => { setPreview(''); requestAnimationFrame(() => { window.scrollTo({ top: pageScroll.current, behavior: 'instant' }); const target = trigger.current?.isConnected ? trigger.current : document.getElementById('exercise-name-' + preview); target?.focus({ preventScroll: true }); }); };
    return <div className="exercise-library-browser" data-detail-open={!!detail}>
        <div className="library-catalog">
            <ExerciseFilters catalog={catalog} filter={filter} onChange={changeFilter} compact tools={<><Button onClick={create}><Icon name="plus"/>{t('自訂動作')}</Button><Button kind="text small picker-animation library-animation-toggle" aria-label={animatePreviews ? t('暫停動作動畫') : t('播放動作動畫')} aria-pressed={animatePreviews} onClick={() => setAnimatePreviews(value => !value)}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{animatePreviews ? <path d="M6 4h4v16H6zm8 0h4v16h-4z"/> : <path d="m7 4 14 8-14 8z"/>}</svg>GIF</Button></>}/>
            {favorites.error && <p className="error-box" role="alert">{favorites.error}</p>}
            <div className="exercise-list">{shown.slice(0, visibleCount).map(exercise => <div className={'exercise-item' + (preview === exercise.id ? ' is-previewed' : '')} key={exercise.id}>
                <ExerciseName ctx={ctx} exercise={exercise} metadata={catalog.metadata.get(exercise.id)!} mediaId={exerciseMediaId(catalog, exercise)} expanded={preview === exercise.id} autoPlay={animatePreviews} onClick={event => openDetails(exercise, event)}/>
                <FavoriteButton exercise={exercise} favorite={catalog.favorites.has(exercise.id)} disabled={favorites.busy} onChange={favorites.save}/>
            </div>)}</div>
            {shown.length > visibleCount && <Button kind="text small" onClick={() => setVisibleCount(value => value + 40)}>{t`顯示更多動作（還有 ${shown.length - visibleCount} 個）`}</Button>}
            {!shown.length && (filter.scope === 'recent' && recency.failed ? <p role="alert">{t('訓練紀錄暫時無法讀取')} <Button kind="text small" onClick={recency.retry}>{t('重試')}</Button></p> : filter.scope === 'recent' && recency.pending ? <p role="status">{t('載入中…')}</p> : <ExerciseFilterEmpty catalog={catalog} filter={filter} onChange={changeFilter} onCreate={create}/>)}</div>
        <aside className="exercise-library-preview">{detail && <ExerciseDetails ctx={ctx} exercise={detail} catalog={catalog} onBack={closeDetails} onEdit={() => ctx.modal(t('編輯動作'), <ExerciseForm ctx={ctx} row={detail}/>)} action={<FavoriteButton exercise={detail} favorite={catalog.favorites.has(detail.id)} disabled={favorites.busy} onChange={favorites.save}/>}/>}</aside>
    </div>;
}

export function ExercisePicker({ ctx, session, inline = false, initialMultiple = false, onStart, onAdded, onChoose }: { ctx: UIContext; session: RecordRow; inline?: boolean; initialMultiple?: boolean; onStart?: () => void; onAdded?: () => void; onChoose?: (exercise: RecordRow, current: () => boolean) => Promise<boolean | void> }) {
    const [rows, setRows] = React.useState(ctx.rows);
    const rowsRef = React.useRef(rows); rowsRef.current = rows;
    const pickerRef = React.useRef<HTMLDivElement>(null);
    React.useLayoutEffect(() => {
        if (inline || typeof window === 'undefined') return;
        const viewport = window.visualViewport, dialog = pickerRef.current?.closest('dialog');
        if (!viewport || !dialog) return;
        const updateViewport = () => {
            dialog.style.setProperty('--picker-viewport-height', viewport.height + 'px');
            dialog.style.setProperty('--picker-viewport-top', viewport.offsetTop + 'px');
        };
        updateViewport();
        viewport.addEventListener('resize', updateViewport);
        viewport.addEventListener('scroll', updateViewport);
        return () => {
            viewport.removeEventListener('resize', updateViewport);
            viewport.removeEventListener('scroll', updateViewport);
            dialog.style.removeProperty('--picker-viewport-height');
            dialog.style.removeProperty('--picker-viewport-top');
        };
    }, [inline]);
    const [animatePreviews, setAnimatePreviews] = React.useState(() => typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const [selected, setSelected] = React.useState<string[]>([]);
    const [multiple, setMultiple] = React.useState(onChoose ? false : initialMultiple);
    const [creating, setCreating] = React.useState(false), [editing, setEditing] = React.useState<RecordRow | null>(null);
    const [visibleCount, setVisibleCount] = React.useState(40), [preview, setPreview] = React.useState('');
    const [busy, setBusy] = React.useState(false), [error, setError] = React.useState('');
    const locked = React.useRef(false), mounted = React.useRef(true);
    const trigger = React.useRef<HTMLButtonElement | null>(null);
    const additions = React.useRef(new Map<string, { id: string; position: number }>());
    const adoptionIds = React.useRef(new Map<string, string>());
    const selectedChoices = React.useRef(new Map<string, RecordRow>());
    const latest = React.useRef(ctx); latest.current = ctx;
    const latestSessionRef = React.useRef(session); latestSessionRef.current = session;
    const scope = React.useRef({ repo: ctx.repo, userId: ctx.user.id, generation: ctx.privacyGeneration ?? 0, sessionId: session.id });
    const current = () => mounted.current && latest.current.repo === scope.current.repo && latest.current.user.id === scope.current.userId
        && (latest.current.privacyGeneration ?? 0) === scope.current.generation && latestSessionRef.current.id === scope.current.sessionId
        && (!latest.current.api?.accountId || latest.current.api.accountId === scope.current.userId);
    React.useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, [ctx.repo]);
    const recency = useExerciseRecency(ctx, session.data.date);
    const catalog = React.useMemo(() => exerciseCatalog(recency.rows ? mergeScopeRows(recency.rows, rows) : rows, ctx.user.id, session.data.date, true), [rows, ctx.user.id, session.data.date, recency.rows]);
    const [filter, setFilter] = React.useState<ExerciseFilter>(() => ({ ...emptyExerciseFilter }));
    const changeFilter = (next: ExerciseFilter) => { setFilter(next.query !== filter.query && next.query.trim() ? { ...next, scope: 'all' } : next); setVisibleCount(40); setPreview(''); };
    const mergeRow = (row: RecordRow) => { if (!current()) return; rowsRef.current = [...rowsRef.current.filter(item => item.kind !== row.kind || item.id !== row.id), row]; setRows(rowsRef.current); };
    const adoptFavorite = (row: RecordRow, choiceId: string) => {
        if (!current()) return;
        mergeRow(row); selectedChoices.current.delete(choiceId); selectedChoices.current.set(row.id, row);
        const addition = additions.current.get(choiceId);
        if (addition) { additions.current.delete(choiceId); additions.current.set(row.id, addition); }
        setSelected(value => [...new Set(value.map(item => item === choiceId ? row.id : item))]);
        setPreview(value => value === choiceId ? row.id : value);
    };
    const favorites = useExerciseFavorites(ctx, mergeRow, adoptFavorite, () => locked.current || !current());
    const included = new Set(rows.filter(row => row.userId === ctx.user.id && row.kind === 'blocks' && !row.deletedAt && row.data.sessionId === session.id).map(row => row.data.exerciseId));
    const shown = filterExercises(catalog, filter), detail = catalog.byId.get(preview);
    const toggle = (exerciseId: string) => {
        if (!current() || locked.current || favorites.pending()) return;
        const choice = catalog.byId.get(exerciseId);
        if (choice) selectedChoices.current.set(exerciseId, choice);
        setSelected(value => value.includes(exerciseId) ? value.filter(item => item !== exerciseId) : [...value, exerciseId]);
    };
    const choiceName = (exerciseId: string) => exerciseName((catalog.byId.get(exerciseId) || selectedChoices.current.get(exerciseId))?.data.name);
    const restoreFocus = (exerciseId?: string) => requestAnimationFrame(() => {
        const targets = [exerciseId ? document.getElementById('exercise-name-' + exerciseId) : trigger.current?.isConnected ? trigger.current : document.getElementById('exercise-name-' + preview), document.querySelector<HTMLElement>('.exercise-picker .picker-detail h3'), document.querySelector<HTMLElement>('.exercise-picker .picker-filter-disclosure > summary')];
        targets.find(target => target && target.getClientRects().length)?.focus({ preventScroll: true });
    });
    const back = () => { setPreview(''); restoreFocus(); };
    const create = () => { if (current() && !locked.current && !favorites.pending()) setCreating(true); };
    async function addChoices(choices: string[]) {
        if (!current() || locked.current || favorites.pending() || !choices.length) return;
        const owner = ctx, chosen = [...new Set(choices)], completed = new Set<string>();
        locked.current = true; setBusy(true); setError(''); onStart?.();
        setSelected(value => [...new Set([...value, ...chosen])]);
        try {
            const latestSession = await owner.repo.get('sessions', session.id);
            if (!current()) return;
            if (!latestSession || latestSession.kind !== 'sessions' || latestSession.userId !== owner.user.id || latestSession.deletedAt) throw Error(t('找不到這次訓練。'));
            let position = nextPosition(rowsRef.current.filter(block => block.kind === 'blocks' && block.userId === owner.user.id && !block.deletedAt && block.data.sessionId === session.id));
            for (const exerciseId of chosen) {
                if (exerciseId.startsWith('common:') && !adoptionIds.current.has(exerciseId)) adoptionIds.current.set(exerciseId, id());
                const exercise = await ensureCatalogExercise(owner, exerciseId, current, rowsRef.current, adoptionIds.current.get(exerciseId));
                if (!exercise || !current()) return;
                adoptFavorite(exercise, exerciseId);
                if (onChoose) {
                    const changed = await onChoose(exercise, current);
                    if (current()) { setSelected([]); if (changed !== false) owner.close(); }
                    return;
                }
                let addition = additions.current.get(exercise.id);
                if (!addition) { addition = { id: id(), position: position++ }; additions.current.set(exercise.id, addition); }
                position = Math.max(position, addition.position + 1);
                const data = { sessionId: session.id, exerciseId: exercise.id, nameSnapshot: exercise.data.name, position: addition.position };
                const saved = await owner.repo.get('blocks', addition.id);
                if (!current()) return;
                if (saved) {
                    if (saved.userId !== owner.user.id || saved.deletedAt || stableJson(blockInputData(saved.data, data)) !== stableJson(data)) throw Error(t('這個動作已修改，請重新開啟訓練。'));
                    mergeRow(saved);
                } else {
                    const saved = await owner.write('blocks', data, addition.id);
                    if (!current()) return;
                    mergeRow(saved);
                }
                completed.add(exerciseId); completed.add(exercise.id);
            }
            await nameWorkoutAfterFirstExercise(owner, session.id, current, rowsRef.current);
            if (!current()) return;
            setSelected(value => value.filter(item => !completed.has(item)));
            if (inline) onAdded?.(); else owner.close();
        } catch (error) { if (current()) setError(onChoose && error instanceof Error ? t(error.message) : t('動作尚未完整加入，請重試。')); }
        finally { locked.current = false; if (current()) setBusy(false); }
    }
    const choose = (exerciseId: string) => multiple ? toggle(exerciseId) : addChoices([exerciseId]);
    const submit = (event: React.FormEvent) => { event.preventDefault(); return addChoices(selected); };
    return <div ref={pickerRef} className={'exercise-picker' + (inline ? ' inline-exercise-picker' : '')} aria-busy={busy}>
        <form className="picker-workflow" onSubmit={submit} hidden={creating || !!editing}>
            <div className="picker-main" hidden={!!detail}>
                <ExerciseFilters catalog={catalog} filter={filter} onChange={changeFilter} disabled={busy} compact tools={<>{!onChoose && <Button kind="text small picker-multiple" disabled={busy || favorites.busy} aria-pressed={multiple} onClick={() => setMultiple(value => !value)}>{t('多選')}</Button>}<Button kind="text small picker-animation" aria-label={animatePreviews ? t('暫停動作動畫') : t('播放動作動畫')} aria-pressed={animatePreviews} onClick={() => setAnimatePreviews(value => !value)}><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{animatePreviews ? <path d="M6 4h4v16H6zm8 0h4v16h-4z"/> : <path d="m7 4 14 8-14 8z"/>}</svg>GIF</Button></>}/>
                {multiple && <details className="picker-selected-details"><summary><span role="status">{t`已選 ${selected.length} 個動作`}</span></summary>
                    {!!selected.length && <ol className="picker-selection" aria-label={t('加入順序')}>{selected.map((exerciseId, index) => <li key={exerciseId}><span>{index + 1}. {choiceName(exerciseId)}</span><button type="button" disabled={busy} aria-label={t`取消選取${choiceName(exerciseId)}`} onClick={() => toggle(exerciseId)}><Icon name="close" size={14}/></button></li>)}</ol>}
                </details>}
                <div className="picker-results">{shown.slice(0, visibleCount).map(exercise => {
                    const choiceId = 'exercise-choice-' + session.id + '-' + exercise.id, mediaId = exerciseMediaId(catalog, exercise);
                    return <div className={'picker-exercise ' + (selected.includes(exercise.id) ? 'is-selected' : '')} key={exercise.id}>
                        {multiple && <label className="picker-checkbox" htmlFor={choiceId}><input id={choiceId} type="checkbox" checked={selected.includes(exercise.id)} disabled={busy || favorites.busy} aria-label={exerciseName(exercise.data.name)} onChange={() => toggle(exercise.id)}/></label>}
                        <Button kind={'text small exercise-preview' + (mediaId ? ' has-media' : '')} disabled={busy || favorites.busy} aria-label={mediaId ? t`查看${exerciseName(exercise.data.name)}示範` : t`查看${exerciseName(exercise.data.name)}詳細資料`} aria-expanded={preview === exercise.id} onClick={(event: React.MouseEvent<HTMLButtonElement>) => { trigger.current = event.currentTarget; setPreview(exercise.id); }}><ExerciseThumbnail ctx={ctx} exercise={exercise} mediaId={mediaId} playing={animatePreviews}/></Button>
                        <div className="picker-exercise-text"><button type="button" className="exercise-name exercise-add-choice" id={'exercise-name-' + exercise.id} disabled={busy || favorites.busy} aria-label={multiple || onChoose ? t`選取${exerciseName(exercise.data.name)}` : t`新增${exerciseName(exercise.data.name)}`} aria-pressed={multiple ? selected.includes(exercise.id) : undefined} onClick={() => choose(exercise.id)}><span><strong>{exerciseName(exercise.data.name)}</strong><small>{[...catalog.metadata.get(exercise.id)!.primaryMuscles, catalog.metadata.get(exercise.id)!.equipment].filter(Boolean).join(' · ')}</small></span><Icon name={multiple && selected.includes(exercise.id) ? 'check' : onChoose ? 'sync' : 'plus'} size={16}/></button>{included.has(exercise.id) && <small>{t('本次已有')}</small>}</div>
                        <FavoriteButton exercise={exercise} favorite={catalog.favorites.has(exercise.id)} disabled={busy || favorites.busy} onChange={favorites.save}/>
                    </div>;
                })}{!shown.length && (filter.scope === 'recent' && recency.failed ? <p role="alert">{t('訓練紀錄暫時無法讀取')} <Button kind="text small" onClick={recency.retry}>{t('重試')}</Button></p> : filter.scope === 'recent' && recency.pending ? <p role="status">{t('載入中…')}</p> : <ExerciseFilterEmpty catalog={catalog} filter={filter} onChange={changeFilter} disabled={busy} onCreate={create}/>)}{shown.length > visibleCount && <Button kind="text small" disabled={busy} onClick={() => setVisibleCount(value => value + 40)}>{t`顯示更多動作（還有 ${shown.length - visibleCount} 個）`}</Button>}</div>
            </div>
            {detail && <div className="picker-detail"><ExerciseDetails ctx={ctx} exercise={detail} catalog={catalog} onBack={back} disabled={busy || favorites.busy} onEdit={() => { if (current() && !locked.current && !favorites.pending()) setEditing(detail); }} action={<>{multiple ? <label className="exercise-detail-select"><input type="checkbox" checked={selected.includes(detail.id)} disabled={busy || favorites.busy} onChange={() => toggle(detail.id)}/>{t('選取動作')}</label> : <Button kind="primary" disabled={busy || favorites.busy} onClick={() => addChoices([detail.id])}><Icon name={onChoose ? 'sync' : 'plus'} size={16}/>{t(onChoose ? '更換動作' : '新增動作')}</Button>}<FavoriteButton exercise={detail} favorite={catalog.favorites.has(detail.id)} disabled={busy || favorites.busy} onChange={favorites.save}/></>}/></div>}
            {(error || favorites.error) && <p role="alert" className="error-box picker-error">{error || favorites.error}</p>}
            <div className="picker-footer"><Button disabled={busy || favorites.busy} onClick={create}><Icon name="plus" size={16}/>{t('自訂動作')}</Button>{(multiple || selected.length > 0) && <Button type="submit" kind="primary" disabled={busy || favorites.busy || !selected.length}>{busy ? t(onChoose ? '更換中…' : '加入中…') : multiple ? t`加入 ${selected.length} 個動作` : t(onChoose ? '重試更換' : '重試加入')}</Button>}</div>
        </form>
        {(creating || editing) && <div className="picker-create"><Button kind="text small" onClick={() => { setCreating(false); setEditing(null); restoreFocus(); }}>{t('返回選擇動作')}</Button><h3>{editing ? t('編輯動作') : t('新增自訂動作')}</h3><ExerciseForm key={editing?.id || 'new'} ctx={ctx} row={editing} initialName={filter.query} onSaved={(row: RecordRow) => {
            if (!current()) return;
            selectedChoices.current.set(row.id, row); mergeRow(row);
            if (!editing) { setSelected(value => [...new Set([...value, row.id])]); setFilter({ ...emptyExerciseFilter }); setPreview(''); if (!multiple) void addChoices([row.id]); }
            setCreating(false); setEditing(null); restoreFocus(row.id);
        }}/></div>}
    </div>;
}

function SessionTitle({ title }: { title: string }) {
    const heading = React.useRef<HTMLHeadingElement>(null);
    const [expanded, setExpanded] = React.useState(false);
    const [overflows, setOverflows] = React.useState(false);
    const titleId = React.useId();
    React.useLayoutEffect(() => {
        const element = heading.current!;
        const measure = () => { const style = getComputedStyle(element); setOverflows(element.scrollHeight > Number(style.getPropertyValue('--session-title-lines') || 2) * parseFloat(style.lineHeight) + 1); };
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        measure();
        return () => observer.disconnect();
    }, [title]);
    return <div className="session-title" data-expanded={expanded}>
        <button type="button" className="session-title-toggle" hidden={!overflows} aria-controls={titleId} aria-expanded={expanded}
            aria-label={expanded ? c('收合訓練名稱', 'Collapse workout title', 'トレーニング名を折りたたむ') : c('展開完整訓練名稱', 'Show full workout title', 'トレーニング名をすべて表示')}
            onClick={() => setExpanded(value => !value)}><Icon name="arrow" size={18}/></button>
        <h1 ref={heading} id={titleId} title={title}>{title}</h1>
    </div>;
}

function TrainingCalendarDisclosure({ children, onExpanded }: { children: React.ReactNode; onExpanded?: (expanded: boolean) => void }) {
    const disclosure = React.useRef<HTMLDetailsElement>(null);
    React.useEffect(() => {
        const container = disclosure.current?.closest('.training-page');
        if (!container) return;
        let wide: boolean | undefined;
        const update = () => {
            const next = container.clientWidth >= 52 * parseFloat(getComputedStyle(document.documentElement).fontSize);
            if (next !== wide && disclosure.current) disclosure.current.open = next;
            wide = next;
        };
        const observer = new ResizeObserver(update);
        observer.observe(container);
        update();
        return () => observer.disconnect();
    }, []);
    return <details className="training-calendar-disclosure" ref={disclosure} onToggle={onExpanded && (event => onExpanded(event.currentTarget.open))}><summary>{c('篩選與顯示', 'Filters and view', '絞り込みと表示')}</summary>{children}</details>;
}

function WorkoutActions({ children, more, timerToggle, planReference, disabled, reusable = false, pending = false }: { children: React.ReactNode; more: React.ReactNode; timerToggle: React.ReactNode; planReference: React.ReactNode; disabled: boolean; reusable?: boolean; pending?: boolean }) {
    const [expanded, setExpanded] = React.useState(false), [opened, setOpened] = React.useState(false), panelId = React.useId();
    const moreButton = React.useRef<HTMLButtonElement>(null), panel = React.useRef<HTMLDivElement>(null);
    React.useLayoutEffect(() => {
        if (!expanded || !panel.current || !moreButton.current) return;
        const popup = panel.current, trigger = moreButton.current;
        const nav = document.querySelector<HTMLElement>('.mobile-nav');
        const place = () => {
            if (window.innerWidth > 760) {
                popup.style.removeProperty('inset-block-start');
                popup.style.removeProperty('max-block-size');
                popup.style.removeProperty('max-inline-size');
                popup.style.removeProperty('inset-inline-end');
                return;
            }
            const viewport = window.visualViewport;
            const top = (viewport?.offsetTop || 0) + 8;
            const bottom = Math.min((viewport?.offsetTop || 0) + (viewport?.height || window.innerHeight),
                nav?.getClientRects().length ? nav.getBoundingClientRect().top : window.innerHeight) - 8;
            const anchor = trigger.getBoundingClientRect();
            const below = bottom - anchor.bottom - 8, above = anchor.top - top - 8;
            const openAbove = below < Math.min(200, above);
            const room = Math.max(44, openAbove ? above : below);
            const height = Math.min(window.innerHeight * .5, room);
            popup.style.maxBlockSize = height + 'px';
            popup.style.maxInlineSize = Math.max(44, document.documentElement.clientWidth - 32) + 'px';
            // The page's animation and query container can establish a fixed containing block.
            // Place against its measured origin so the popup still clears the visible navigation.
            popup.style.insetBlockStart = '0px';
            popup.style.insetInlineEnd = '0px';
            const origin = popup.getBoundingClientRect();
            const targetTop = openAbove ? Math.max(top, anchor.top - height - 8) : Math.max(top, anchor.bottom + 8);
            popup.style.insetBlockStart = (targetTop - origin.top) + 'px';
            popup.style.insetInlineEnd = (origin.right - document.documentElement.clientWidth + 16) + 'px';
        };
        const resize = new ResizeObserver(place);
        resize.observe(trigger); if (nav) resize.observe(nav);
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, { passive: true });
        window.visualViewport?.addEventListener('resize', place);
        place();
        return () => {
            resize.disconnect();
            window.removeEventListener('resize', place);
            window.removeEventListener('scroll', place);
            window.visualViewport?.removeEventListener('resize', place);
        };
    }, [expanded]);
    React.useEffect(() => {
        if (!expanded) return;
        const first = [...(panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),summary') || [])].find(element => element.getClientRects().length > 0);
        first?.focus();
    }, [expanded]);
    const moreLabel = c('更多操作', 'More actions', 'その他の操作');
    return <div className="workout-tools" onKeyDown={event => {
        if (event.key === 'Escape' && expanded) { event.stopPropagation(); setExpanded(false); moreButton.current?.focus(); }
    }}><div className="workout-quick-actions" role="group" aria-label={t('訓練紀錄')}>
        <button type="button" ref={moreButton} className={'btn text small workout-icon-action workout-more-toggle' + (reusable ? ' workout-reuse-toggle' : '')} aria-label={moreLabel} title={moreLabel} aria-expanded={expanded} aria-controls={panelId} disabled={disabled || reusable && pending} onClick={() => { setOpened(true); setExpanded(value => !value); }}>{reusable ? <><span className="workout-more-label">{c('更多', 'More', 'その他')}</span><span className="workout-more-symbol"><Icon name="more" size={22}/></span></> : <Icon name="more" size={22}/>}</button>
        {planReference}
    </div><div ref={panel} className="workout-secondary-actions" id={panelId} hidden={!expanded} onClick={event => { if ((event.target as Element).closest('.session-activity-control button')) setExpanded(false); }}>{opened && <><div className="workout-narrow-action">{planReference}</div>{more}{timerToggle}{children}</>}</div></div>;
}

function historyBlockMetrics(summary?: TrainingHistoryBlockSummary) {
    if (!summary) return c('尚未記組', 'No sets', 'セット未記録');
    const range = (min: number, max: number) => number(min) + (max === min ? '' : '–' + number(max));
    const parts = [c(summary.recorded + ' 組', summary.recorded + ' sets', summary.recorded + ' セット')];
    if (summary.planned) parts.push(c(summary.planned + ' 組待記錄', summary.planned + ' planned', summary.planned + ' 未記録'));
    if (summary.minWeight != null && summary.maxWeight != null) {
        const lo = measurement(summary.minWeight, 'kg'), hi = measurement(summary.maxWeight, 'kg');
        const mode = summary.weightMode === 'per_hand' ? c('單手 ', 'per hand ', '片手 ') : summary.weightMode === 'per_side' ? c('單側 ', 'per side ', '片側 ') : summary.weightMode === 'assistance' ? c('輔助 ', 'assisted ', '補助 ') : '';
        parts.push(mode + range(lo.value, hi.value) + ' ' + lo.unit);
    }
    if (summary.minReps != null && summary.maxReps != null) parts.push(range(summary.minReps, summary.maxReps) + ' ' + t('次'));
    if (summary.volumeKg > 0) {
        const volume = measurement(summary.volumeKg, 'kg');
        parts.push(number(volume.value, 0) + ' ' + volume.unit + '·' + t('次'));
    }
    return parts.join(' · ');
}

type History = ReturnType<typeof trainingHistory>;
type HistoryRenderer = (items: RecordRow[], history: History, label: string, ref: React.RefObject<HTMLDivElement>) => React.ReactNode;
type HistoryPage = { rows: RecordRow[]; offset: number; count: number; hasMore: boolean; focusIndex?: number };

function ScopedTrainingHistory({ ctx, date, page, restorePage, previousPage, renderRows }: {
    ctx: UIContext; date: string; page: number; restorePage: boolean; previousPage: () => void; renderRows: HistoryRenderer;
}) {
    const list = React.useRef<HTMLDivElement>(null), moreButton = React.useRef<HTMLButtonElement>(null);
    const request = React.useRef<object | undefined>(), latest = React.useRef(ctx); latest.current = ctx;
    const [snapshot, setSnapshot] = React.useState<{ owner: UIContext; date: string; page: number; value: HistoryPage }>();
    const [pending, setPending] = React.useState(true), [failed, setFailed] = React.useState<'page' | 'more'>();
    const currentPage = snapshot?.date === date && snapshot.page === page && sameRecordScope(snapshot.owner, ctx) ? snapshot.value : undefined;
    const exercises = React.useMemo(() => ctx.rows.filter(row => row.kind === 'exercises'), [ctx.rows]);
    const history = React.useMemo(() => currentPage && trainingHistory(mergeScopeRows(exercises, currentPage.rows), ctx.user.id), [exercises, currentPage, ctx.user.id]);

    const load = async (more = false, focus = false) => {
        if (more && (!currentPage?.hasMore || request.current)) return;
        const token = {}; request.current = token;
        const current = () => request.current === token && sameRecordScope(ctx, latest.current) && ctx.recordVersion === latest.current.recordVersion;
        const pageSize = TRAINING_HISTORY_PAGE_SIZE;
        let offset = more ? currentPage!.offset + currentPage!.count : currentPage?.offset ?? Math.min(2_147_483_647, page * pageSize);
        const limit = more ? pageSize : Math.max(currentPage?.count ?? 0, pageSize);
        const fetchPage = (offset: number) => {
            const scopes = Array.from({ length: Math.ceil((limit + 1) / 1000) }, (_, index): RecordQuery => ({
                kinds: ['sessions'], ...(date ? { from: date, to: date } : {}), offset: offset + index * 1000, limit: Math.min(1000, limit + 1 - index * 1000), includeSessionChildren: true,
            }));
            return readScopedWorkouts(ctx, scopes);
        };
        setPending(true); setFailed(undefined);
        try {
            let rows = await fetchPage(offset);
            if (!current()) return;
            if (!more && offset && !rows.some(row => row.kind === 'sessions' && !row.deletedAt)) {
                offset = 0;
                rows = await fetchPage(offset);
                if (!current()) return;
            }
            const returned = rows.filter(row => row.kind === 'sessions' && !row.deletedAt).length;
            const count = Math.min(returned, limit), hasMore = returned > limit;
            const value = more ? {
                rows: mergeScopeRows(currentPage!.rows, rows), offset: currentPage!.offset, count: currentPage!.count + count, hasMore,
                ...(focus ? { focusIndex: count ? currentPage!.count : 0 } : {}),
            } : { rows, offset, count, hasMore };
            setSnapshot({ owner: ctx, date, page, value });
        } catch { if (current()) setFailed(more ? 'more' : 'page'); }
        finally { if (request.current === token) { request.current = undefined; if (sameRecordScope(ctx, latest.current)) setPending(false); } }
    };
    React.useEffect(() => {
        void load();
        return () => { request.current = undefined; };
    }, [ctx.repo, ctx.user.id, ctx.privacyGeneration, ctx.recordVersion, date, page]);
    React.useEffect(() => {
        if (!currentPage?.hasMore || pending || failed || !moreButton.current || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) void load(true); }, { rootMargin: '120px 0px' });
        observer.observe(moreButton.current);
        return () => observer.disconnect();
    }, [currentPage, pending, failed]);
    const restored = React.useRef(false);
    React.useLayoutEffect(() => {
        if (!list.current || !currentPage) return;
        if (currentPage.focusIndex != null) (list.current.children[currentPage.focusIndex] as HTMLElement | undefined)?.focus();
        else if (restorePage && !restored.current) { list.current.focus(); list.current.scrollIntoView({ block: 'start' }); }
        restored.current = true;
    }, [currentPage, restorePage]);

    return <>
        {currentPage && history && (currentPage.count ? renderRows(history.sessions.slice(0, currentPage.count), history, t('訓練紀錄'), list) : <Empty icon="train" title={date ? t('當天沒有訓練紀錄') : t('尚無訓練紀錄')}/>)}
        {failed ? <p className="error-box" role="alert">{t('訓練紀錄暫時無法讀取')} <Button kind="text small" onClick={() => void load(failed === 'more')}>{t('重試')}</Button></p>
            : !currentPage && <p role="status">{t('載入中…')}</p>}
        {currentPage && (currentPage.hasMore || currentPage.offset > 0) && <div className="button-row training-history-pagination">
            {currentPage.offset > 0 && <Button aria-controls="training-history-list" onClick={previousPage}>{c('上一頁', 'Previous page', '前のページ')}</Button>}
            {currentPage.hasMore && !failed && <button type="button" ref={moreButton} className="btn" aria-controls="training-history-list" aria-disabled={pending} onClick={event => void load(true, event.detail === 0)}>{t(pending ? '載入中…' : '載入更多訓練')}</button>}
        </div>}
    </>;
}

interface ScopedWorkoutRows { owner: UIContext; key: string; rows: RecordRow[]; }
interface TrainingState {
    recoverySaving: boolean;
    finishingSessionId?: string;
    sessionId: string;
    tab: string;
    saving: boolean;
    navigating: boolean;
    saveError: string;
    inlinePicker: boolean;
    supersetSaving: boolean;
    selectedDate: string;
    deletingBlockId: string;
    deletingSessionId: string;
    changingBlockId: string;
    historyPage: number;
    historyDetails: boolean;
    reordering: boolean;
    orderAnnouncement: string;
    restoringSession: boolean;
    calendarOpen: boolean;
    copyingLast: boolean;
    previousWorkouts?: ScopedWorkoutRows;
    workoutMedia?: ScopedWorkoutRows;
    workoutReviews?: ScopedWorkoutRows;
    previousError?: boolean;
}

export class Training extends React.Component<{ ctx: UIContext; route?: string; initialTab?: 'sessions' | 'exercises' }, TrainingState> {
    static contextType = ActivityContext;
    declare context: React.ContextType<typeof ActivityContext>;
    mounted = false;
    consumedRoute?: string;
    saving = false;
    deleting = false;
    failedRemoval?: { session: RecordRow; block: RecordRow };
    supersetRequest?: object;
    changeRequest?: object;
    navigationRequest?: object;
    reorderRequest?: object;
    failedChange?: { session: RecordRow; block: RecordRow; exerciseId: string };
    entries = new Map<string, SetEntryHandle>();
    entryCounts = new Map<string, number>();
    entryPending = new Map<string, boolean>();
    entryReady = new Map<string, boolean>();
    historyCache?: { rows: readonly RecordRow[]; owner: string; value: ReturnType<typeof trainingHistory> };
    historyList = React.createRef<HTMLDivElement>();
    savedState = React.createRef<HTMLSpanElement>();
    private addedBlockId = '';
    revealAddedBlock = (blockId:string) => {
        this.addedBlockId=blockId;
        this.revealBlockNode(document.querySelector<HTMLElement>('[data-training-block-id="'+blockId+'"]'),blockId);
    };
    revealBlockNode = (node:HTMLElement|null,blockId:string) => {
        if(!node||this.addedBlockId!==blockId)return;
        const blocks=records(this.props.ctx,'blocks').filter(row=>row.data.sessionId===this.state.sessionId);
        if(!blocks.length||blocks.some(block=>!this.entries.get(block.id)?.ready?.()))return;
        this.addedBlockId='';
        requestAnimationFrame(()=>{
            if(!this.mounted||!node.isConnected)return;
            const next=node.querySelector<HTMLElement>('tbody[data-next-set=true] .training-pending-row');
            const bottom=document.querySelector('.mobile-nav')?.getBoundingClientRect().top||window.innerHeight;
            const top=document.querySelector('.topbar')?.getBoundingClientRect().bottom||0;
            const header=node.closest('.workout-editor')?.querySelector('.workout-session-header');
            if(header&&next&&header.getBoundingClientRect().top>=top&&next.getBoundingClientRect().bottom<=bottom)return;
            node.scrollIntoView({block:'start',behavior:'instant'});
            if(next&&next.getBoundingClientRect().bottom>bottom)next.scrollIntoView({block:'center',behavior:'instant'});
        });
    };
    revealedSavedSession = false;
    revealSavedSession = (node: HTMLButtonElement | null, sessionId: string) => {
        const saved = new URLSearchParams((this.props.route || "").split("?")[1] || "").get("saved");
        if (!node || this.revealedSavedSession || saved !== sessionId) return;
        this.revealedSavedSession = true;
        requestAnimationFrame(() => {
            if (!this.mounted || !node.isConnected) return;
            node.focus({ preventScroll: true });
            node.scrollIntoView({ block: "start", behavior: "instant" });
        });
    };
    private renderCatalog?: { rows: RecordRow[]; userId: string; catalog: ReturnType<typeof exerciseCatalog>; definitions: ReturnType<typeof readableExerciseDefinitions> };
    private catalogFor = (ctx: UIContext) => {
        const prior = this.renderCatalog;
        if (prior?.rows === ctx.rows && prior.userId === ctx.user.id) return prior;
        return this.renderCatalog = { rows: ctx.rows, userId: ctx.user.id,
            catalog: exerciseCatalog(ctx.rows, ctx.user.id, undefined, true),
            definitions: readableExerciseDefinitions(ctx.rows, ctx.user.id) };
    };
    previousRequest?: { owner: UIContext; key: string };
    referenceRowsCache?: { base: RecordRow[]; prior?: RecordRow[]; media?: RecordRow[]; rows: RecordRow[] };
    techniqueRowsCache?: { base: RecordRow[]; reviews: RecordRow[]; rows: RecordRow[] };
    history = () => {
        const { user } = this.props.ctx;
        const rows = recordRowsForKinds(this.props.ctx.rows, ['sessions', 'blocks', 'sets', 'exercises']);
        if (!this.historyCache || this.historyCache.rows !== rows || this.historyCache.owner !== user.id) this.historyCache = { rows, owner: user.id, value: trainingHistory(rows, user.id) };
        return this.historyCache.value;
    };
    changeHistoryPage = (historyPage: number) => this.navigate({ view: 'history', session: '', page: String(historyPage + 1) });
    registerEntry = (blockId: string, entry: SetEntryHandle | null) => {
        const previousCount = this.entryCounts.get(blockId) || 0, count = entry?.count() || 0;
        const previousPending = this.entryPending.get(blockId) || false, pending = entry?.hasPending?.({ preservePlanned: true }) || false;
        const previousReady = this.entryReady.get(blockId) || false, ready = entry?.ready?.() || false;
        if (entry) { this.entries.set(blockId, entry); this.entryCounts.set(blockId, count); this.entryPending.set(blockId, pending); this.entryReady.set(blockId, ready); }
        else { this.entries.delete(blockId); this.entryCounts.delete(blockId); this.entryPending.delete(blockId); this.entryReady.delete(blockId); }
        if (this.mounted && (count !== previousCount || pending !== previousPending || ready !== previousReady)) this.setState({});
        this.publishCoach();
    };
    publishCoach = () => {
        const { ctx } = this.props;
        if (!this.mounted || !ctx.publishPageCoach) return;
        const session = records(ctx, 'sessions').find(row => row.id === this.state.sessionId);
        if (!session || this.state.tab !== 'sessions') { ctx.publishPageCoach(null); return; }
        const blocks = records(ctx, 'blocks').filter(row => row.data.sessionId === session.id);
        const sets = records(ctx, 'sets').filter(row => row.data.sessionId === session.id);
        const ready = blocks.length > 0 && blocks.every(block => this.entries.get(block.id)?.ready?.());
        const dirty = blocks.some(block => this.entries.get(block.id)?.hasPending?.());
        ctx.publishPageCoach({ key: 'session:' + session.id, title: sessionDisplayName(session.data) || t('訓練紀錄'), page: { kind: 'session', id: session.id }, from: session.data.date, to: session.data.date, hint: { sessionId: session.id }, autoAnalyze: session.data.status === 'completed' && ready && !dirty && !this.state.saving && !this.state.supersetSaving && !this.state.reordering && sets.some(row => row.data.status !== 'planned'), inputRevision: pageCoachInputToken(ctx.rows, ctx.user.id) });
    };
    constructor(props: Training['props']) {
        super(props);
        const params = new URLSearchParams((props.route || '').split('?')[1] || '');
        const page = Number(params.get('page') || 1);
        this.addedBlockId = params.get('block') || '';
        this.state = {
            sessionId: params.get('session') || '', tab: params.get('tab') === 'exercises' ? 'exercises' : props.initialTab || 'sessions',
            recoverySaving: false, saving: false, navigating: false, saveError: '', inlinePicker: false, supersetSaving: false,
            selectedDate: validDate(params.get('date')) ? params.get('date')! : '', deletingBlockId: '', deletingSessionId: '', changingBlockId: '',
            historyPage: Number.isSafeInteger(page) && page > 0 ? page - 1 : 0, historyDetails: params.get('details') === '1',
            reordering: false, orderAnnouncement: '', restoringSession: !!props.ctx.repo?.readScopedView && !params.size && props.initialTab !== 'exercises',
            calendarOpen: false, copyingLast: false,
        };
    }
    navigate = (changes: Record<string, string>) => {
        const params = new URLSearchParams((this.consumedRoute || this.props.route || '').split('?')[1] || '');
        params.delete('new');
        params.delete('saved');
        params.delete('block');
        for (const [key, value] of Object.entries(changes)) { if (value) params.set(key, value); else params.delete(key); }
        // Keep Back pointed at the list rather than the newly remembered session.
        if (!this.consumedRoute && this.props.route === '/train' && typeof window !== 'undefined') window.history?.replaceState(null, '', '#/train?view=history');
        this.props.ctx.goto('/train' + (params.size ? '?' + params.toString() : ''));
    };
    componentDidMount() {
        this.mounted = true;
        this.publishCoach();
        void this.loadPreviousWorkouts();
        const route = this.props.route || '', params = new URLSearchParams(route.split('?')[1] || '');
        if (params.has('scroll') && !params.has('saved')) restoreStrengthScroll();
        if (params.get('new') === '1') {
            params.delete('new');
            params.delete('session');
            params.delete('tab');
            params.set('view', 'history');
            this.consumedRoute = '/train?' + params.toString();
            window.history?.replaceState(null, '', '#' + this.consumedRoute);
            this.setState({ sessionId: '', tab: 'sessions' });
            this.start();
            return;
        }
        if (!this.props.ctx.repo.readScopedView && params.has('page') && !params.has('scroll') && !params.has('saved')) requestAnimationFrame(() => { if (this.mounted) { this.historyList.current?.focus(); this.historyList.current?.scrollIntoView({ block: 'start' }); } });
        if (params.size || this.props.initialTab === 'exercises') return;
        const owner = this.props.ctx;
        pendingTrainingWrite(owner.repo, 'training-session').catch(() => {}).then(() => owner.repo.meta<string>('training-session')).then(sessionId => {
            if (!this.mounted || !sameRecordScope(owner, this.props.ctx)) return;
            const session = records(this.props.ctx, 'sessions').find(row => row.userId === owner.user.id && row.id === sessionId && row.data.status === 'active');
            if (session || this.state.restoringSession) this.setState({ sessionId: session?.id || '', restoringSession: false });
        }).catch(() => { if (this.mounted && sameRecordScope(owner, this.props.ctx)) this.setState({ restoringSession: false, saveError: t('訓練紀錄暫時無法讀取，請重新開啟訓練頁。') }); });
    }
    componentWillUnmount() { this.mounted = false; this.props.ctx.publishPageCoach?.(null); }
    componentDidUpdate(previous: Readonly<Training['props']>) {
        if (previous.ctx.repo !== this.props.ctx.repo || previous.ctx.user.id !== this.props.ctx.user.id || previous.ctx.privacyGeneration !== this.props.ctx.privacyGeneration) {
            this.supersetRequest = undefined; this.failedRemoval = undefined; this.changeRequest = undefined; this.failedChange = undefined; this.navigationRequest = undefined; this.reorderRequest = undefined; this.setState({ finishingSessionId: '', supersetSaving: false, navigating: false, deletingBlockId: '', deletingSessionId: '', changingBlockId: '', historyPage: 0, reordering: false, orderAnnouncement: '', restoringSession: false, calendarOpen: false, copyingLast: false });
        }
        const pendingCompletion = this.context?.pending;
        if (!this.state.finishingSessionId && pendingCompletion?.action === 'finish' && pendingCompletion.sessionId === this.state.sessionId) {
            this.setState({ finishingSessionId: this.state.sessionId });
        }
        const finishing = this.state.finishingSessionId;
        if (finishing && !this.saving && this.context?.pending?.sessionId !== finishing && this.context?.activity?.sessionId !== finishing && this.context?.active?.data.sessionId !== finishing
            && records(this.props.ctx, 'sessions').some(row => row.id === finishing && row.data.status === 'completed')) {
            this.setState({ finishingSessionId: '' });
            this.keepCompletedSession(this.props.ctx);
        }
        this.publishCoach();
        void this.loadPreviousWorkouts();
    }
    previousWorkoutScope = () => {
        const { ctx } = this.props, sessionId = this.state.sessionId;
        if (!ctx.repo.readScopedView || !sessionId || this.state.tab !== 'sessions') return;
        const exerciseIds = [...new Set(records(ctx, 'blocks').filter(row => row.userId === ctx.user.id && row.data.sessionId === sessionId).map(row => String(row.data.exerciseId)))].sort();
        if (!exerciseIds.length) return;
        return { key: JSON.stringify([sessionId, exerciseIds]), exerciseIds, scopes: exerciseIds.map((exerciseId): RecordQuery => ({ kinds: ['sessions'], exerciseIds: [exerciseId], previousForSessionId: sessionId, limit: 1, includeSessionChildren: true })) };
    };
    loadPreviousWorkouts = async (retry = false) => {
        const owner = this.props.ctx, scope = this.previousWorkoutScope();
        if (!scope) { this.previousRequest = undefined; return; }
        if (!retry && this.previousRequest?.key === scope.key && sameRecordScope(owner, this.previousRequest.owner) && (owner.recordSnapshotVersion ?? owner.recordVersion) === (this.previousRequest.owner.recordSnapshotVersion ?? this.previousRequest.owner.recordVersion)) return;
        const request = { owner, key: scope.key }; this.previousRequest = request;
        const current = () => this.mounted && this.previousRequest === request && sameRecordScope(owner, this.props.ctx) && (owner.recordSnapshotVersion ?? owner.recordVersion) === (this.props.ctx.recordSnapshotVersion ?? this.props.ctx.recordVersion);
        try {
            const rows = await readScopedRows(owner, scope.scopes);
            if (current()) this.setState({ previousWorkouts: { owner, key: scope.key, rows }, previousError: false });
        } catch { if (current()) this.setState({ previousError: true }); }
        if (current() && !retry) void this.readWorkoutExtras(owner, scope.key, scope.exerciseIds, current);
    };
    readWorkoutExtras = async (owner: UIContext, key: string, exerciseIds: string[], current: () => boolean) => {
        void readScopedExerciseMedia(owner, exerciseIds).then(rows => { if (current()) this.setState({ workoutMedia: { owner, key, rows } }); }, () => {});
        try {
            const reviews = (await readScopedRows(owner, [{ kinds: ['technique_reviews'], exerciseIds }])).filter(row => !row.deletedAt && ['open', 'practicing'].includes(row.data.status));
            if (!current()) return;
            const sessions = [...new Set<string>(reviews.map(row => row.data.sessionId))];
            const references = new Map<Kind, Set<string>>();
            for (const review of reviews) for (const ref of Array.isArray(review.data.sourceRefs) ? review.data.sourceRefs : []) {
                if (ref.kind === 'sessions' || ref.kind === 'technique_reviews' || typeof ref.id !== 'string') continue;
                if (!references.has(ref.kind)) references.set(ref.kind, new Set());
                references.get(ref.kind)!.add(ref.id);
            }
            const scopes: RecordQuery[] = [...references].map(([kind, ids]) => ({ kinds: [kind], ids: [...ids] }));
            if (sessions.length) scopes.push({ kinds: ['sessions'], ids: sessions, includeSessionChildren: true });
            const rows = scopes.length ? reviews.concat(await readScopedRows(owner, scopes)) : [];
            if (current()) this.setState({ workoutReviews: { owner, key, rows } });
        } catch { /* The editor and its previous sets remain available. */ }
    };
    loggerContext = () => {
        const { ctx } = this.props, key = this.previousWorkoutScope()?.key;
        const scoped = (result?: ScopedWorkoutRows) => result && sameRecordScope(ctx, result.owner) && result.key === key ? result.rows : undefined;
        const prior = scoped(this.state.previousWorkouts), media = scoped(this.state.workoutMedia);
        if (!prior?.length && !media?.length) return ctx;
        if (this.referenceRowsCache?.base !== ctx.rows || this.referenceRowsCache.prior !== prior || this.referenceRowsCache.media !== media) this.referenceRowsCache = { base: ctx.rows, prior, media, rows: mergeScopeRows([...(prior || []), ...(media || [])], ctx.rows) };
        return { ...ctx, rows: this.referenceRowsCache.rows };
    };
    techniqueContext = () => {
        const { ctx } = this.props, reviews = this.state.workoutReviews;
        if (!reviews?.rows.length || !sameRecordScope(ctx, reviews.owner) || reviews.key !== this.previousWorkoutScope()?.key) return ctx;
        if (this.techniqueRowsCache?.base !== ctx.rows || this.techniqueRowsCache.reviews !== reviews.rows) this.techniqueRowsCache = { base: ctx.rows, reviews: reviews.rows, rows: mergeScopeRows(reviews.rows, ctx.rows) };
        return { ...ctx, rows: this.techniqueRowsCache.rows };
    };
    saveMeta = (key: string, value: unknown) => persistTrainingValue(this.props.ctx.repo, key, value).catch(() => {
        if (this.mounted) this.setState({ saveError: t('這次選取尚未保留，請重新選取後重試。') });
    });
    returnPath = () => safeAnalysisReturn(new URLSearchParams((this.props.route || '').split('?')[1] || '').get('returnTo'));
    leaveSession = () => { const back = this.returnPath(); if (back) this.props.ctx.goto(back); else this.selectSession(''); };
    preserveAndNavigate = async (navigate: () => void) => {
        if (this.navigationRequest || this.saving || this.deleting || this.supersetRequest || this.changeRequest || this.reorderRequest || this.state.changingBlockId || this.state.deletingBlockId) return;
        const owner = this.props.ctx, sessionId = this.state.sessionId, token = {};
        const owned = () => this.mounted && this.props.ctx.repo === owner.repo && this.props.ctx.user.id === owner.user.id && this.props.ctx.privacyGeneration === owner.privacyGeneration && (!owner.api?.accountId || owner.api.accountId === owner.user.id);
        const current = () => owned() && this.navigationRequest === token && this.state.sessionId === sessionId;
        this.navigationRequest = token; this.setState({ navigating: true, saveError: '' });
        try {
            const entries = [...this.entries.values()];
            if (entries.some(entry => entry.ready?.() === false)) throw Error(strengthCopy('組數讀取中，請稍後再試。', 'Sets are loading. Try again shortly.'));
            for (const entry of entries) { if (!current()) return; await entry.preserve?.(); }
            if (current()) navigate();
        } catch (error: any) { if (current()) this.setState({ saveError: error.message || strengthCopy('輸入尚未保留，請重試。', 'Your input could not be retained. Retry.') }); }
        finally { if (this.navigationRequest === token) { this.navigationRequest = undefined; if (owned()) this.setState({ navigating: false }); } }
    };
    backToJournal = () => this.preserveAndNavigate(this.leaveSession);
    openExerciseAnalysis = (exerciseId: string) => {
        const target = exerciseAnalysisUrl(exerciseId, undefined, currentAnalysisReturn());
        return this.preserveAndNavigate(() => this.props.ctx.goto(target));
    };
    selectSession = (sessionId: string) => { this.props.ctx.toast(''); this.entries.clear(); this.entryCounts.clear(); this.entryPending.clear(); this.entryReady.clear(); this.setState({ sessionId, tab: 'sessions', saveError: '', inlinePicker: false, orderAnnouncement: '' }); this.saveMeta('training-session', sessionId); this.navigate({ session: sessionId, view: sessionId ? '' : 'history' }); };
    start = () => { const { ctx } = this.props; ctx.modal(t('新增訓練紀錄'), <SessionForm ctx={ctx} initialDate={this.state.selectedDate || today()} onCreated={(session: RecordRow) => this.selectSession(session.id)}/>); };
    readEditorSets = (blockId: string) => this.entries.get(blockId)?.readTemplateSets?.();
    changeCalendarExpansion = (calendarOpen: boolean) => this.setState({ calendarOpen });
    changeHistoryDetails = (historyDetails: boolean) => {
        if (!this.props.ctx.repo.readScopedView) { this.navigate({ details: historyDetails ? '1' : '', view: 'history' }); return; }
        const params = new URLSearchParams((this.consumedRoute || this.props.route || '').split('?')[1] || '');
        params.set('view', 'history');
        if (historyDetails) params.set('details', '1'); else params.delete('details');
        this.consumedRoute = '/train?' + params;
        window.history.replaceState(window.history.state, '', '#' + this.consumedRoute);
        this.setState({ historyDetails });
    };
    copyLast = async (source?: RecordRow) => {
        const { ctx } = this.props, title = c('複製上次訓練', 'Copy last workout', '前回のトレーニングをコピー');
        if (!ctx.repo.readScopedView) {
            if (source) ctx.modal(title, <WorkoutCopyForm ctx={ctx} source={source} initialDate={this.state.selectedDate} onCreated={this.selectSession}/>);
            return;
        }
        if (this.state.copyingLast) return;
        const current = () => this.mounted && sameRecordScope(ctx, this.props.ctx);
        this.setState({ copyingLast: true, saveError: '' });
        try {
            let rows = await readScopedRows(ctx, [{ kinds: ['sessions'], status: 'completed', limit: 1, includeSessionChildren: true }]);
            if (!current()) return;
            if (!rows.some(row => row.kind === 'sessions' && !row.deletedAt)) rows = await readScopedRows(ctx, [{ kinds: ['sessions'], limit: 1, includeSessionChildren: true }]);
            if (!current()) return;
            const saved = rows.find(row => row.kind === 'sessions' && !row.deletedAt);
            if (!saved) { this.setState({ saveError: t('尚無訓練紀錄') }); return; }
            ctx.modal(title, <WorkoutCopyForm ctx={{ ...this.props.ctx, rows: mergeScopeRows(this.props.ctx.rows, rows) }} source={saved} initialDate={this.state.selectedDate} onCreated={this.selectSession}/>);
        } catch { if (current()) this.setState({ saveError: t('訓練紀錄暫時無法讀取') }); }
        finally { if (current()) this.setState({ copyingLast: false }); }
    };
    addBlock = (session: RecordRow) => this.props.ctx.modal(t('新增動作'), <ExercisePicker ctx={this.props.ctx} session={session}/>);
    chooseReplacement = (session: RecordRow, block: RecordRow) => this.props.ctx.modal(t('更換動作'), <ExercisePicker ctx={this.props.ctx} session={session} onChoose={(exercise, current) => this.changeExercise(session, block, exercise.id, current)}/>);
    changeExercise = async (session: RecordRow, block: RecordRow, exerciseId: string, pickerCurrent = () => true) => {
        if (!pickerCurrent() || this.changeRequest || this.saving || this.supersetRequest || this.deleting || this.navigationRequest || this.reorderRequest) return false;
        const owner = this.props.ctx, token = {};
        const current = () => this.mounted && this.state.sessionId === session.id && this.props.ctx.repo === owner.repo && this.props.ctx.user.id === owner.user.id && this.props.ctx.privacyGeneration === owner.privacyGeneration && (!owner.api?.accountId || owner.api.accountId === owner.user.id);
        const wasPending = this.failedChange?.block.id === block.id;
        this.changeRequest = token; let pending = false, rechecked = false;
        try {
            const entry = this.entries.get(block.id);
            if (!this.state.changingBlockId && (!entry || entry.ready?.() === false)) throw Error(t('請等記組資料讀取完成後再更換動作。'));
            await entry?.preserve?.();
            if (!current()) return false;
            await new Promise<void>(done => this.setState({ changingBlockId: block.id, saveError: '' }, done));
            if (!current()) return false;
            const changed = await changeWorkoutExercise({ ...owner, sync: async options => { const synced = await owner.sync(options); if (synced === true) rechecked = true; return synced; } }, block, exerciseId, (previous, next) => confirm([
                t('記錄方式或重量意義不同：'),
                t('原動作') + '：' + exerciseName(previous.data.name) + ' · ' + displayValue(previous.data.trackingMode || 'weight_reps') + ' · ' + displayValue(previous.data.weightMode || 'total'),
                t('新動作') + '：' + exerciseName(next.data.name) + ' · ' + displayValue(next.data.trackingMode || 'weight_reps') + ' · ' + displayValue(next.data.weightMode || 'total'),
                t('現有數值與筆記會保留，請更換後核對。'),
            ].join('\n')), current);
            if (current()) this.failedChange = undefined;
            return changed;
        } catch (error: any) {
            if (current()) {
                pending = !!error.pendingExerciseChange || wasPending && !rechecked;
                this.failedChange = pending ? { session, block, exerciseId } : undefined;
                this.setState({ saveError: t(error.message || '更換動作失敗，請重試。') });
            }
            throw error;
        } finally {
            if (this.changeRequest === token) { this.changeRequest = undefined; if (current() && !pending) this.setState({ changingBlockId: '' }); }
        }
    };
    saveSuperset = async (session: RecordRow, blockIds: readonly [string, string] | null, groupId: string, formCurrent = () => true) => {
        if (this.supersetRequest || this.saving || this.deleting || this.changeRequest || this.navigationRequest || this.reorderRequest || this.state.changingBlockId) return;
        const owner = this.props.ctx, token = {};
        const current = () => formCurrent() && this.mounted && this.props.ctx.repo === owner.repo && this.props.ctx.user.id === owner.user.id && this.props.ctx.privacyGeneration === owner.privacyGeneration;
        this.supersetRequest = token; this.setState({ supersetSaving: true, saveError: '' });
        try { return await saveSessionSuperset(owner, session.id, blockIds, groupId, current); }
        finally { if (this.supersetRequest === token) { this.supersetRequest = undefined; if (this.mounted) this.setState({ supersetSaving: false }); } }
    };
    unlinkSuperset = async (session: RecordRow, groupId: string) => {
        const owner = this.props.ctx;
        try { await this.saveSuperset(session, null, groupId); }
        catch { if (this.mounted && this.props.ctx.repo === owner.repo && this.props.ctx.user.id === owner.user.id && this.props.ctx.privacyGeneration === owner.privacyGeneration) this.setState({ saveError: t('Superset 尚未解除，請重試。') }); }
    };
    reorderBlocks = async (session: RecordRow, order: RecordRow[], announcement: string) => {
        const owner = this.props.ctx;
        if (!owner.writeBatch || this.reorderRequest || this.saving || this.deleting || this.supersetRequest || this.changeRequest || this.navigationRequest || this.state.changingBlockId) return false;
        const token = {};
        const current = () => this.mounted && this.state.sessionId === session.id && this.props.ctx.repo === owner.repo && this.props.ctx.user.id === owner.user.id && this.props.ctx.privacyGeneration === owner.privacyGeneration;
        this.reorderRequest = token;
        this.setState({ reordering: true, saveError: '' });
        try {
            const writes = order.flatMap((row, position) => position === row.data.position ? [] : [{ kind: 'blocks' as const, data: { ...row.data, position }, entityId: row.id, expectedRevision: row.revision }]);
            if (writes.length) await owner.writeBatch(writes);
            if (!current()) return false;
            this.setState({ orderAnnouncement: announcement });
            return true;
        } catch {
            if (current()) this.setState({ saveError: c('動作順序尚未儲存，請重試。', 'Exercise order could not be saved. Try again.', '種目の順序を保存できません。再試行してください。') });
            return false;
        } finally {
            if (this.reorderRequest === token) {
                this.reorderRequest = undefined;
                if (this.mounted) this.setState({ reordering: false });
            }
        }
    };
    prepareRecoveryInputs = async () => {
        const entries = [...this.entries.values()];
        for (const entry of entries) if (entry.preserve) await entry.preserve();
        return new Set(entries.flatMap(entry => entry.pendingSetIds?.() || []));
    };
    keepCompletedSession = (owner: UIContext) => {
        if (this.returnPath() === '/overview' && records(owner, 'sessions').some(row => row.id === this.state.sessionId && row.data.date === today())) {
            sessionStorage.setItem('atlas:home-log:' + owner.user.id, 'today');
        }
        owner.toast(c('訓練已完成', 'Workout completed', 'トレーニングを完了しました'));
        this.saveMeta('training-session', this.state.sessionId);
        requestAnimationFrame(() => { if (this.mounted) this.savedState.current?.focus({ preventScroll: true }); });
    };
    leaveAfterSave = (owner: UIContext, message: string) => {
        owner.toast(message, { dismissOnNavigate: true });
        const back = this.returnPath();
        if (back) owner.goto(back);
        else {
            this.saveMeta('training-session', '');
            this.navigate({ session: '', view: 'history', saved: this.state.sessionId, scroll: '' });
        }
    };
    saveSession = async (session: RecordRow, action: 'save' | 'progress' | 'complete' | 'finish' = 'save') => {
        if (this.state.recoverySaving || this.saving || this.supersetRequest || this.deleting || this.changeRequest || this.navigationRequest || this.reorderRequest || this.state.changingBlockId) return;
        const owner = this.props.ctx;
        const current = () => this.mounted && this.props.ctx.repo === owner.repo && this.props.ctx.user.id === owner.user.id && this.props.ctx.privacyGeneration === owner.privacyGeneration;
        const entries = [...this.entries.values()];
        if (!entries.length || !entries.some(entry => entry.count() > 0)) { this.setState({ saveError: t('請先加入動作並填寫組數。') }); return; }
        const saveOptions = { preservePlanned: true };
        const sessionSets = records(this.loggerContext(), 'sets').filter(row => row.data.sessionId === session.id);
        const plannedCount = entries.every(entry => entry.plannedCount)
            ? entries.reduce((count, entry) => count + entry.plannedCount!(saveOptions), 0)
            : sessionSets.filter(row => row.data.status === 'planned').length
                + [...this.entries].reduce((count, [blockId, entry]) => count + Math.max(0, entry.count() - sessionSets.filter(row => row.data.blockId === blockId).length), 0);
        const hasPlanned = plannedCount > 0;
        const closeSession = action === 'finish';
        for (const entry of entries) if (!entry.validate(saveOptions)) return;
        this.saving = true; this.setState({ saving: true, saveError: '' });
        try {
            if (owner.writeBatch && entries.every(entry => entry.prepare)) {
                const commits = [];
                for (const entry of entries) { if (!current()) return; commits.push(await entry.prepare!(saveOptions)); }
                if (!current()) return;
                const latest = await owner.repo.get('sessions', session.id);
                if (!current()) return;
                if (!latest || latest.deletedAt) throw Error(t('找不到這次訓練紀錄。'));
                const writes: BatchWrite[] = commits.flatMap(commit => commit.writes);
                if (closeSession && latest.data.status !== 'completed') writes.push({ kind: 'sessions', data: { ...latest.data, status: 'completed', recordedAt: new Date().toISOString() }, entityId: session.id, expectedRevision: latest.revision });
                if (writes.length) await owner.writeBatch(writes);
                for (const commit of commits) { if (!current()) return; await commit.acknowledge(); }
            } else {
                for (const entry of entries) { if (!current()) return; await entry.save(saveOptions); }
                if (!current()) return;
                const latest = await owner.repo.get('sessions', session.id);
                if (!current()) return;
                if (!latest || latest.deletedAt) throw Error(t('找不到這次訓練紀錄。'));
                if (closeSession && latest.data.status !== 'completed') await owner.write('sessions', { ...latest.data, status: 'completed', recordedAt: new Date().toISOString() }, session.id, false, latest.revision);
            }
            if (!current()) return;
            if (action === 'progress' || action === 'save' && !this.returnPath()) {
                owner.toast(hasPlanned ? c('已儲存，' + plannedCount + ' 組待記錄', 'Saved, ' + plannedCount + ' sets remaining', '保存済み・残り ' + plannedCount + ' セット') : t('整次訓練已儲存'), { dismissOnNavigate: true });
                requestAnimationFrame(() => {
                    if (current()) this.savedState.current?.focus({ preventScroll:true });
                });
                return;
            }
            if (action === 'complete') {
                this.setState({ finishingSessionId: session.id });
                const result = await this.context?.command('finish', undefined, session.id);
                if (!current()) return;
                if (!result || result.status === 'failed') throw Error(result?.error || c('活動計時尚未就緒，請重試。', 'Activity timer is not ready. Try again.', '活動の計測を準備中です。再試行してください。'));
                if (result.status === 'pending') return;
                this.setState({ finishingSessionId: '' });
            }
            if (action === 'complete' || action === 'finish') { this.keepCompletedSession(owner); return; }
            this.leaveAfterSave(owner, plannedCount ? c('已儲存，'+plannedCount+' 組待記錄', 'Saved, '+plannedCount+' sets remaining', '保存済み・残り '+plannedCount+' セット') : t('整次訓練已儲存'));
        } catch (e: any) { if (current()) this.setState({ saveError: e.message || t('部分組數尚未儲存，請重試。') }); }
        finally { this.saving = false; if (current()) this.setState({ saving: false }); }
    };
    deletionCount = (session: RecordRow, block?: RecordRow) => {
        const sets = records(this.props.ctx, 'sets').filter(row => row.data.sessionId === session.id && (!block || row.data.blockId === block.id));
        if (this.state.sessionId !== session.id) return sets.length;
        if (block) return Math.max(sets.length, this.entries.get(block.id)?.count() || 0);
        let count = sets.length;
        for (const [blockId, entry] of this.entries) count += Math.max(0, entry.count() - sets.filter(row => row.data.blockId === blockId).length);
        return count;
    };
    removeSession = async (session: RecordRow, confirmed = false): Promise<boolean> => {
        if (this.deleting || this.saving || this.supersetRequest || this.changeRequest || this.navigationRequest || this.reorderRequest || this.state.changingBlockId) return false;
        const owner = this.props.ctx;
        if (!confirmed) {
            owner.modal(t('刪除訓練'), <TrainingDeleteConfirm ctx={owner} date={session.data.date} name={sessionDisplayName(session.data) || t('訓練紀錄')} count={this.deletionCount(session)} onDelete={() => this.removeSession(session, true)} errorMessage={() => this.state.saveError}/>);
            return false;
        }
        const current = () => this.mounted && this.props.ctx.repo === owner.repo && this.props.ctx.user.id === owner.user.id && this.props.ctx.privacyGeneration === owner.privacyGeneration;
        this.deleting = true;
        await new Promise<void>(resolve => this.setState({ deletingSessionId: session.id, saveError: '' }, resolve));
        try {
            await deleteWorkoutSession(owner, session.id, current);
            if (!current()) return false;
            owner.toast(t('訓練已刪除'));
            if (this.state.sessionId === session.id) this.leaveSession();
            return true;
        } catch (error: any) { if (current()) this.setState({ saveError: error.message || t('訓練尚未刪除，請重試。') }); return false; }
        finally { this.deleting = false; if (current()) this.setState({ deletingSessionId: '' }); }
    };
    removeBlock = async (session: RecordRow, block: RecordRow, retry = false): Promise<boolean> => {
        if (this.deleting || this.saving || this.supersetRequest || this.changeRequest || this.navigationRequest || this.reorderRequest || this.state.changingBlockId) return false;
        const owner = this.props.ctx;
        if (!retry) {
            owner.modal(t('刪除動作'), <TrainingDeleteConfirm ctx={owner} date={session.data.date} name={exerciseName(block.data.nameSnapshot)} count={this.deletionCount(session, block)} onDelete={() => this.removeBlock(session, block, true)} errorMessage={() => this.state.saveError}/>);
            return false;
        }
        const current = () => this.mounted && this.props.ctx.repo === owner.repo && this.props.ctx.user.id === owner.user.id && this.props.ctx.privacyGeneration === owner.privacyGeneration;
        this.deleting = true;
        // 先卸載輸入元件，讓草稿佇列結束後再清除該動作。
        await new Promise<void>(resolve => this.setState({ deletingBlockId: block.id, saveError: '' }, resolve));
        try {
            if (!current()) return false;
            await deleteWorkoutExercise(owner, session.id, block.id, current);
            if (current()) await nameWorkoutAfterFirstExercise(owner, session.id, current);
            if (current()) this.failedRemoval = undefined;
            return current();
        } catch { if (current()) { this.failedRemoval = { session, block }; this.setState({ saveError: t('動作尚未刪除完成，請重試。') }); } return false; }
        finally { this.deleting = false; if (current()) this.setState({ deletingBlockId: '' }); }
    };
    renderHistoryRows = (shownSessions: RecordRow[], { summaries, blocksBySession, blockSummaries }: History, pageLabel: string, list: React.RefObject<HTMLDivElement>, showDetails: boolean, disabled: boolean) => <div className="session-list" id="training-history-list" ref={list} tabIndex={-1} aria-label={pageLabel}>{shownSessions.map(item => {
        const summary = summaries.get(item.id), recorded = summary?.recorded || 0, planned = summary?.planned || 0;
        const name = sessionDisplayName(item.data), description = Array.from(summary?.names || []).map(name => exerciseName(name)).join(' · ');
        return <button className="session-item" key={item.id} ref={node => this.revealSavedSession(node, item.id)} disabled={disabled} data-ux-action="open_workout" onClick={() => this.selectSession(item.id)}><div className="date-stamp"><strong>{item.data.date.slice(8)}</strong><small>{item.data.date.slice(0, 7)}</small></div><div className="grow"><h3>{name || description || t('空白訓練')}</h3>{name && !showDetails && <p>{description || t('尚未加入動作')}</p>}{showDetails && <span className="session-exercise-summaries">{[...(blocksBySession.get(item.id) || [])].sort(sortByPosition).map(block => <span className="session-exercise-summary" key={block.id}><strong>{exerciseName(block.data.nameSnapshot)}</strong><span>{historyBlockMetrics(blockSummaries.get(block.id))}</span></span>)}</span>}</div><span className="small session-set-count">{t`${recorded} 組已記錄`}{planned ? t` · ${planned} 組待記錄` : ''}</span>{item.data.status === 'active' && <span className="pill accent">{t('草稿')}</span>}<Icon name="arrow" size={18}/></button>;
    })}</div>;
    render() {
        const { ctx } = this.props;
        const history = this.history(), { sessions, exercises, blocksBySession } = history;
        const params = new URLSearchParams((this.props.route || '').split('?')[1] || '');
        const scoped = !!ctx.repo.readScopedView;
        const showDetails = scoped ? this.state.historyDetails : params.get('details') === '1';
        const session = sessions.find(item => item.id === this.state.sessionId);
        const activityControl = this.context;
        const linkedActivity = !!session && (activityControl?.activity?.sessionId === session.id || activityControl?.active?.data.sessionId === session.id
            || activityControl?.pending?.action === 'finish' && activityControl.pending.sessionId === session.id || this.state.finishingSessionId === session.id);
        const activityBusy = !!activityControl?.busy || !!activityControl?.pending;
        const sessionBlocks = session ? [...(blocksBySession.get(session.id) || [])].sort(sortByPosition) : [];
        const loggerContext = session ? this.loggerContext() : ctx;
        const techniqueContext = session ? this.techniqueContext() : ctx;
        const catalogView = this.catalogFor(ctx);
        const historicalExercises = scoped && session ? catalogView.definitions : undefined;
        const catalog = session ? catalogView.catalog : undefined;
        const supersets = session ? sessionSupersets(records(ctx, 'blocks'), session) : [];
        const groups = new Map(supersets.flatMap((group, index) => group.blockIds.map((blockId, member) => [blockId, { group, index, member }] as const)));
        const orderedBlocks: RecordRow[] = [];
        for (const block of sessionBlocks) {
            if (orderedBlocks.some(item => item.id === block.id)) continue;
            const pair = groups.get(block.id);
            if (pair) orderedBlocks.push(...pair.group.blockIds.map(blockId => sessionBlocks.find(item => item.id === blockId)!));
            else orderedBlocks.push(block);
        }
        const reorderId = (block: RecordRow) => groups.get(block.id)?.group.blockIds[0] || block.id;
        const reorderIds = [...new Set(orderedBlocks.map(reorderId))];
        const workingSets=session?records(loggerContext,'sets').filter(row=>row.data.sessionId===session.id):[];
        const recordedSets=workingSets.filter(row=>row.data.status!=='planned').length;
        const editorSetCount = workingSets.length + sessionBlocks.reduce((count, block) => {
            const savedCount = workingSets.filter(row => row.data.blockId === block.id).length;
            return count + Math.max(0, (this.entries.get(block.id)?.count() || 0) - savedCount);
        }, 0);
        const hasPending = sessionBlocks.some(block => this.entries.get(block.id)?.hasPending?.({ preservePlanned: true }));
        const entriesReady = sessionBlocks.length > 0 && sessionBlocks.every(block => this.entries.get(block.id)?.ready?.());
        const readyToFinish = entriesReady && session?.data.status === 'active' && recordedSets > 0 && !hasPending;
        const disabled = this.state.recoverySaving || this.state.saving || this.state.navigating || this.state.supersetSaving || this.state.reordering || !!this.state.deletingSessionId || !!this.state.deletingBlockId || !!this.state.changingBlockId;
        const visibleSessions = this.state.selectedDate ? sessions.filter(item => item.data.date === this.state.selectedDate) : sessions;
        const pageCount = Math.ceil(visibleSessions.length / TRAINING_HISTORY_PAGE_SIZE), page = Math.min(this.state.historyPage, Math.max(0, pageCount - 1));
        const shownSessions = visibleSessions.slice(page * TRAINING_HISTORY_PAGE_SIZE, (page + 1) * TRAINING_HISTORY_PAGE_SIZE);
        const pageLabel = c(`第 ${page + 1}／${pageCount} 頁，共 ${visibleSessions.length} 場訓練`, `Page ${page + 1} of ${pageCount}, ${visibleSessions.length} workouts`, `${page + 1}／${pageCount} ページ、全 ${visibleSessions.length} 件`);
        return <div id="atlas463-training" className="training-page">{!(session && this.state.tab === 'sessions') && <><Heading title={t("訓練紀錄")} action={this.state.tab === 'sessions' && <div className="training-heading-actions">{(scoped || sessions.length > 0) && <Button kind="text small training-copy-last" aria-label={c('複製上次訓練', 'Copy last workout', '前回のトレーニングをコピー')} title={c('複製上次訓練', 'Copy last workout', '前回のトレーニングをコピー')} disabled={this.state.copyingLast} onClick={() => void this.copyLast(sessions.find(item => item.data.status === 'completed') || sessions[0])}><Icon name="copy"/></Button>}<Button kind="primary" data-ux-action="start_workout" aria-label={t("新增訓練紀錄")} onClick={this.start}><Icon name="plus"/>{c("新增訓練", "Add workout", "記録を追加")}</Button></div>}/>
            <div className="tabs"><button className={this.state.tab === 'sessions' ? 'selected' : ''} aria-pressed={this.state.tab === 'sessions'} onClick={() => this.navigate({ tab: '', view: 'history', session: '' })}>{t("訓練")}</button><button className={this.state.tab === 'exercises' ? 'selected' : ''} aria-pressed={this.state.tab === 'exercises'} onClick={() => this.navigate({ tab: 'exercises', session: '' })}>{t("動作庫")}<span>{catalogView.catalog.exercises.length}</span></button></div></>}
            {this.state.tab === 'exercises' ? <ExerciseLibrary ctx={ctx}/> : session ? <div className="workout-editor atlas-ledger">
                <header className="workout-session-header"><div className="session-top compact-session-top"><Button kind="text small session-back" aria-label={this.returnPath()?.startsWith('/insights') ? strengthCopy('返回分析', 'Back to analysis') : this.returnPath()?.startsWith('/journal') ? t('返回日誌') : this.returnPath()?.startsWith('/overview') ? c('返回今日', 'Back to Today', '今日に戻る') : this.returnPath() ? strengthCopy('返回', 'Back') : t('返回列表')} disabled={disabled} onClick={this.backToJournal}><span className="flipped"><Icon name="arrow" size={18}/></span></Button><div className="grow"><SessionTitle key={session.id} title={sessionDisplayName(session.data) || t('訓練紀錄')}/></div></div>

                </header><div className="workout-command-bar"><div className="session-date-summary"><TrainingDate date={session.data.date}/>{session.data.status==='active'&&editorSetCount>0&&<span className="session-set-progress" aria-label={c(recordedSets+'／'+editorSetCount+' 組已記錄',recordedSets+' of '+editorSetCount+' sets recorded',editorSetCount+' セット中 '+recordedSets+' セット記録済み')}>{c(recordedSets+'／'+editorSetCount+' 組已記錄',recordedSets+'/'+editorSetCount+' recorded',recordedSets+'/'+editorSetCount+' セット記録済み')}</span>}</div>
                <p className="session-context"><span className="session-date-status"><span className="session-status-label">{session.data.status === 'active' ? t('進行中') : session.data.status === 'skipped' ? t('未進行') : t('已記錄')}</span></span>{entriesReady && <span ref={this.savedState} className="session-save-state" data-session-complete={session.data.status === 'completed' || undefined} role="status" tabIndex={-1} title={!hasPending ? c('組數已存本機', 'Set values saved locally', 'セットを端末に保存済み') : undefined}>{hasPending ? <Button className="session-save-inline" kind="primary small" disabled={disabled || activityBusy} aria-label={c('儲存修改', 'Save changes', '変更を保存')} data-ux-action="save_workout" onClick={()=>this.saveSession(session)}>{this.state.saving?t('儲存中'):c('儲存修改', 'Save changes', '変更を保存')}</Button> : <span className="session-local-confirmation"><Icon name="check" size={16}/><span>{session.data.status === 'completed' ? c('訓練已完成', 'Workout completed', 'トレーニングを完了しました') : c('組數已儲存', 'Sets saved', 'セット保存済み')}</span></span>}</span>}{(linkedActivity || readyToFinish) ? <Button kind="primary small session-finish" disabled={disabled || activityBusy} aria-label={c('結束訓練', 'Finish workout', 'トレーニングを終了')} data-ux-action="complete_workout" onClick={() => this.saveSession(session, linkedActivity ? 'complete' : 'finish')}>{c('結束訓練', 'Finish workout', 'トレーニング終了')}</Button> : null}</p>
                <Button kind="text small workout-settings-action" disabled={disabled} aria-label={c('當日筆記', 'Workout notes', '当日のメモ')} title={c('當日筆記', 'Workout notes', '当日のメモ')} onClick={() => ctx.modal(c('當日筆記', 'Workout notes', '当日のメモ'), <SessionForm ctx={ctx} row={session} focusNote/>)}><Icon name="edit" size={18}/><span>{c('筆記', 'Notes', 'メモ')}</span></Button>

                <TrainingMediaButton ctx={ctx} target={session} disabled={disabled} compact/>
                <RestTimer key={ctx.user.id + ':' + (ctx.privacyGeneration || 0) + ':' + session.id} ctx={ctx} session={session} blocks={sessionBlocks} renderToggle={timerToggle => <WorkoutActions disabled={disabled} reusable={session.data.status === 'completed' && !!sessionBlocks.length} pending={hasPending} timerToggle={timerToggle}
                    planReference={<WorkoutPlanReference ctx={ctx} date={session.data.date} session={session} disabled={disabled} onAdded={this.revealAddedBlock}/>}
                    more={<><Button kind="text small" disabled={disabled || !sessionBlocks.length} onClick={() => { try { const planId = id(), virtual = { ...session, kind: 'plans' as const, id: planId, revision: 0, data: { name: sessionDisplayName(session.data) || c('訓練模板', 'Workout template', 'トレーニングテンプレート'), sourceRefs: [{ kind: 'sessions', id: session.id, revision: session.revision }], restSeconds: session.data.restSeconds, note: session.data.note || '' } }; ctx.modal(c('保存常用模板', 'Save workout template', 'テンプレートを保存'), <PlanForm ctx={ctx} row={virtual} version={{ ...session, kind: 'plan_versions', id: id(), revision: 0, data: { planId, version: 0, targets: sessionTemplateTargets(ctx.rows, session, this.readEditorSets), restSeconds: session.data.restSeconds } }}/>); } catch (error: any) { ctx.toast(error.message); } }}>{c('保存為模板', 'Save as template', 'テンプレートとして保存')}</Button><Button kind="text small" disabled={disabled} onClick={() => ctx.modal(c('複製訓練', 'Copy workout', 'トレーニングをコピー'), <WorkoutCopyForm ctx={ctx} source={session} onCreated={this.selectSession} readBlockSets={this.readEditorSets}/>)}>{c('複製這次訓練', 'Copy this workout', 'このトレーニングをコピー')}</Button><WorkoutRecovery compact key={ctx.user.id+':'+session.id+':'+ctx.privacyGeneration} ctx={ctx} session={session} disabled={disabled} onBusy={recoverySaving=>this.setState({recoverySaving})} prepareInputs={this.prepareRecoveryInputs}/>{session.data.status === 'completed' && recordedSets > 0 && <Button kind="text small workout-summary-toggle" disabled={disabled} onClick={() => ctx.modal(c('訓練摘要', 'Workout summary', 'トレーニング概要'), <WorkoutProgress ctx={ctx} session={session} compact/>)}>{c('訓練摘要', 'Summary', '概要')}</Button>}<SessionActivityButton key={ctx.user.id+':'+session.id+':'+ctx.privacyGeneration} ctx={ctx} session={session}/>{session.data.status === "active" && !linkedActivity && <Button kind="text small" disabled={disabled} onClick={() => this.saveSession(session, "finish")}>{c("結束訓練", "Finish workout", "トレーニングを終了")}</Button>}<nav className="session-health-links" aria-label={c('當日紀錄','Records for this day','当日の記録')}><a href={'#/body/recovery?date='+session.data.date}>{t('恢復')}</a><a href={'#/body/activity?date='+session.data.date}>{t('活動與心率')}</a><a href={'#/nutrition?date='+session.data.date}>{t('飲食')}</a></nav><ShareTrainingButton ctx={ctx} sessionIds={[session.id]}/><TrainingMediaButton ctx={ctx} target={session} disabled={disabled}/>{(session.data.intent === 'competition' || session.data.competition) && <Button kind="text small" disabled={disabled} onClick={() => ctx.modal(c('比賽三把與成績', 'Meet attempts and results', '大会の試技・成績'), <CompetitionForm ctx={ctx} session={session}/>)}>{c('比賽三把／GL', 'Meet attempts / GL', '大会試技／GL')}</Button>}</>}>
                    <Button kind="danger small" disabled={disabled} aria-label={t('刪除訓練')} title={t('刪除訓練')} onClick={() => this.removeSession(session)}><Icon name="trash" size={18}/>{t('刪除訓練')}</Button>

                </WorkoutActions>}/></div>
                {this.state.saveError && <div className="error-box" role="alert">{t(this.state.saveError)}{this.failedChange?.session.id === session.id && <Button kind="text small" disabled={!!this.changeRequest} onClick={() => { const failed = this.failedChange; if (failed) void this.changeExercise(failed.session, failed.block, failed.exerciseId).catch(() => {}); }}>{t('重試')}</Button>}{this.failedRemoval?.session.id === session.id && <Button kind="text small" disabled={disabled} onClick={() => { const failed = this.failedRemoval; if (failed) void this.removeBlock(failed.session, failed.block, true); }}>{t('重試')}</Button>}</div>}
                {this.state.finishingSessionId === session.id && activityControl?.pending?.sessionId === session.id && <p role="status">{c('各組已儲存，等待活動結束確認…', 'Sets saved. Waiting for the activity to finish…', 'セットを保存しました。活動の終了を確認中…')}</p>}
                {this.state.previousError && <p className="error-box" role="alert">{c('無法讀取前次組數', 'Previous sets could not be loaded', '前回のセットを読み込めません')} <Button kind="text small" onClick={() => void this.loadPreviousWorkouts(true)}>{t('重試')}</Button></p>}

                <CompetitionComparison rows={ctx.rows} session={session} scope={scoped ? ctx : undefined}/>
                <span className="sr-only" role="status">{this.state.orderAnnouncement}</span>
                <div className="workout-exercises" data-reorder-list>{this.state.deletingSessionId === session.id ? <p role="status">{t('刪除中…')}</p> : orderedBlocks.map(block => {
                    const exercise = historicalExercises?.get(block.data.exerciseId) || exercises.find(exercise => exercise.id === block.data.exerciseId);
                    const media = catalog ? blockExerciseMedia(catalog, exercise, block) : { mediaId: undefined, equipment: '' };
                    const pair = groups.get(block.id), label = pair ? String.fromCharCode(65 + pair.index) : '';
                    const canPair = !pair && sessionBlocks.some(other => other.id !== block.id && other.data.exerciseId !== block.data.exerciseId && !groups.has(other.id));
                    const sourceId = reorderId(block), index = reorderIds.indexOf(sourceId);
                    const movable = !!ctx.writeBatch && reorderIds.length > 1 && sourceId === block.id;
                    const name = pair ? 'Superset ' + label : exerciseName(block.data.nameSnapshot);
                    const move = async (target: string) => {
                        const next = moveTrainingItem(reorderIds, sourceId, target);
                        if (!next) return false;
                        const order = new Map(next.map((id, position) => [id, position]));
                        const position = order.get(sourceId)! + 1;
                        return this.reorderBlocks(session, orderedBlocks.slice().sort((a, b) => order.get(reorderId(a))! - order.get(reorderId(b))!), c(`${name} 移到第 ${position} 個`, `${name} moved to position ${position}`, `${name} を ${position} 番目に移動`));
                    };
                    const headerAction = <>
                        {movable && <TrainingReorderHandle label={c(`調整 ${name} 順序`, `Reorder ${name}`, `${name} の順序を変更`)} disabled={disabled} onMove={move} onClick={event => {
                            const details = event.currentTarget.nextElementSibling as HTMLDetailsElement;
                            details.open = !details.open;
                            if (details.open && event.detail === 0) details.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
                        }}/>}
                        <ActionMenu className="workout-exercise-actions" label={c('動作 ' + exerciseName(block.data.nameSnapshot) + ' 更多操作', 'More actions for ' + exerciseName(block.data.nameSnapshot), exerciseName(block.data.nameSnapshot) + 'の操作')}>
                            <div className="workout-exercise-menu" onClick={event => {
                                const button = (event.target as HTMLElement).closest('button');
                                if (button && !button.disabled) event.currentTarget.closest('details')!.open = false;
                            }}>
                                {movable && <TrainingMoveButtons before={reorderIds[index - 1]} after={reorderIds[index + 1]} disabled={disabled} onMove={move}/>}
                                <TrainingMediaButton ctx={ctx} target={block} disabled={disabled} accessibleLabel={c(`動作 ${exerciseName(block.data.nameSnapshot)} 的圖片與影片`, `Images and videos for ${exerciseName(block.data.nameSnapshot)}`, `${exerciseName(block.data.nameSnapshot)}の写真・動画`)}/>
                                {records(ctx, 'preferences').some(row => row.data.key === 'training_logging' && row.data.timerEnabled === true) && <Button kind="text small" disabled={disabled} onClick={() => requestRestTimer(session.id, block.id)}>{c('休息倒數', 'Rest countdown', '休憩カウントダウン')}</Button>}
                                <Button kind="text small" disabled={disabled} onClick={() => this.chooseReplacement(session, block)}>{t('更換動作')}</Button>
                                {pair ? <span className="pill accent">{label}{pair.member + 1}</span> : canPair ? <Button kind="text small" disabled={disabled} aria-label={t`將 ${exerciseName(block.data.nameSnapshot)} 加入 Superset`} onClick={() => ctx.modal(t('新增 Superset'), <SupersetForm ctx={ctx} session={session} block={block} onSave={(blockIds, groupId, current) => this.saveSuperset(session, blockIds, groupId, current)}/>)}>{t('建立 Superset')}</Button> : null}
                                <Button kind="text small workout-exercise-delete" disabled={disabled} aria-label={t`刪除動作${exerciseName(block.data.nameSnapshot)}`} onClick={() => this.removeBlock(session, block)}><Icon name="trash" size={18}/>{t('刪除動作')}</Button>
                            </div>
                        </ActionMenu>
                    </>;
                    return <div key={block.id} className={pair ? 'superset-member ' + (pair.member === 0 ? 'superset-first' : 'superset-last') : 'training-exercise-block'} data-superset-id={pair?.group.id} data-reorder-id={sourceId} data-training-block-id={block.id} ref={node=>this.revealBlockNode(node,block.id)}>
                        {pair?.member === 0 && <div className="superset-heading"><strong>Superset {label}</strong><Button kind="text small" disabled={disabled} onClick={() => this.unlinkSuperset(session, pair.group.id)} aria-label={t`解除 Superset ${label}`}>{t('解除')}</Button></div>}
                        <TechniqueFollowUps ctx={techniqueContext} exerciseId={block.data.exerciseId} sessionId={session.id}/>
                        {this.state.changingBlockId === block.id ? <p role="status">{t(this.changeRequest ? '更換中…' : '更換動作需要連線，請重新連線後重試。')}</p> : this.state.deletingBlockId === block.id ? <p role="status">{t('刪除中…')}</p> : <SetLogger ctx={loggerContext} session={session} block={block} exercise={exercise} mediaId={media.mediaId} equipment={t(media.equipment)} register={this.registerEntry} disabled={disabled} onAnalysis={() => { void this.openExerciseAnalysis(block.data.exerciseId); }} headerAction={headerAction} onEdit={row => ctx.modal(t('編輯這一組'), <SetForm ctx={ctx} block={block} row={row}/>)}/>}
                    </div>;
                })}</div>
                <div className="workout-add-exercise"><Button disabled={disabled} data-ux-action="add_exercise" onClick={() => this.addBlock(session)}><Icon name="plus" size={20}/>{t("新增動作")}</Button></div>
            </div> : scoped && this.state.sessionId ? params.get('session') === this.state.sessionId
                ? <Empty icon="train" title={c('找不到這次訓練', 'Workout not found', 'トレーニングが見つかりません')} action={<Button onClick={this.leaveSession}>{t('返回列表')}</Button>}/>
                : <p role="status">{t('載入中…')}</p>
            : scoped && this.state.restoringSession ? <p role="status">{t('載入中…')}</p>
            : <div className="training-history-layout"><aside className="training-calendar-panel">
                <TrainingCalendarDisclosure key={ctx.user.id + ':' + (ctx.privacyGeneration || 0)} onExpanded={scoped ? this.changeCalendarExpansion : undefined}><div className="training-history-options"><label><input type="checkbox" checked={showDetails} onChange={event => this.changeHistoryDetails(event.target.checked)}/>{c('顯示重量與訓練量', 'Show weights and volume', '重量・ボリュームを表示')}</label></div><WorkoutPlanReference ctx={ctx} date={this.state.selectedDate || today()}/><WorkoutCalendar sessions={sessions} userId={ctx.user.id} value={this.state.selectedDate || undefined} scope={scoped ? ctx : undefined} expanded={this.state.calendarOpen} onChange={selectedDate => this.navigate({ date: selectedDate, page: '', view: 'history', session: '' })}/><Button kind="text small training-all-records" aria-pressed={!this.state.selectedDate} onClick={() => this.navigate({ date: '', page: '', view: 'history' })}>{t('全部紀錄')}</Button></TrainingCalendarDisclosure></aside>
                <section className="training-history-records" aria-label={t('訓練紀錄')}>
                    {this.state.saveError && <p className="error-box" role="alert">{t(this.state.saveError)}</p>}{this.state.selectedDate && <div className="training-date-filter"><strong>{this.state.selectedDate}</strong></div>}
                    {scoped ? <ScopedTrainingHistory ctx={ctx} date={this.state.selectedDate} page={this.state.historyPage} restorePage={params.has('page') && !params.has('scroll') && !params.has('saved')} previousPage={() => this.changeHistoryPage(this.state.historyPage - 1)} renderRows={(items, history, label, list) => this.renderHistoryRows(items, history, label, list, showDetails, disabled)}/>
                        : visibleSessions.length ? <>{this.renderHistoryRows(shownSessions, history, pageLabel, this.historyList, showDetails, disabled)}{pageCount > 1 && <nav className="button-row training-history-pagination" aria-label={c('訓練紀錄分頁', 'Workout history pages', 'トレーニング記録のページ')}><Button disabled={page === 0} aria-controls="training-history-list" onClick={() => this.changeHistoryPage(page - 1)}>{c('上一頁', 'Previous page', '前のページ')}</Button><span role="status" aria-live="polite">{pageLabel}</span><Button disabled={page + 1 >= pageCount} aria-controls="training-history-list" onClick={() => this.changeHistoryPage(page + 1)}>{c('下一頁', 'Next page', '次のページ')}</Button></nav>}</>
                        : <Empty icon="train" title={this.state.selectedDate ? t('當天沒有訓練紀錄') : t('尚無訓練紀錄')}/>}
                </section>
            </div>}
        </div>;
    }
}
