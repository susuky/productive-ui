import * as React from 'react';
import { ActionMenu } from './ActionMenu.tsx';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { id } from '../../../../packages/domain/types.ts';
import { stableId } from '../../../../packages/domain/stable-id.ts';
import { validDate } from '../../../../packages/domain/validate.ts';
import { addScheduledWorkouts, changeScheduledStatus, PLAN_SCHEDULE_LIMIT, prepareScheduleMove, repeatScheduleDates, replaceScheduledWorkout, scheduledWorkouts, validatePlanSchedule } from '../../../../packages/domain/plan-schedule.ts';
import type { ScheduledWorkout } from '../../../../packages/domain/plan-schedule.ts';
import { Button, Empty, Icon, useModalCloseHandler } from './ui.tsx';
import type { UIContext } from '../lib/context.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { t } from '../lib/i18n.ts';
import { exerciseName } from '../lib/exercise-names.ts';
import { getPreferences, today } from '../lib/preferences.ts';
import { shiftCalendarMonth } from '../lib/workout-calendar.ts';
import { savePlanSchedules, startScheduledWorkout } from '../lib/plan-schedule.ts';
import { planPrescriptionGroups } from '../lib/plan-summary.ts';
import './PlanSchedule.css';

const owned = (row: RecordRow, userId: string) => row.userId === userId && !row.deletedAt && !row.data.contextPurged && !row.data.privacyErased && !row.data.tombstone;
const plansFor = (ctx: UIContext) => ctx.rows.filter(row => row.kind === 'plans' && owned(row, ctx.user.id));
const versionsFor = (ctx: UIContext, planId: string) => ctx.rows.filter(row => row.kind === 'plan_versions' && row.data.planId === planId && owned(row, ctx.user.id)).sort((a, b) => Number(b.data.version) - Number(a.data.version));
const errorText = (error: any) => getPreferences().locale === 'zh-TW' && /[\u3400-\u9fff]/.test(error?.message || '') ? error.message : c('排程尚未儲存，請重新開啟後重試。', 'Reopen this schedule and try again.', '予定を開き直して再試行してください。');
const dayLabel = (date: string) => new Intl.DateTimeFormat(getPreferences().locale, { month: 'numeric', day: 'numeric', weekday: 'short', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));

