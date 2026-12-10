import { StartScheduledForm } from './PlanSchedule.tsx';
import * as React from 'react';
import { usePlanDrafts } from '../lib/plan-drafts.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { shiftScheduledDate } from '../../../../packages/domain/plan-schedule.ts';
import type { UIContext } from '../lib/context.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { getPreferences } from '../lib/preferences.ts';
import { programAtScheduledDates, programWeekCount } from '../lib/program-library.ts';
import { planPrescriptionGroups } from '../lib/plan-summary.ts';
import { exerciseName } from '../lib/exercise-names.ts';
import { Button, Field, Icon } from './ui.tsx';
import { CoachPlanDraftEditor } from './CoachPlanDraftEditor.tsx';
import './TrainingProgram.css';

const ruleLabels = () => ({ progression: c('進階安排', 'Progression', '進め方'), fatigue: c('狀態調整', 'Readiness adjustments', '体調に合わせた調整'), missedSession: c('缺課處理', 'Missed sessions', '欠席時の調整') });
const live = (row: RecordRow, owner: string) => row.userId === owner && !row.deletedAt && !row.data.contextPurged && !row.data.privacyErased && !row.data.tombstone;
export function ProgramWeeks({ program, value, onChange, disabled = false, draftWeeks }: { program: any; value: number; onChange: (week: number) => void; disabled?: boolean; draftWeeks?: Set<number> }) {
    const completed = new Set(program.weeks.filter((week: any) => week.complete !== false).map((week: any) => week.week));
    return <nav className="program-weeks" aria-label={c('週次', 'Weeks', '週')}>
        {Array.from({ length: programWeekCount(program) }, (_, i) => i + 1).map(week => <Button key={week} kind={'small' + (value === week ? ' selected' : '')} aria-pressed={value === week} disabled={disabled} onClick={() => onChange(week)}>
            {c('第 ' + week + ' 週', 'Week ' + week, week + ' 週目')}{draftWeeks?.has(week) && <span className="plan-draft-state"> · {c('草稿', 'Draft', '下書き')}</span>}{!completed.has(week) && <span aria-label={c('尚未完成', 'Pending', '作成中')}> ·</span>}
        </Button>)}
    </nav>;
}
function ProgramRules({ data }: { data: any }) {
    const rules = ruleLabels();
    return <>{data.note && <p className="preserve">{data.note}</p>}{Object.entries(rules).filter(([key]) => data.program[key]).map(([key, label]) => <details className="program-rule" key={key}><summary>{label}</summary><p className="preserve">{data.program[key]}</p></details>)}</>;
}
export function ProgramPrescription({ targets, rows, owner, targetAction }: { targets: any[]; rows: RecordRow[]; owner: string; targetAction?: (target: any, index: number) => React.ReactNode }) {
    const exercises = new Map(rows.filter(row => row.kind === 'exercises' && live(row, owner)).map(row => [row.id, row]));
    return <ol className="program-prescriptions">{targets.map((target, index) => <li key={index}>
        <div className="program-target-heading"><strong>{exerciseName(target.nameSnapshot || exercises.get(target.exerciseId)?.data.name)}</strong>{targetAction?.(target,index)}</div>
        {planPrescriptionGroups(target, exercises.get(target.exerciseId), getPreferences().weightUnit).map((group, i) => <p key={i}>{group.count} {c('組', 'sets', 'セット')} × {group.text}</p>)}
        {target.note && <p className="preserve">{target.note}</p>}
    </li>)}</ol>;
}
function ProgramHeaderEditor({ proposal, busy, onSave, onCancel }: { proposal: RecordRow; busy: boolean; onSave: (body: any) => Promise<void>; onCancel: () => void }) {
    const data = proposal.data.after, prefix = React.useId();
    return <form className="program-header-editor" onSubmit={event => {
        event.preventDefault(); const form = new FormData(event.currentTarget);
        void onSave({ revision: proposal.revision, name: String(form.get('name')), startDate: String(form.get('startDate')), note: String(form.get('note')), ...Object.fromEntries(Object.keys(ruleLabels()).map(key => [key, String(form.get(key))])) });
    }}><fieldset disabled={busy}>
        <div className="form-grid"><Field label={c('週期名稱', 'Program name', '周期名')} name="name" value={data.name} required maxLength={160}/><Field label={c('開始日期', 'Start date', '開始日')} name="startDate" type="date" value={data.from} required/></div>
        <label htmlFor={prefix + '-note'}>{c('筆記', 'Notes', 'メモ')}</label><textarea id={prefix + '-note'} name="note" defaultValue={data.note || ''} rows={3}/>
        {Object.entries(ruleLabels()).map(([key, label]) => <div key={key}><label htmlFor={prefix + key}>{label}</label><textarea id={prefix + key} name={key} defaultValue={data.program[key] || ''} rows={3}/></div>)}
        <div className="button-row"><Button onClick={onCancel}>{c('取消', 'Cancel', 'キャンセル')}</Button><Button type="submit" kind="primary">{c('儲存修改', 'Save changes', '変更を保存')}</Button></div>
    </fieldset></form>;
}
export function CoachProgramDraft({ ctx, proposal, rows, busy, onUpdate, onApply }: { ctx: UIContext; proposal: RecordRow; rows: RecordRow[]; busy: boolean; onUpdate: (row: RecordRow) => void; onApply: () => void }) {
    const [selected, setSelected] = React.useState(1), [editing, setEditing] = React.useState(''), [saving, setSaving] = React.useState(false), [error, setError] = React.useState('');
    const active = React.useRef(true), latest = React.useRef(ctx), submitting = React.useRef(false); latest.current = ctx;
    React.useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
    const current = () => active.current && latest.current.user.id === proposal.userId && latest.current.repo === ctx.repo;
    const data = proposal.data.after, program = data.program, week = program.weeks.find((week: any) => week.week === selected);
    const children = new Map(rows.filter(row => row.kind === 'proposals' && live(row, proposal.userId)).map(row => [row.id, row]));
    const incomplete = program.weeks.filter((week: any) => week.complete !== false).length < program.weekCount;
    const revise = async (record: RecordRow, body: any) => {
        if (submitting.current || busy || !current()) return;
        submitting.current = true; setSaving(true); setError('');
        try { const updated: RecordRow = await ctx.api.request('/v1/proposals/' + record.id + '/revise', 'POST', body);
            if (current()) { onUpdate(updated); setEditing(''); void ctx.sync().catch(() => false); }
        } catch (cause: any) { if (current()) setError(cause.message); }
        finally { submitting.current = false; if (current()) setSaving(false); }
    };
    return <section id={'coach-proposal-' + proposal.id} className="panel training-program" aria-label={data.name} tabIndex={-1}>
        <header className="program-heading"><div><h3>{data.name}</h3><p>{program.weekCount} {c('週', 'weeks', '週間')} · {data.from} — {data.to}</p></div>
            <Button kind="small" disabled={busy || saving || !!editing} onClick={() => setEditing('header')}>{c('編輯週期', 'Edit program', '周期を編集')}</Button></header>
        {error && <p role="alert" className="error-box">{error}</p>}
        {editing === 'header' ? <ProgramHeaderEditor proposal={proposal} busy={saving} onSave={body => revise(proposal, body)} onCancel={() => setEditing('')}/> : <ProgramRules data={data}/>}
        <ProgramWeeks program={program} value={selected} onChange={setSelected} disabled={!!editing || saving}/>
        {week ? <div key={week.week} className="program-week"><h4>{c('第 ' + week.week + ' 週', 'Week ' + week.week, week.week + ' 週目')}{week.phase && ' · ' + week.phase}</h4>{week.note && <p className="preserve">{week.note}</p>}
            {week.sessions.map((entry: any) => { const child = children.get(entry.proposalId); if (!child) return null;
                return <details className="program-session" key={entry.proposalId}>
                    <summary>{shiftScheduledDate(data.from, (week.week - 1) * 7 + entry.day - 1)}{entry.slot && ' · ' + entry.slot} · {child.data.after.name}</summary>
                    {editing === child.id ? <CoachPlanDraftEditor proposal={child} rows={rows} busy={saving || busy} onSave={body => revise(child, body)} onCancel={() => setEditing('')}/>
                        : <><ProgramPrescription targets={child.data.afterTargets} rows={[...rows, ...(child.data.newExercises || [])]} owner={proposal.userId}/>{child.data.after.note && <p className="preserve">{child.data.after.note}</p>}
                        <Button kind="small" disabled={busy || saving || !!editing} aria-label={c('修改 ', 'Edit ', '編集 ') + child.data.after.name} onClick={() => setEditing(child.id)}>{c('修改這堂', 'Edit session', 'この回を編集')}</Button></>}
                </details>;
            })}
            {!week.sessions.length && <p>{c('休息週', 'Rest week', '休養週')}</p>}
        </div> : <p>{c('這一週正在編排。', 'This week is being prepared.', 'この週を作成中です。')}</p>}
        <div className="program-save"><span>{incomplete ? c('已完成 ', 'Completed ', '作成済み ') + program.weeks.filter((week: any) => week.complete !== false).length + ' / ' + program.weekCount : ''}</span>
            <Button kind="primary" disabled={busy || saving || !!editing || incomplete} onClick={onApply}>{busy ? c('儲存中…', 'Saving…', '保存中…') : c('儲存完整週期', 'Save entire program', '周期全体を保存')}</Button></div>
    </section>;
}

