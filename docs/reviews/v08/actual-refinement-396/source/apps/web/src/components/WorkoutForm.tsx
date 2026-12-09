import * as React from 'react';
import { DomainError, id } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { validDate, validateData } from '../../../../packages/domain/validate.ts';
import { localInZone, localTimeCandidates, parseLocalTime, validTimezone } from '../../../../packages/domain/preferences.ts';
import type { UIContext } from '../lib/context.ts';
import { getPreferences, today, number } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import { sessionDisplayName, displayValue } from '../lib/presentation.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { applyPlan, planApplicationKey, PlanApplicationChanged } from '../lib/plan-application.ts';
import { pendingTrainingWrite, persistTrainingValue, readTrainingIntent, retainTrainingIntent, clearTrainingIntent } from '../lib/training.ts';
import { nameWorkoutAfterFirstExercise } from '../lib/workout-actions.ts';
import { Button, Field, Icon, useModalTitle } from './ui.tsx';
import { WorkoutCalendar } from './WorkoutCalendar.tsx';
import './WorkoutForm.css';

interface SessionFormProps { ctx: UIContext; row?: RecordRow; initialDate?: string; onCreated?: (session: RecordRow) => void; focusNote?: boolean; }
const sessionTimeFields = ['date', 'timezone', 'startAt', 'endAt'] as const;
type SessionNoteDraft = { userId: string; generation: number; baseNote?: string; note: string };
type PendingPlan = { userId: string; planId: string; sessionId: string; operations: { kind: string; data: Record<string, any> }[] };

function sessionTime(data: Record<string, any>, timezone: string) {
    return typeof data.startAt === 'string' && Number.isFinite(Date.parse(data.startAt)) ? localInZone(data.startAt, timezone).slice(11) : '';
}