function useScheduleForm(ctx: UIContext, active: () => boolean) {
    const mounted = React.useRef(false), busy = React.useRef(false);
    const [saving, setSaving] = React.useState(false), [error, setError] = React.useState('');
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const current = () => mounted.current && active();
    useModalCloseHandler(() => { if (!busy.current) ctx.close(); });
    const run = async (work: () => Promise<void>) => {
        if (busy.current || !current()) return;
        busy.current = true; setSaving(true); setError('');
        try { await work(); } catch (cause) { if (current()) setError(errorText(cause)); }
        finally { busy.current = false; if (current()) setSaving(false); }
    };
    return { saving, error, current, run };
}
function VersionSummary({ ctx, version }: { ctx: UIContext; version?: RecordRow }) {
    if (!version) return null;
    return <ol className="schedule-prescription">{(version.data.targets || []).map((target: any, index: number) => {
        const exercise = ctx.rows.find(row => row.kind === 'exercises' && row.id === target.exerciseId && owned(row, ctx.user.id));
        const groups = planPrescriptionGroups(target, exercise, getPreferences().weightUnit);
        return <li key={index}><strong>{exerciseName(target.nameSnapshot || exercise?.data.name)}</strong><span>{groups.map(group => group.count + ' ' + c('組', 'sets', 'セット') + ' × ' + group.text).join(' · ')}</span></li>;
    })}</ol>;
}
function VersionChoice({ ctx, planId, setPlanId, versionId, setVersionId }: {
    ctx: UIContext; planId: string; setPlanId: (id: string) => void; versionId: string; setVersionId: (id: string) => void;
}) {
    const plans = plansFor(ctx).filter(plan => versionsFor(ctx, plan.id).length);
    const versions = versionsFor(ctx, planId);
    return <div className="form-grid">
        <label className="field"><span>{c('課表', 'Plan', 'プラン')}</span><select aria-label={c('課表', 'Plan', 'プラン')} value={planId} onChange={event => { setPlanId(event.target.value); setVersionId(versionsFor(ctx, event.target.value)[0]?.id || ''); }} required>{plans.map(plan => <option key={plan.id} value={plan.id}>{plan.data.name}</option>)}</select></label>
        <label className="field"><span>{c('版本', 'Version', 'バージョン')}</span><select aria-label={c('版本', 'Version', 'バージョン')} value={versionId} onChange={event => setVersionId(event.target.value)} required>{versions.map(version => <option key={version.id} value={version.id}>{c('版本 ', 'Version ', 'バージョン ') + version.data.version}</option>)}</select></label>
    </div>;
}
function AddScheduleForm({ ctx, initialDate, active, onSaved }: { ctx: UIContext; initialDate: string; active: () => boolean; onSaved: (date: string) => void }) {
    const available = plansFor(ctx).filter(plan => versionsFor(ctx, plan.id).length);
    const [planId, setPlanId] = React.useState(available[0]?.id || '');
    const [versionId, setVersionId] = React.useState(versionsFor(ctx, planId)[0]?.id || '');
    const [from, setFrom] = React.useState(initialDate), [repeat, setRepeat] = React.useState(false), [weeks, setWeeks] = React.useState(4);
    const [weekdays, setWeekdays] = React.useState<number[]>([new Date(initialDate + 'T12:00:00Z').getUTCDay()]);
    const [cycleId, setCycleId] = React.useState('');
    const { saving, error, current, run } = useScheduleForm(ctx, active);
    const seed = React.useRef(id());
    const plan = available.find(row => row.id === planId), version = versionsFor(ctx, planId).find(row => row.id === versionId);
    const cycles = ctx.rows.filter(row => row.kind === 'training_blocks' && owned(row, ctx.user.id)).sort((a, b) => String(b.data.from).localeCompare(String(a.data.from)));
    let dates: string[] = [];
    try { dates = repeat ? repeatScheduleDates(from, weeks, weekdays) : validDate(from) ? [from] : []; } catch {}
    const existing = plan ? validatePlanSchedule(plan.data.schedule).length : 0, exceeds = existing + dates.length > PLAN_SCHEDULE_LIMIT;
    const days = Array.from({ length: 7 }, (_, n) => (getPreferences().weekStartsOn + n) % 7);
    return <form className="schedule-form" onSubmit={event => { event.preventDefault(); void run(async () => {
        if (!plan || !version || !dates.length || exceeds) return;
        let nextId = 0;
        const schedule = addScheduledWorkouts(plan.data.schedule, dates, version.id, cycleId || undefined,
            () => stableId('atlas-plan-schedule-entry:v1', ctx.user.id + ':' + seed.current + ':' + dates[nextId++]));
        if (await savePlanSchedules(ctx, [{ plan, schedule }], current) && current()) { ctx.close(); onSaved(dates[0]); ctx.toast(c('已加入排程。', 'Scheduled.', '予定を追加しました。')); }
    }); }}>
        <fieldset disabled={saving}>
            <VersionChoice ctx={ctx} planId={planId} setPlanId={setPlanId} versionId={versionId} setVersionId={setVersionId}/>
            <div className="form-grid"><label className="field"><span>{c('開始日期', 'Start date', '開始日')}</span><input type="date" value={from} required onChange={event => { setFrom(event.target.value); if (validDate(event.target.value) && !repeat) setWeekdays([new Date(event.target.value + 'T12:00:00Z').getUTCDay()]); }}/></label>
                <label className="field"><span>{c('訓練週期', 'Training cycle', 'トレーニング周期')}</span><select value={cycleId} onChange={event => setCycleId(event.target.value)}><option value="">{c('不指定', 'None', '指定なし')}</option>{cycles.map(cycle => <option key={cycle.id} value={cycle.id}>{cycle.data.name}</option>)}</select></label></div>
            <label className="schedule-toggle"><input type="checkbox" checked={repeat} onChange={event => setRepeat(event.target.checked)}/>{c('每週重複', 'Repeat weekly', '毎週繰り返す')}</label>
            {repeat && <div className="schedule-repeat"><label className="field"><span>{c('週數', 'Weeks', '週数')}</span><input type="number" min="1" max="52" step="1" required value={weeks} onChange={event => setWeeks(Number(event.target.value))}/></label>
                <fieldset className="schedule-weekdays"><legend>{c('星期', 'Days', '曜日')}</legend>{days.map(day => <label key={day}><input type="checkbox" checked={weekdays.includes(day)} onChange={event => setWeekdays(value => event.target.checked ? [...value, day] : value.filter(item => item !== day))}/><span>{new Intl.DateTimeFormat(getPreferences().locale, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 0, 4 + day, 12)))}</span></label>)}</fieldset></div>}
            {dates.length > 0 && <output className="schedule-range">{dates[0]}{dates.length > 1 && ' — ' + dates.at(-1)} · {dates.length} {c('次訓練', 'workouts', '回')}</output>}
            {exceeds && <p className="error-box" role="alert">{c('每份課表最多保留 400 筆排程，請減少週數或星期。', 'A plan can hold 400 scheduled workouts. Reduce the weeks or selected days.', '1 プランの予定は 400 件までです。週数か曜日を減らしてください。')}</p>}
            <details><summary>{c('課表內容', 'Workout details', 'トレーニング内容')}</summary><VersionSummary ctx={ctx} version={version}/></details>
        </fieldset>
        {error && <p role="alert" className="error-box">{t(error)}</p>}
        <div className="form-actions"><Button disabled={saving} onClick={ctx.close}>{c('取消', 'Cancel', 'キャンセル')}</Button><Button type="submit" kind="primary" disabled={saving || !version || !dates.length || exceeds}>{c(saving ? '儲存中…' : '加入排程', saving ? 'Saving…' : 'Schedule', saving ? '保存中…' : '予定を追加')}</Button></div>
    </form>;
}
function MoveScheduleForm({ ctx, item, active, onSaved }: { ctx: UIContext; item: ScheduledWorkout; active: () => boolean; onSaved: (date: string) => void }) {
    const [date, setDate] = React.useState(item.entry.date), [following, setFollowing] = React.useState(false);
    const { saving, error, current, run } = useScheduleForm(ctx, active);
    let changes: ReturnType<typeof prepareScheduleMove> = [];
    try { changes = prepareScheduleMove(ctx.rows, ctx.user.id, item.plan.id, item.entry.id, date, following); } catch {}
    const preview = changes.flatMap(change => change.schedule.filter(entry => change.movedIds.includes(entry.id)).map(entry => ({
        entry, name: ctx.rows.find(row => row.kind === 'plan_versions' && row.id === entry.planVersionId)?.data.planId,
        before: validatePlanSchedule(change.plan.data.schedule).find(before => before.id === entry.id)?.date,
    }))).sort((a, b) => a.entry.date.localeCompare(b.entry.date));
    return <form className="schedule-form" onSubmit={event => { event.preventDefault(); void run(async () => {
        if (changes.length && await savePlanSchedules(ctx, changes, current) && current()) { ctx.close(); onSaved(date); ctx.toast(c('已調整日期。', 'Dates updated.', '日付を変更しました。')); }
    }); }}>
        <fieldset disabled={saving}><label className="field"><span>{c('新的訓練日期', 'New training date', '新しいトレーニング日')}</span><input type="date" required value={date} onChange={event => setDate(event.target.value)}/></label>
            <label className="schedule-toggle"><input type="checkbox" checked={following} onChange={event => setFollowing(event.target.checked)}/>{item.entry.trainingBlockId ? c('同週期這天及後續排程一起移動', 'Shift this day and later workouts in this cycle', '同じ周期のこの日以降の予定も移動') : c('這天及後續排程一起移動', 'Shift this day and all later scheduled workouts', 'この日以降の予定も移動')}</label>
            {preview.length > 0 && <ul className="schedule-move-preview" aria-label={c('日期變更', 'Date changes', '日付変更')}>{preview.slice(0, 12).map(({ entry, before, name }) => <li key={entry.id}><span>{plansFor(ctx).find(plan => plan.id === name)?.data.name || c('訓練', 'Workout', 'トレーニング')}</span><span>{before} → {entry.date}</span></li>)}{preview.length > 12 && <li>{c('另有 ', 'And ', 'ほか ') + (preview.length - 12) + c(' 筆', ' more', ' 件')}</li>}</ul>}
        </fieldset>
        {error && <p role="alert" className="error-box">{t(error)}</p>}
        <div className="form-actions"><Button disabled={saving} onClick={ctx.close}>{c('取消', 'Cancel', 'キャンセル')}</Button><Button type="submit" kind="primary" disabled={saving || !preview.length}>{c('儲存', 'Save', '保存')}</Button></div>
    </form>;
}
function ReplaceScheduleForm({ ctx, item, active }: { ctx: UIContext; item: ScheduledWorkout; active: () => boolean }) {
    const available = plansFor(ctx).filter(plan => versionsFor(ctx, plan.id).length);
    const [planId, setPlanId] = React.useState(item.sourcePlan?.id || available[0]?.id || '');
    const [versionId, setVersionId] = React.useState(versionsFor(ctx, planId)[0]?.id || '');
    const version = versionsFor(ctx, planId).find(row => row.id === versionId);
    const { saving, error, current, run } = useScheduleForm(ctx, active);
    return <form className="schedule-form" onSubmit={event => { event.preventDefault(); void run(async () => {
        if (!version) return;
        const schedule = replaceScheduledWorkout(item.plan.data.schedule, item.entry.id, version.id);
        if (await savePlanSchedules(ctx, [{ plan: item.plan, schedule }], current) && current()) { ctx.close(); ctx.toast(c('已替換課表。', 'Workout replaced.', 'プランを変更しました。')); }
    }); }}>
        <fieldset disabled={saving}><VersionChoice ctx={ctx} planId={planId} setPlanId={setPlanId} versionId={versionId} setVersionId={setVersionId}/><VersionSummary ctx={ctx} version={version}/></fieldset>
        {error && <p role="alert" className="error-box">{t(error)}</p>}
        <div className="form-actions"><Button disabled={saving} onClick={ctx.close}>{c('取消', 'Cancel', 'キャンセル')}</Button><Button type="submit" kind="primary" disabled={saving || !version || version.id === item.entry.planVersionId}>{c('替換', 'Replace', '変更')}</Button></div>
    </form>;
}
export function StartScheduledForm({ ctx, item, active }: { ctx: UIContext; item: ScheduledWorkout; active: () => boolean }) {
    const [date, setDate] = React.useState(item.entry.date);
    const { saving, error, current, run } = useScheduleForm(ctx, active);
    return <form className="schedule-form" onSubmit={event => { event.preventDefault(); void run(async () => {
        const sessionId = await startScheduledWorkout(ctx, item.plan, item.entry.id, date, getPreferences().timezone, current);
        if (sessionId && current()) { ctx.close(); ctx.goto('/train?session=' + encodeURIComponent(sessionId)); ctx.toast(c('已帶入訓練。', 'Workout ready.', 'トレーニングを作成しました。')); }
    }); }}>
        <fieldset disabled={saving}><label className="field"><span>{c('實際訓練日期', 'Actual training date', '実際のトレーニング日')}</span><input type="date" required value={date} onChange={event => setDate(event.target.value)}/></label><VersionSummary ctx={ctx} version={item.version}/></fieldset>
        {error && <p role="alert" className="error-box">{t(error)}</p>}
        <div className="form-actions"><Button disabled={saving} onClick={ctx.close}>{c('取消', 'Cancel', 'キャンセル')}</Button><Button type="submit" kind="primary" disabled={saving || !validDate(date)}>{c(saving ? '建立中…' : '帶入訓練', saving ? 'Creating…' : 'Use workout', saving ? '作成中…' : 'トレーニングを作成')}</Button></div>
    </form>;
}