type SavedProgramProps = {
    ctx: UIContext; cycle: RecordRow;
    onEdit: (plan: RecordRow, version: RecordRow) => void;
    onStart: (plan: RecordRow) => void;
    onEditProgram: () => void; onDeleteProgram: () => void;
    onDeleteSession: (plan: RecordRow) => void;
    onAdd: (week: number) => void; onTemplate: (week: number) => void; hasTemplates: boolean;
};
export function TrainingPrograms({ ctx, cycle, onEdit, onStart, onEditProgram, onDeleteProgram, onDeleteSession, onAdd, onTemplate, hasTemplates }: SavedProgramProps) {
    const [selected, setSelected] = React.useState(1), data = cycle.data, program = programAtScheduledDates(ctx.rows, cycle);
    const drafts = usePlanDrafts(ctx, program.weeks.flatMap((week: any) => [...week.sessions.map((entry: any) => entry.planId), `program:${cycle.id}:${week.week}:new`]));
    const draftWeeks = new Set<number>(program.weeks.filter((week: any) => drafts.has(`program:${cycle.id}:${week.week}:new`) || week.sessions.some((entry: any) => drafts.has(entry.planId))).map((week: any) => week.week));
    const mounted = React.useRef(true), latest = React.useRef(ctx); latest.current = ctx;
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const active = () => mounted.current && latest.current.user.id === cycle.userId && latest.current.repo === ctx.repo;
    const weekNumber = Math.min(selected, programWeekCount(program));
    const week = program.weeks.find((week: any) => week.week === weekNumber) || { week: weekNumber, sessions: [] };
    const rows = new Map(ctx.rows.filter(row => live(row, ctx.user.id)).map(row => [row.id, row]));
    const latestVersions = new Map<string, RecordRow>();
    for (const row of rows.values()) if (row.kind === 'plan_versions' && (!latestVersions.has(row.data.planId) || row.data.version > latestVersions.get(row.data.planId)!.data.version)) latestVersions.set(row.data.planId, row);
    const count = program.weeks.reduce((sum: number, week: any) => sum + week.sessions.length, 0);
    return <section className="training-program panel">
        <header className="program-heading"><div className="program-identity"><details className="program-title"><summary><h2>{data.name}</h2></summary></details><p>{program.weekCount ? program.weekCount + ' ' + c('週', 'weeks', '週間') + ' · ' : ''}{count} {c('堂', 'sessions', '回')}{data.from && <> · {data.from}{data.to && ' — ' + data.to}</>}</p></div>
            <div className="button-row">{(data.note || Object.keys(ruleLabels()).some(key => program[key])) && <Button kind="text small" onClick={() => ctx.modal(c('課表筆記', 'Program notes', 'プログラムのメモ'), <div className="program-notes"><ProgramRules data={data}/></div>)}>{c('筆記', 'Notes', 'メモ')}</Button>}<Button kind="small" aria-label={c('編輯課表', 'Edit program', 'プログラムを編集')} onClick={onEditProgram}>{c('編輯', 'Edit', '編集')}</Button><Button kind="danger small" aria-label={c('刪除課表', 'Delete program', 'プログラムを削除')} onClick={onDeleteProgram}>{c('刪除', 'Delete', '削除')}</Button></div>
        </header>

        <div key={week.week} className="program-week">
            <header className="program-week-heading">{(program.weekCount || programWeekCount(program) > 1) && <ProgramWeeks program={program} value={weekNumber} onChange={setSelected} draftWeeks={draftWeeks}/>}<span className="sr-only">{(program.weekCount || programWeekCount(program) > 1) && <h3>{c('第 ' + week.week + ' 週', 'Week ' + week.week, week.week + ' 週目')}{week.phase && ' · ' + week.phase}</h3>}</span>
                <div className="button-row"><Button kind="small" disabled={!hasTemplates} onClick={() => onTemplate(week.week)}>{c('加入單日模板', 'Add day template', '1日テンプレートを追加')}</Button><Button kind="primary small" onClick={() => onAdd(week.week)}>{drafts.has(`program:${cycle.id}:${week.week}:new`) ? c('續寫草稿', 'Resume draft', '下書きを続ける') : c('新增一堂', 'Add session', 'セッションを追加')}</Button></div>
            </header>
            {week.note && <p className="preserve">{week.note}</p>}
            {week.sessions.map((entry: any) => {
                const plan = rows.get(entry.planId), scheduled = plan?.data.schedule?.find((item: any) => item.id === entry.scheduleId), version = scheduled ? rows.get(scheduled.planVersionId) : latestVersions.get(entry.planId) || rows.get(entry.planVersionId);
                if (!plan || !version) return null;
                const date = scheduled?.date || (data.from ? shiftScheduledDate(data.from, (week.week - 1) * 7 + entry.day - 1) : c('第 ' + entry.day + ' 天', 'Day ' + entry.day, entry.day + ' 日目'));
                return <details className="program-session" key={entry.planId}><summary><time className="program-session-date" dateTime={date}>{date}</time><strong>{plan.data.name}{drafts.has(plan.id) && <Button kind="text small program-draft-resume" aria-label={c('續寫草稿：', 'Resume draft: ', '下書きを続ける：') + plan.data.name} onClick={(event: React.MouseEvent<HTMLButtonElement>) => { event.preventDefault(); event.stopPropagation(); onEdit(plan, latestVersions.get(plan.id) || version); }}>{c('續寫草稿', 'Resume draft', '下書きを続ける')}</Button>}{entry.slot && <small>{entry.slot}</small>}</strong></summary>
                    <div className="button-row program-session-actions">{scheduled?.status === 'applied' ? <a className="btn primary small" href={'#/train?session=' + scheduled.sessionId}>{c('查看訓練', 'View workout', 'トレーニングを表示')}</a> : <Button kind="primary small" onClick={() => scheduled ? ctx.modal(c('開始訓練', 'Start workout', 'トレーニングを開始'), <StartScheduledForm ctx={ctx} item={{ plan, version, entry: scheduled }} active={active}/>) : onStart(plan)}>{c('開始訓練', 'Start workout', 'トレーニングを開始')}</Button>}{version.data.note && <Button kind="text small" onClick={() => ctx.modal(c('課程筆記', 'Session notes', 'セッションのメモ'), <div className="program-notes"><h3>{plan.data.name}</h3><p className="preserve">{version.data.note}</p></div>)}>{c('筆記', 'Notes', 'メモ')}</Button>}{!drafts.has(plan.id) && <Button kind="text icon small" aria-label={c('編輯課表', 'Edit plan', 'プランを編集')} title={c('編輯課表', 'Edit plan', 'プランを編集')} onClick={() => onEdit(plan, latestVersions.get(plan.id) || version)}><Icon name="edit" size={18}/></Button>}<Button kind="text icon small" aria-label={c('刪除這一堂', 'Delete session', 'セッションを削除')} title={c('刪除這一堂', 'Delete session', 'セッションを削除')} onClick={() => onDeleteSession(plan)}><Icon name="trash" size={18}/></Button></div>
                    <ProgramPrescription targets={version.data.targets} rows={ctx.rows} owner={ctx.user.id}/>
                </details>;
            })}
            {!week.sessions.length && <p className="program-week-empty">{c('這一週尚無課程', 'No sessions this week', 'この週のセッションはありません')}</p>}
        </div>
    </section>;
}