export function SessionForm({ ctx, row, initialDate, onCreated, focusNote = false }: SessionFormProps) {
    const [intent, setIntent] = React.useState(row?.data.intent || 'training'), [duration, setDuration] = React.useState(row?.data.durationSeconds == null ? '' : String(row.data.durationSeconds / 60));
    const initialDisplayName = React.useRef(sessionDisplayName(row?.data));
    const [name, setName] = React.useState(initialDisplayName.current);
    const [date, setDate] = React.useState(row?.data.date || (validDate(initialDate) ? initialDate : today()));
    const [timezone, setTimezone] = React.useState(() => validTimezone(row?.data.timezone) ? row!.data.timezone : getPreferences().timezone);
    const [time, setTime] = React.useState(() => sessionTime(row?.data || {}, timezone));
    const [withTime, setWithTime] = React.useState(() => !!time), [occurrence, setOccurrence] = React.useState('');
    const [calendarOpen, setCalendarOpen] = React.useState(false);
    const [note, setNote] = React.useState(String(row?.data.note || '')), [trainingBlockId, setTrainingBlockId] = React.useState(String(row?.data.trainingBlockId || ''));
    const [noteFocused, setNoteFocused] = React.useState(focusNote);
    useModalTitle(row ? noteFocused ? c('筆記', 'Notes', 'メモ') : t('訓練設定') : undefined);
    const initialInputs = React.useRef({ intent, duration, date, timezone, time, withTime, note, trainingBlockId, startAt: row?.data.startAt, endAt: row?.data.endAt });
    const editBase = React.useRef(row?.data);
    const [conflict, setConflict] = React.useState<{ row: RecordRow; fields: string[]; changes: Record<string, any> } | null>(null);
    const noteRef = React.useRef<HTMLTextAreaElement | null>(null), formRef = React.useRef<HTMLFormElement>(null);
    const noteValue = React.useRef(note);
    // Keep React updates to feedback separate from the native textarea's undo history.
    const attachNote = React.useCallback((element: HTMLTextAreaElement | null) => {
        if (element) element.value = noteValue.current;
        noteRef.current = element;
    }, []);
    React.useLayoutEffect(() => {
        if (!row) return;
        const form = formRef.current;
        form?.closest('.modal-content')?.scrollTo(0, 0);
        form?.closest('.modal')?.scrollTo(0, 0);
        if (noteFocused) noteRef.current?.focus({ preventScroll: true });
        else if (focusNote) form?.querySelector<HTMLInputElement>('input[name=name]')?.focus({ preventScroll: true });
    }, [noteFocused]);
    const [planId, setPlanId] = React.useState(''), [pending, setPending] = React.useState<PendingPlan | null>(null);
    const [ready, setReady] = React.useState(!row), [busy, setBusy] = React.useState(false), [committed, setCommitted] = React.useState(false), [error, setError] = React.useState('');
    const entityId = React.useRef(row?.id || id()), createdSessionId = React.useRef(''), locked = React.useRef(false), readyRef = React.useRef(!row);
    const mounted = React.useRef(false), latest = React.useRef(ctx); latest.current = ctx;
    const scope = React.useRef({ repo: ctx.repo, userId: ctx.user.id, generation: ctx.privacyGeneration ?? 0 });
    const current = () => mounted.current && latest.current.repo === scope.current.repo && latest.current.user.id === scope.current.userId
        && (latest.current.privacyGeneration ?? 0) === scope.current.generation && (!latest.current.api?.accountId || latest.current.api.accountId === scope.current.userId);
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const noteDraftKey = 'session-note:v1:' + scope.current.userId + ':' + entityId.current;
    const noteDraftFailure = () => { if (current()) setError(c('筆記草稿尚未儲存，請再次儲存。', 'Note draft has not been saved. Save again.', 'メモの下書きは未保存です。もう一度保存してください。')); };
    const [noteStatus, setNoteStatus] = React.useState<'saved' | 'pending' | 'draft'>('saved');
    const noteSequence = React.useRef(0);
    const updateNote = (value: string) => {
        noteValue.current = value;
        if (!row || !readyRef.current || !current()) return;
        const draft: SessionNoteDraft | null = value === initialInputs.current.note ? null : {
            userId: scope.current.userId, generation: scope.current.generation, baseNote: editBase.current?.note, note: value
        };
        retainTrainingIntent(noteDraftKey, draft);
        const sequence = ++noteSequence.current; setNoteStatus('pending');
        return persistTrainingValue(ctx.repo, noteDraftKey, draft, true).then(() => {
            if (current() && sequence === noteSequence.current) {
                if (!draft) clearTrainingIntent(noteDraftKey);
                setNoteStatus(draft ? 'draft' : 'saved');
            }
        }, cause => { noteDraftFailure(); throw cause; });
    };
    React.useEffect(() => {
        if (!row) return;
        let active = true;
        (async () => {
            await pendingTrainingWrite(ctx.repo, noteDraftKey);
            const stored = await ctx.repo.meta<SessionNoteDraft | null>(noteDraftKey);
            const intent = readTrainingIntent<SessionNoteDraft | null>(noteDraftKey);
            const ownIntent = intent === null || intent && intent.userId === scope.current.userId && intent.generation === scope.current.generation && typeof intent.note === 'string';
            const draft = ownIntent ? intent : stored;
            if (ownIntent) {
                await persistTrainingValue(ctx.repo, noteDraftKey, intent, true);
                if (intent === null) clearTrainingIntent(noteDraftKey);
            }
            if (!active || !current()) return;
            if (draft && draft.userId === scope.current.userId && draft.generation === scope.current.generation && typeof draft.note === 'string') {
                if (draft.note === String(row.data.note || '')) {
                    await persistTrainingValue(ctx.repo, noteDraftKey, null);
                    clearTrainingIntent(noteDraftKey);
                }
                else {
                    initialInputs.current.note = String(draft.baseNote || '');
                    editBase.current = { ...editBase.current, note: draft.baseNote };
                    setNote(draft.note); noteValue.current = draft.note;
                    if (noteRef.current) noteRef.current.value = draft.note;
                    setNoteStatus('draft');
                }
            }
            if (!active || !current()) return;
            readyRef.current = true; setReady(true);
            if (focusNote) requestAnimationFrame(() => { if (current()) noteRef.current?.focus({ preventScroll: true }); });
        })().catch(noteDraftFailure);
        return () => { active = false; };
    }, [ctx.repo, ctx.user.id, row?.id]);
    const plans = ctx.rows.filter(item => item.kind === 'plans' && item.userId === ctx.user.id && !item.deletedAt).flatMap(plan => {
        const version = ctx.rows.filter(item => {
            if (item.kind !== 'plan_versions' || item.userId !== ctx.user.id || item.deletedAt || item.data.planId !== plan.id) return false;
            try { validateData('plan_versions', item.data); return true; } catch { return false; }
        })
            .sort((a, b) => Number(b.data.version) - Number(a.data.version) || b.updatedAt.localeCompare(a.updatedAt))[0];
        return version ? [{ plan, version }] : [];
    });
    const restore = (saved: PendingPlan) => {
        const data = saved.operations.find(operation => operation.kind === 'sessions')?.data;
        if (!data || !validDate(data.date)) throw new PlanApplicationChanged();
        const zone = validTimezone(data.timezone) ? data.timezone : timezone, savedTime = sessionTime(data, zone);
        setPending(saved); setName(sessionDisplayName(data)); setDate(data.date); setTimezone(zone); setTime(savedTime); setWithTime(!!savedTime); setOccurrence('');
    };
    async function readPending(selectedPlan: string) {
        const key = planApplicationKey(selectedPlan);
        await pendingTrainingWrite(ctx.repo, key).catch(() => {});
        if (!current()) return;
        const saved = await ctx.repo.meta<PendingPlan | null>(key);
        if (!current()) return;
        if (saved && (saved.userId !== ctx.user.id || saved.planId !== selectedPlan || !Array.isArray(saved.operations))) throw new PlanApplicationChanged();
        return saved || null;
    }
    React.useEffect(() => {
        let active = true;
        if (!planId) { if (!row && current()) { readyRef.current = true; setReady(true); } return; }
        readyRef.current = false; setReady(false);
        (async () => {
            try {
                const saved = await readPending(planId);
                if (!active || !current()) return;
                if (saved) restore(saved);
                readyRef.current = true; setReady(true);
            } catch { if (active && current()) setError(t('暫時無法讀取上次的訓練，請關閉後重新開啟。')); }
        })();
        return () => { active = false; };
    }, [planId, ctx.repo, ctx.user.id]);

    const originalStart = pending?.operations.find(operation => operation.kind === 'sessions')?.data.startAt || initialInputs.current.startAt;
    const local = `${date}T${time}`;
    const unchangedTime = !!row && !!originalStart && date === initialInputs.current.date && time === sessionTime({ startAt: initialInputs.current.startAt }, timezone);
    const repeatedTime = withTime && !!time && localTimeCandidates(local, timezone).length > 1
        && !unchangedTime && !(originalStart && Number.isFinite(Date.parse(originalStart)) && localInZone(originalStart, timezone) === local);
    const fieldsLocked = busy || !ready || !!pending || committed;
    const updateDate = (value: string) => { setDate(value); setOccurrence(''); };
    const resolveConflict = (useSynced: boolean) => {
        if (!conflict) return;
        const data = conflict.row.data, fields = new Set(conflict.fields), initial = initialInputs.current;
        if (useSynced) {
            if (fields.has('name') || fields.has('nameMode')) { initialDisplayName.current = sessionDisplayName(data); setName(initialDisplayName.current); }
            if (fields.has('note')) { initial.note = String(data.note || ''); setNote(initial.note); if (noteRef.current) noteRef.current.value = initial.note; void updateNote(initial.note)?.catch(() => {}); }
            if (fields.has('intent')) { initial.intent = data.intent || 'training'; setIntent(initial.intent); }
            if (fields.has('durationSeconds')) { initial.duration = data.durationSeconds == null ? '' : String(data.durationSeconds / 60); setDuration(initial.duration); }
            if (fields.has('trainingBlockId')) { initial.trainingBlockId = String(data.trainingBlockId || ''); setTrainingBlockId(initial.trainingBlockId); }
            if (sessionTimeFields.some(key => fields.has(key))) {
                initial.date = data.date; initial.timezone = validTimezone(data.timezone) ? data.timezone : initial.timezone;
                initial.startAt = data.startAt; initial.endAt = data.endAt;
                initial.time = sessionTime(data, initial.timezone); initial.withTime = !!initial.time;
                setDate(initial.date); setTimezone(initial.timezone); setTime(initial.time); setWithTime(initial.withTime); setOccurrence('');
            }
        }
        editBase.current = data; setConflict(null); setError('');
    };
    const intentOptions = [['training', c('一般訓練', 'Training', '通常のトレーニング')], ['casual', c('輕鬆活動', 'Casual activity', '気軽な運動')], ['deload', c('減量週', 'Deload', 'ディロード')], ['test', c('測試', 'Test', 'テスト')], ['competition', c('比賽', 'Competition', '大会')], ['recovery', c('恢復', 'Recovery', '回復')], ['rest', c('休息', 'Rest', '休養')]];
    const conflictValue = (key: string, values: Record<string, any>) => {
        const value = values[key];
        if (key === 'intent') return intentOptions.find(([option]) => option === value)?.[1] || displayValue(value);
        if (key === 'trainingBlockId') return !value ? t('不指定') : ctx.rows.find(item => item.kind === 'training_blocks' && item.userId === ctx.user.id && item.id === value)?.data.name || c('已移除的訓練週期', 'Removed training cycle', '削除されたトレーニング期間');
        if (key === 'durationSeconds') return value == null ? '—' : number(value / 60) + ' ' + c('分鐘', 'min', '分');
        if (key === 'startAt' || key === 'endAt') return value ? new Intl.DateTimeFormat(getPreferences().locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: validTimezone(values.timezone) ? values.timezone : timezone }).format(new Date(value)) : '—';
        if (key === 'nameMode') return value === 'auto' ? c('自動名稱', 'Automatic name', '自動の名前') : c('手動名稱', 'Custom name', '手動の名前');
        return displayValue(value, key);
    };
    const conflictLabel = (key: string) => (({ name: c('名稱', 'Name', '名前'), nameMode: c('名稱', 'Name', '名前'),
        note: t('當日筆記'), intent: c('訓練目的', 'Intent', '目的'), durationSeconds: c('總時間', 'Duration', '所要時間'),
        date: t('日期'), timezone: c('時區', 'Time zone', 'タイムゾーン'), startAt: c('開始時間', 'Start time', '開始時刻'), endAt: c('結束時間', 'End time', '終了時刻'), trainingBlockId: t('訓練週期') } as Record<string, string>)[key] || key);

    const noteFeedback = noteStatus === 'saved' ? '' : busy ? c('儲存中…', 'Saving…', '保存中…') : noteStatus === 'pending' ? c('正在保留草稿…', 'Keeping draft…', '下書きを保存中…') : c('草稿已保留・尚未儲存', 'Draft retained · not submitted', '下書き保存済み・未確定');
    return <form ref={formRef} className={'workout-form' + (row ? ' session-edit-form' : '') + (noteFocused ? ' is-note-focused' : '')} aria-busy={busy || !ready} onInvalidCapture={event => { const target = event.target as HTMLElement; setNoteFocused(false); requestAnimationFrame(() => target.focus()); }} onSubmit={async event => {
        event.preventDefault(); if (locked.current || !readyRef.current || !current()) return;
        const owner = ctx, unchangedName = !!row && name === initialDisplayName.current;
        const submittedNote = noteRef.current?.value ?? noteValue.current;
        const latestDraft = row ? updateNote(submittedNote) : undefined;
        locked.current = true; setBusy(true); setError(''); setConflict(null);
        try {
            if (row) { await latestDraft; await pendingTrainingWrite(owner.repo, noteDraftKey); }
            let sessionId = createdSessionId.current;
            if (!sessionId) {
                if (!validDate(date)) throw new DomainError('INVALID_DATE', '需要訓練日期');
                const cleanName = name.trim(), nameMode = cleanName ? 'manual' : 'auto';
                const startAt = withTime ? unchangedTime ? originalStart : parseLocalTime(`${date}T${time}`, timezone, occurrence, originalStart) : undefined;
                if (!row && planId) {
                    const selected = plans.find(item => item.plan.id === planId);
                    if (!selected) throw new PlanApplicationChanged();
                    sessionId = await applyPlan(owner.repo, owner.write, owner.user.id, selected.plan, selected.version, date, current, false, { name: cleanName || selected.plan.data.name, nameMode: 'manual', timezone, intent, durationSeconds: duration === '' ? null : Math.round(Number(duration) * 60), ...(startAt ? { startAt } : {}) }, owner.writeBatch) || '';
                    if (!sessionId || !current()) return;
                } else {
                    const existing = row ? await owner.repo.get('sessions', row.id) : undefined;
                    if (!current()) return;
                    if (row && (!existing || existing.userId !== owner.user.id || existing.deletedAt)) throw new DomainError('NOT_FOUND', '找不到這次訓練。', 404);
                    let data: Record<string, any>;
                    let sessionChanged = true;
                    if (existing) {
                        const initial = initialInputs.current;
                        const changes: Record<string, any> = { ...(!unchangedName ? { name: cleanName, nameMode } : {}) };
                        const timeChanged = date !== initial.date || timezone !== initial.timezone || time !== initial.time || withTime !== initial.withTime;
                        if (intent !== initial.intent) changes.intent = intent;
                        if (duration !== initial.duration) changes.durationSeconds = duration === '' ? null : Math.round(Number(duration) * 60);
                        if (submittedNote !== initial.note) changes.note = submittedNote;
                        if (trainingBlockId !== initial.trainingBlockId) changes.trainingBlockId = trainingBlockId || null;
                        if (timeChanged) {
                            // Date, zone and timestamps describe one local interval.
                            changes.date = date; changes.timezone = timezone;
                            const previousStart = initial.startAt, previousEnd = initial.endAt;
                            const previousDurationMs = Number.isFinite(Date.parse(previousStart)) && Number.isFinite(Date.parse(previousEnd)) && Date.parse(previousEnd) >= Date.parse(previousStart) ? Date.parse(previousEnd) - Date.parse(previousStart) : null;
                            changes.startAt = startAt;
                            changes.endAt = startAt && previousDurationMs != null ? startAt === previousStart ? previousEnd : new Date(Date.parse(startAt) + previousDurationMs).toISOString() : undefined;
                        }
                        const fields = Object.keys(changes).filter(key => !sessionTimeFields.some(member => member === key) && !Object.is(existing.data[key], editBase.current?.[key]) && !Object.is(existing.data[key], changes[key]));
                        if (timeChanged && sessionTimeFields.some(key => !Object.is(existing.data[key], editBase.current?.[key])) && sessionTimeFields.some(key => !Object.is(existing.data[key], changes[key]))) fields.push(...sessionTimeFields);
                        if (fields.length) { setConflict({ row: existing, fields, changes }); return; }
                        sessionChanged = Object.entries(changes).some(([key, value]) => !Object.is(existing.data[key], value));
                        data = { ...existing.data };
                        for (const [key, value] of Object.entries(changes)) { if (value === undefined) delete data[key]; else data[key] = value; }
                    } else data = { name: cleanName, nameMode, date, timezone, intent, durationSeconds: duration === '' ? null : Math.round(Number(duration) * 60), status: 'active', entryMode: 'after_training', ...(startAt ? { startAt } : {}) };
                    const saved = existing && !sessionChanged ? existing : await owner.write('sessions', data, entityId.current, false, existing?.revision);
                    if (!current()) return;
                    sessionId = saved.id;
                }
                createdSessionId.current = sessionId; setCommitted(true);
            }
            const saved = unchangedName ? await owner.repo.get('sessions', sessionId) : await nameWorkoutAfterFirstExercise(owner, sessionId, current);
            if (!current()) return;
            if (!saved || saved.userId !== owner.user.id || saved.deletedAt) throw new DomainError('NOT_FOUND', '找不到這次訓練。', 404);
            if (row) {
                await persistTrainingValue(owner.repo, noteDraftKey, null);
                clearTrainingIntent(noteDraftKey);
            }
            if (!current()) return;
            owner.close(); onCreated?.(saved);
        } catch (reason) {
            if (!current()) return;
            if (planId && !createdSessionId.current) {
                try { const saved = await readPending(planId); if (saved && current()) restore(saved); } catch {}
            }
            if (current() && reason && typeof reason === 'object' && 'code' in reason && reason.code === 'MEMORY_CHANGED') setError(c('其他裝置剛更新了訓練，輸入已保留，請再次儲存。', 'Another device updated this workout. Your input is retained; save again.', '別の端末で更新されました。入力は保持されています。もう一度保存してください。'));
            else if (current()) setError(t(reason instanceof DomainError || reason instanceof PlanApplicationChanged ? reason.message : createdSessionId.current ? '訓練名稱尚未更新，請重試。' : row ? '訓練紀錄尚未儲存，請再試一次。' : '訓練紀錄尚未建立，請再試一次。'));
        } finally { locked.current = false; if (current()) setBusy(false); }
    }}>
        <fieldset className="workout-form-fields" disabled={fieldsLocked}>
            {!row && <label className="field"><span>{t('訓練模板')}</span><select aria-label={t('訓練模板')} name="planId" value={planId} onChange={event => { readyRef.current = !event.target.value; setReady(!event.target.value); setPlanId(event.target.value); setError(''); setPending(null); }}><option value="">{t('空白訓練')}</option>{plans.map(({ plan }) => <option key={plan.id} value={plan.id}>{plan.data.name}</option>)}</select></label>}
            <label className="field"><span>{t('訓練名稱（選填）')}</span><input name="name" value={name} maxLength={160} onChange={event => setName(event.target.value)}/></label>
            {row && <label className="field session-note-field"><span>{t('當日筆記')}</span>{ready ? <textarea ref={attachNote} name="note" rows={5} autoFocus={focusNote} disabled={busy} onChange={event => { void updateNote(event.currentTarget.value)?.catch(() => {}); }}/> : <div className="session-note-loading" role="status">{t('載入中…')}</div>}</label>}
            <div className="form-grid"><label>{c('當次訓練目的', 'Session intent', '今回の目的')}<select aria-label={c('當次訓練目的', 'Session intent', '今回の目的')} value={intent} onChange={event => setIntent(event.target.value)}>{intentOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>{c('訓練總時間（分鐘，可留空）', 'Duration (minutes, optional)', '所要時間（分、任意）')}<input type="number" min="0" max="10080" step="any" value={duration} onChange={event => setDuration(event.target.value)}/></label></div><div className="workout-form-date">
                <label className="field"><span>{t('日期')}</span><input type="date" name="date" required value={date} onChange={event => updateDate(event.target.value)}/></label>
                <details className="workout-form-calendar" onToggle={ctx.repo.readScopedView ? event => setCalendarOpen(event.currentTarget.open) : undefined}>
                    <summary>{c('展開月曆', 'Show calendar', 'カレンダーを表示')}</summary>
                    <WorkoutCalendar sessions={ctx.rows} userId={ctx.user.id} value={date} scope={ctx.repo.readScopedView ? ctx : undefined} expanded={calendarOpen} onChange={updateDate}/>
                </details>
            </div>
            {withTime ? <div className="workout-form-time"><label className="field"><span>{t('時間')}</span><input name="time" type="time" required value={time} onChange={event => { setTime(event.target.value); setOccurrence(''); }}/></label><Button kind="text" aria-label={t('移除時間')} onClick={() => { setWithTime(false); setTime(''); setOccurrence(''); }}><Icon name="close" size={18}/></Button></div> : <Button kind="small" onClick={() => setWithTime(true)}><Icon name="clock" size={18}/>{t('新增時間')}</Button>}
            {repeatedTime && <label className="field workout-form-occurrence"><span>{t('時間出現兩次')}</span><select aria-label={t('時間出現兩次')} name="occurrence" value={occurrence} required onChange={event => setOccurrence(event.target.value)}><option value="">{t('選擇時段')}</option><option value="earlier">{t('較早')}</option><option value="later">{t('較晚')}</option></select></label>}
            {row && <details className="workout-form-details"><summary>{t('其他設定')}</summary><Field label={t('訓練週期')} name="trainingBlockId" value={trainingBlockId} onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setTrainingBlockId(event.target.value)} options={[["", t('不指定')], ...ctx.rows.filter(item => item.kind === 'training_blocks' && item.userId === ctx.user.id && !item.deletedAt).map(item => [item.id, item.data.name])]}/></details>}
        </fieldset>
        {error && <p className="error-box" role="alert">{t(error)}</p>}
        {conflict && <div className="error-box" role="alert"><p>{c('另一裝置也修改了相同欄位，請選擇要保留的內容。', 'Another device edited the same fields. Choose which values to keep.', '別の端末でも同じ項目が変更されました。残す内容を選んでください。')}</p>
            <dl>{conflict.fields.filter(key => key !== 'nameMode' || !conflict.fields.includes('name')).map(key => <div key={key}><dt>{conflictLabel(key)}</dt><dd>{c('同步：', 'Synced: ', '同期済み：')}{conflictValue(key, conflict.row.data)}</dd><dd>{c('我的修改：', 'My edit: ', '自分の変更：')}{conflictValue(key, conflict.changes)}</dd></div>)}</dl>
            <div className="button-row"><Button disabled={busy} onClick={() => resolveConflict(true)}>{c('採用同步值', 'Use synced values', '同期した値を使う')}</Button><Button disabled={busy} onClick={() => resolveConflict(false)}>{c('保留我的修改', 'Keep my edits', '自分の変更を残す')}</Button></div>
        </div>}
        <div className="workout-form-actions">{row && <span className="session-note-status" role="status" aria-label={noteFeedback} data-label={noteFeedback}/>}<Button type="submit" kind="primary" disabled={busy || !ready}>{busy ? t(row ? '儲存中…' : '建立中…') : row ? noteFocused ? c('儲存筆記', 'Save notes', 'メモを保存') : c('儲存修改', 'Save changes', '変更を保存') : t('建立')}</Button>{row ? <Button className="session-note-toggle" disabled={fieldsLocked} aria-label={noteFocused ? t('訓練設定') : t('當日筆記')} title={noteFocused ? t('訓練設定') : t('當日筆記')} onClick={() => setNoteFocused(value => !value)}><Icon name={noteFocused ? 'settings' : 'edit'} size={20}/><span className="session-note-toggle-label">{t(noteFocused ? '設定' : '筆記')}</span></Button> : <Button disabled={busy} onClick={ctx.close}>{t('取消')}</Button>}</div>
    </form>;
}