export function PlanSchedule({ ctx, params, onCreateTemplate }: { ctx: UIContext; params: URLSearchParams; onCreateTemplate: () => void }) {
    const requestedDay = params.get('date'), requestedMonth = params.get('month');
    const day = validDate(requestedDay) ? requestedDay : '';
    const month = day ? day.slice(0, 7) : requestedMonth && validDate(requestedMonth + '-01') ? requestedMonth : today().slice(0, 7);
    const requestedStatus = params.get('status');
    const filter = requestedStatus === 'planned' || requestedStatus === 'all' ? requestedStatus : day ? 'all' : 'planned';
    const navigate = (period: string, status: string = filter) => {
        const next = new URLSearchParams({ view: 'schedule', status });
        next.set(period.length === 7 ? 'month' : 'date', period);
        ctx.goto('/plans?' + next.toString());
    };
    const showSavedDate = (date: string) => navigate(day ? date : date.slice(0, 7));
    const [savingId, setSavingId] = React.useState<string | null>(null), [error, setError] = React.useState('');
    const mounted = React.useRef(false), busy = React.useRef(false), latest = React.useRef(ctx); latest.current = ctx;
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, [ctx.repo, ctx.user.id, ctx.privacyGeneration]);
    const scope = (owner: UIContext) => () => mounted.current && latest.current.repo === owner.repo && latest.current.user.id === owner.user.id && latest.current.privacyGeneration === owner.privacyGeneration && (!latest.current.api.accountId || latest.current.api.accountId === owner.user.id);
    let entries: ScheduledWorkout[] = [], scheduleError = '';
    try { entries = scheduledWorkouts(ctx.rows, ctx.user.id); } catch (cause) { scheduleError = errorText(cause); }
    const inPeriod = entries.filter(item => day ? item.entry.date === day : item.entry.date.startsWith(month));
    const selected = inPeriod.filter(item => filter === 'all' || item.entry.status === 'planned');
    const days = [...new Set(selected.map(item => item.entry.date))];
    const available = plansFor(ctx).filter(plan => versionsFor(ctx, plan.id).length);
    const active = scope(ctx);
    const showAdd = () => ctx.modal(c('新增排程', 'Schedule workouts', '予定を追加'), <AddScheduleForm ctx={ctx} initialDate={day || (month === today().slice(0, 7) ? today() : month + '-01')} active={active} onSaved={showSavedDate}/>);
    const status = async (item: ScheduledWorkout, next: 'planned' | 'skipped') => {
        if (busy.current || !active()) return;
        busy.current = true; setSavingId(item.entry.id); setError('');
        try {
            const schedule = changeScheduledStatus(item.plan.data.schedule, item.entry.id, next);
            await savePlanSchedules(ctx, [{ plan: item.plan, schedule }], active);
        } catch (cause) { if (active()) setError(errorText(cause)); }
        finally { busy.current = false; if (active()) setSavingId(null); }
    };
    const stateLabel = (item: ScheduledWorkout) => item.entry.status === 'skipped' || item.session?.data.status === 'skipped' ? c('已略過', 'Skipped', 'スキップ済み') : item.session?.data.status === 'completed' ? c('已完成', 'Completed', '完了') : item.entry.status === 'applied' ? c('已帶入', 'Added to training', '作成済み') : c('待訓練', 'Scheduled', '予定');
    return <section className="plan-schedule" aria-label={c('訓練排程', 'Training schedule', 'トレーニング予定')}>
        <div className="schedule-toolbar"><div className="schedule-month">{day ? <>
            <input type="date" aria-label={c('排程日期', 'Schedule date', '予定日')} value={day} onChange={event => { if (validDate(event.target.value)) navigate(event.target.value); }}/>
            <Button kind="text small" onClick={() => navigate(month)}>{c('查看整月', 'View month', '月全体を表示')}</Button>
        </> : <>
            <Button kind="icon" aria-label={c('上個月', 'Previous month', '前月')} onClick={() => navigate(shiftCalendarMonth(month, -1))}><span className="flipped"><Icon name="arrow" size={18}/></span></Button>
            <details className="schedule-period" onKeyDown={event => { if (event.key === 'Escape') { event.currentTarget.open = false; event.currentTarget.querySelector('summary')?.focus(); } }}>
                <summary aria-label={c('選擇月份與排程狀態', 'Choose month and schedule status', '月と予定の状態を選択')}><time dateTime={month}>{new Intl.DateTimeFormat(getPreferences().locale, { month:'short', year:'numeric', timeZone:'UTC' }).format(new Date(month + '-01T12:00Z'))}</time></summary>
                <div className="schedule-period-options"><div className="schedule-month-fields"><input className="schedule-year" type="number" inputMode="numeric" min="1" max="9999" aria-label={c('年份', 'Year', '年')} value={Number(month.slice(0, 4))} onChange={event => { const next = event.target.value.padStart(4, '0') + month.slice(4); if (validDate(next + '-01')) navigate(next); }}/><select aria-label={c('月份', 'Month', '月')} value={month.slice(5)} onChange={event => navigate(month.slice(0, 5) + event.target.value)}>{Array.from({ length:12 }, (_, index) => { const value = String(index + 1).padStart(2, '0'); return <option key={value} value={value}>{c((index + 1) + '月', new Intl.DateTimeFormat('en', { month:'short', timeZone:'UTC' }).format(new Date('2026-' + value + '-01T12:00Z')), (index + 1) + '月')}</option>; })}</select></div>
                <label className="field schedule-filter"><span>{c('排程狀態', 'Schedule status', '予定の状態')}</span><select aria-label={c('排程狀態', 'Schedule status', '予定の状態')} value={filter} onChange={event => navigate(month, event.target.value)}><option value="planned">{c('待訓練', 'Scheduled', '予定')}</option><option value="all">{c('全部', 'All', 'すべて')}</option></select></label>
                {month !== today().slice(0, 7) && <Button kind="text small" onClick={() => navigate(today().slice(0, 7))}>{c('本月', 'This month', '今月')}</Button>}</div>
            </details>
            <Button kind="icon" aria-label={c('下個月', 'Next month', '翌月')} onClick={() => navigate(shiftCalendarMonth(month, 1))}><Icon name="arrow" size={18}/></Button>
        </>}</div>{day && <label className="field schedule-filter"><span className="sr-only">{c('排程狀態', 'Schedule status', '予定の状態')}</span><select aria-label={c('排程狀態', 'Schedule status', '予定の状態')} value={filter} onChange={event => navigate(day, event.target.value)}><option value="planned">{c('待訓練', 'Scheduled', '予定')}</option><option value="all">{c('全部', 'All', 'すべて')}</option></select></label>}
        <Button className="schedule-add" kind="primary" aria-label={available.length ? c('新增排程', 'Schedule workouts', '予定を追加') : c('新增單日模板', 'New day template', '1日テンプレートを追加')} onClick={available.length ? showAdd : onCreateTemplate}><Icon name="plus"/><span>{available.length ? c('新增排程', 'Schedule workouts', '予定を追加') : c('新增單日模板', 'New day template', '1日テンプレートを追加')}</span></Button></div>
        {(error || scheduleError) && <p role="alert" className="error-box">{t(error || scheduleError)}</p>}
        {!selected.length && !scheduleError && <Empty icon="calendar" title={inPeriod.length ? c('沒有待訓練的排程', 'No workouts awaiting training', '未実施の予定はありません') : day ? c('這天沒有排程', 'No scheduled workouts for this day', 'この日の予定はありません') : c('這個月沒有排程', 'No scheduled workouts this month', '今月の予定はありません')}/>}
        <div className="schedule-days">{days.map(date => <section className="schedule-day" key={date}><h3><time dateTime={date}>{dayLabel(date)}</time></h3><div>{selected.filter(item => item.entry.date === date).map(item => {
            const name = String(item.sourcePlan?.data.name || item.plan.data.name);
            const changed = item.entry.date !== item.entry.originalDate || item.entry.planVersionId !== item.entry.originalPlanVersionId;
            const originalVersion = ctx.rows.find(row => row.kind === 'plan_versions' && row.id === item.entry.originalPlanVersionId && owned(row, ctx.user.id));
            const originalPlan = originalVersion && plansFor(ctx).find(row => row.id === originalVersion.data.planId);
            const cycle = ctx.rows.find(row => row.kind === 'training_blocks' && row.id === item.entry.trainingBlockId && owned(row, ctx.user.id));
            return <article className="schedule-workout" key={item.entry.id} data-schedule-id={item.entry.id}><div className="schedule-workout-heading"><h4>{name}</h4><span className={'schedule-status schedule-status-' + item.entry.status}>{stateLabel(item)}</span></div>
                {cycle && <span className="schedule-cycle">{cycle.data.name}</span>}
                <details className="schedule-content"><summary>{c('課表內容', 'Workout details', 'トレーニング内容')}{item.version && ' · ' + c('版本 ', 'Version ', 'バージョン ') + item.version.data.version}</summary><VersionSummary ctx={ctx} version={item.version}/>{changed && <dl className="schedule-original"><div><dt>{c('原日期', 'Original date', '元の日付')}</dt><dd>{item.entry.originalDate}</dd></div><div><dt>{c('原課表', 'Original plan', '元のプラン')}</dt><dd>{originalPlan?.data.name || item.plan.data.name}{originalVersion && ' · ' + c('版本 ', 'Version ', 'バージョン ') + originalVersion.data.version}</dd></div></dl>}</details>
                <div className={'schedule-actions' + (item.entry.status === 'planned' ? ' schedule-actions-planned' : '')}>{item.entry.status === 'planned' ? <>
                    <Button kind="primary small" disabled={!!savingId || !item.version || !item.sourcePlan} onClick={() => ctx.modal(name, <StartScheduledForm ctx={ctx} item={item} active={active}/>)}>{c('帶入訓練', 'Use workout', 'トレーニングを作成')}</Button>
                    <Button kind="small" disabled={!!savingId} onClick={() => ctx.modal(c('調整日期', 'Reschedule', '日付を変更'), <MoveScheduleForm ctx={ctx} item={item} active={active} onSaved={showSavedDate}/>)}>{c('改期', 'Reschedule', '日付変更')}</Button>
                    <ActionMenu label={c('排程操作：', 'Schedule actions: ', '予定の操作：') + name}><div className="chart-menu-items" onClick={event => { if ((event.target as HTMLElement).closest('button')) event.currentTarget.closest('details')!.open = false; }}>
                        <Button kind="small" disabled={!!savingId || !available.length} onClick={() => ctx.modal(c('替換課表', 'Replace workout', 'プランを変更'), <ReplaceScheduleForm ctx={ctx} item={item} active={active}/>)}>{c('替換課表', 'Replace', 'プラン変更')}</Button>
                        <Button kind="text small" disabled={!!savingId} onClick={() => void status(item, 'skipped')}>{c('略過', 'Skip', 'スキップ')}</Button>
                    </div></ActionMenu>
                </> : item.entry.status === 'skipped' ? <Button kind="small" disabled={!!savingId} onClick={() => void status(item, 'planned')}>{c('恢復排程', 'Restore', '予定に戻す')}</Button> : item.session ? <Button kind="small" onClick={() => ctx.goto('/train?session=' + encodeURIComponent(item.session!.id))}>{c('查看訓練', 'View workout', 'トレーニングを見る')}</Button> : <span className="muted small">{c('訓練已刪除', 'Workout deleted', 'トレーニングは削除済み')}</span>}</div>
                {item.session && item.session.data.date !== item.entry.date && <span className="schedule-actual-date">{c('實際訓練：', 'Trained on: ', '実際のトレーニング日：') + item.session.data.date}</span>}
            </article>;
        })}</div></section>)}</div>
    </section>;
}
