import { exerciseName, exerciseSearchNames } from '../lib/exercise-names.ts';
import * as React from 'react';
import { usePlanDrafts } from '../lib/plan-drafts.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from '../lib/context.ts';
import { records } from '../lib/context.ts';
import { programAtScheduledDates, savedPrograms, singleDayPlans } from '../lib/program-library.ts';
import { getPreferences } from '../lib/preferences.ts';
import { shiftScheduledDate } from '../../../../packages/domain/plan-schedule.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { t } from '../lib/i18n.ts';
import { planPrescriptionGroups } from '../lib/plan-summary.ts';
import { Button, Icon } from '../components/ui.tsx';
import { SharePlanButton } from '../components/ShareContent.tsx';
import './PlanLibrary.css';

type Props = {
    ctx: UIContext;
    onEdit: (plan: RecordRow, version?: RecordRow) => void;
    onStart: (plan: RecordRow) => void;
    onCopy: (plan: RecordRow) => void;
    onDelete: (plan: RecordRow) => void;
};

function closeLibraryMenu(event: React.KeyboardEvent<HTMLDetailsElement>) {
    if (event.key !== 'Escape') return;
    event.preventDefault(); event.stopPropagation();
    event.currentTarget.open = false;
    event.currentTarget.querySelector('summary')?.focus();
}

function positionLibraryMenu(event: React.SyntheticEvent<HTMLDetailsElement>) {
    const details = event.currentTarget, menu = details.querySelector<HTMLDivElement>(':scope > div'), trigger = details.querySelector('summary');
    if (!details.open || !menu || !trigger) return;
    const bounds = trigger.getBoundingClientRect(), navigation = document.querySelector('.mobile-nav')?.getBoundingClientRect();
    const bottom = navigation?.height ? Math.min(window.innerHeight, navigation.top) : window.innerHeight;
    const below = bottom - bounds.bottom - 12, above = bounds.top - 12;
    const upward = below < menu.scrollHeight && above > below;
    details.dataset.side = upward ? 'up' : 'down';
    menu.style.maxBlockSize = Math.max(44, upward ? above : below) + 'px';
}

export function PlanLibrary({ ctx, onEdit, onStart, onCopy, onDelete }: Props) {
    const [query, setQuery] = React.useState('');
    const [sort, setSort] = React.useState('updated');
    const plans = singleDayPlans(ctx.rows, ctx.user.id);
    const drafts = usePlanDrafts(ctx, plans.map(plan => plan.id));
    const latest = React.useMemo(() => {
        const result = new Map<string, RecordRow>();
        for (const version of records(ctx, 'plan_versions')) {
            const previous = result.get(version.data.planId);
            if (!previous || Number(version.data.version) > Number(previous.data.version)) result.set(version.data.planId, version);
        }
        return result;
    }, [ctx.rows]);
    const exercises = React.useMemo(() => new Map(records(ctx, 'exercises').map(exercise => [exercise.id, exercise])), [ctx.rows]);
    const search = query.trim().toLocaleLowerCase();
    const filtered = plans.filter(plan => {
        const targets = latest.get(plan.id)?.data.targets || [];
        return [plan.data.name, ...targets.flatMap((target: any) => {
            const exercise = exercises.get(target.exerciseId);
            return [target.nameSnapshot, exercise?.data.name, ...(Array.isArray(exercise?.data.aliases) ? exercise.data.aliases : [])].flatMap(exerciseSearchNames);
        })].filter(Boolean).join(' ').toLocaleLowerCase().includes(search);
    }).sort((a, b) => sort === 'name'
        ? a.data.name.localeCompare(b.data.name)
        : b.updatedAt.localeCompare(a.updatedAt) || a.data.name.localeCompare(b.data.name));
    const weightUnit = getPreferences().weightUnit;
    function exerciseLine(target: any, index: number) {
        const groups = planPrescriptionGroups(target, exercises.get(target.exerciseId), weightUnit);
        const groupText = (group: typeof groups[number]) => c(group.count + ' 組', group.count + ' sets', group.count + ' セット') + ' × ' + group.text;
        return <li className="plan-library-exercise" key={index}>
            <span className="plan-library-exercise-name"><span className="plan-library-position">{index + 1}</span><strong>{exerciseName(target.nameSnapshot) || exerciseName(exercises.get(target.exerciseId)?.data.name)}</strong></span>
            {groups.length > 1 ? <details className="plan-library-prescriptions">
                <summary>{c('逐組設定', 'Individual sets', 'セット別の設定')}<span>{groups.slice(0, 2).map(groupText).join(' / ')}{groups.length > 2 ? ' …' : ''}</span></summary>
                <ol>{groups.map((group, i) => <li key={i}>{groupText(group)}</li>)}</ol>
            </details> : <span className="plan-library-prescription">{groups[0] ? groupText(groups[0]) : '—'}</span>}
        </li>;
    }
    return <section className="plan-library" aria-label={c('課表清單', 'Plan library', 'プラン一覧')}>
        <search className="plan-library-toolbar" aria-label={c('搜尋課表', 'Search plans', 'プランを検索')}>
            <label className="plan-library-search"><Icon name="search"/><input type="search" aria-label={c('搜尋課表', 'Search plans', 'プランを検索')} placeholder={c('搜尋課表或動作', 'Search plans or exercises', 'プランや種目を検索')} value={query} onChange={event => setQuery(event.target.value)}/></label>
            <label className="plan-library-sort"><select aria-label={c('課表排序', 'Sort plans', 'プランの並び順')} value={sort} onChange={event => setSort(event.target.value)}><option value="updated">{c('最近更新', 'Recently updated', '更新順')}</option><option value="name">{c('名稱', 'Name', '名前')}</option></select></label>
            <span className="plan-library-count" role="status">{search ? filtered.length + ' / ' + plans.length : plans.length} {c('份課表', 'plans', 'プラン')}</span>
        </search>
        {!filtered.length && <div className="plan-library-no-results"><p>{c('找不到符合的課表', 'No matching plans', '一致するプランはありません')}</p><Button onClick={() => setQuery('')}>{c('清除搜尋', 'Clear search', '検索を解除')}</Button></div>}
        <div className="plan-library-list">{filtered.map(plan => {
            const version = latest.get(plan.id), targets: any[] = version?.data.targets || [];
            const count = targets.reduce((total, target) => total + (Number(target.setCount) || 0), 0);
            return <article className="plan-library-card" key={plan.id} aria-label={plan.data.name}>
                <header className="plan-library-card-heading">
                    <div className="plan-library-title"><h2>{plan.data.name}</h2><p>{targets.length} {t('個動作')} · {count} {c('組', 'sets', 'セット')}</p></div>
                    <div className="plan-library-primary-actions"><Button onClick={() => onEdit(plan, version)}>{drafts.has(plan.id) ? c('續寫草稿', 'Resume draft', '下書きを続ける') : t('編輯')}</Button><Button kind="primary" disabled={!version} onClick={() => onStart(plan)}><Icon name="train" size={18}/>{t('開始訓練')}</Button><details className="plan-library-menu" onToggle={positionLibraryMenu} onKeyDown={closeLibraryMenu}><summary aria-label={t('更多操作')} title={t('更多操作')}><Icon name="more" size={20}/></summary><div onClick={event => { if ((event.target as HTMLElement).closest('button')) event.currentTarget.closest('details')!.open = false; }}><Button kind="small" onClick={() => onCopy(plan)}>{t('複製')}</Button>{version && <SharePlanButton ctx={ctx} plan={plan} version={version}/>}<Button kind="danger small" onClick={() => onDelete(plan)}>{t('刪除')}</Button></div></details></div>
                </header>
                <ol className="plan-library-exercises">{targets.slice(0, 3).map(exerciseLine)}</ol>
                {targets.length > 3 && <details className="plan-library-remaining"><summary>{c('查看其餘 ' + (targets.length - 3) + ' 個動作', 'Show ' + (targets.length - 3) + ' more exercises', '残りの ' + (targets.length - 3) + ' 種目を表示')}</summary><ol className="plan-library-exercises" start={4}>{targets.slice(3).map((target, i) => exerciseLine(target, i + 3))}</ol></details>}
                {(plan.data.from || plan.data.note) && <footer className="plan-library-card-footer"><div className="plan-library-secondary-info">{plan.data.from && <span>{plan.data.from} — {plan.data.to}</span>}{plan.data.note && <details className="plan-library-note"><summary>{t('課表筆記')}</summary><p className="preserve">{plan.data.note}</p></details>}</div>
                    
                </footer>}
            </article>;
        })}</div>
    </section>;
}


function programDates(from: string, to?: string) {
    const formatter = new Intl.DateTimeFormat(getPreferences().locale, {year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
    const start = new Date(from + 'T00:00:00Z');
    return to ? formatter.formatRange(start, new Date(to + 'T00:00:00Z')) : formatter.format(start);
}

export function ProgramLibrary({ ctx, onOpen, onEdit, onDelete, onResume }: { ctx: UIContext; onOpen: (program: RecordRow) => void; onEdit: (program: RecordRow) => void; onDelete: (program: RecordRow) => void; onResume: (plan: RecordRow, version?: RecordRow) => void }) {
    const [query, setQuery] = React.useState('');
    const programs = savedPrograms(ctx.rows, ctx.user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const drafts = usePlanDrafts(ctx, programs.flatMap(row => (row.data.program.weeks || []).flatMap((week: any) => [...week.sessions.map((entry: any) => entry.planId), `program:${row.id}:${week.week}:new`])));
    const plans = new Map(records(ctx, 'plans').map(plan => [plan.id, plan]));
    const versions = records(ctx, 'plan_versions');
    const search = query.trim().toLocaleLowerCase();
    const shown = programs.filter(row => row.data.name.toLocaleLowerCase().includes(search));
    return <section className="plan-library program-library" aria-label={c('課表庫', 'Program library', 'プログラム一覧')}>
        {programs.length > 1 && <search className="plan-library-toolbar"><label className="plan-library-search"><Icon name="search"/><input type="search" aria-label={c('搜尋課表', 'Search programs', 'プログラムを検索')} placeholder={c('搜尋課表', 'Search programs', 'プログラムを検索')} value={query} onChange={event => setQuery(event.target.value)}/></label></search>}
        <div className="plan-library-list">{shown.map(row => {
            const program = programAtScheduledDates(ctx.rows, row);
            const pending = (program.weeks || []).flatMap((week: any) => week.sessions.filter((entry: any) => drafts.has(entry.planId))).map((entry: any) => plans.get(entry.planId)).filter(Boolean) as RecordRow[];
            const pendingNew = (program.weeks || []).filter((week: any) => drafts.has(`program:${row.id}:${week.week}:new`)).length;
            const sessions = (program.weeks || []).reduce((sum: number, week: any) => sum + week.sessions.length, 0);
            const previewWeek = (program.weeks || []).find((week: any) => week.sessions.some((entry: any) => drafts.has(entry.planId))) || (program.weeks || []).find((week: any) => week.sessions.length);
            return <article className="plan-library-card program-library-card" data-pending={pending.length + pendingNew > 0 || undefined} key={row.id} aria-label={row.data.name}>
                <header className="plan-library-card-heading">
                    <div className="plan-library-title"><h2><a href={'#/plans?program=' + row.id} onClick={event => { event.preventDefault(); onOpen(row); }}>{row.data.name}</a></h2><p><span className="program-duration">{program.weekCount ? program.weekCount + ' ' + c('週', 'weeks', '週間') + ' · ' : ''}{sessions} {c('堂', sessions === 1 ? 'session' : 'sessions', '回')}</span>{row.data.from && <span className="program-dates">{programDates(row.data.from,row.data.to)}</span>}</p></div>
                    <details className="plan-library-menu" onToggle={positionLibraryMenu} onKeyDown={closeLibraryMenu}><summary aria-label={t('更多操作')} title={t('更多操作')}><Icon name="more" size={20}/></summary><div><Button onClick={(event: React.MouseEvent<HTMLButtonElement>) => { event.currentTarget.closest('details')!.open = false; onEdit(row); }}>{t('編輯')}</Button><Button kind="danger small" onClick={(event: React.MouseEvent<HTMLButtonElement>) => { event.currentTarget.closest('details')!.open = false; onDelete(row); }}>{t('刪除')}</Button></div></details>
                </header>
                {pending.length + pendingNew > 0 && previewWeek && <div className="program-week-preview"><span>{c('第 '+previewWeek.week+' 週','Week '+previewWeek.week,previewWeek.week+' 週目')}</span><ol>{previewWeek.sessions.slice().sort((a:any,b:any)=>a.day-b.day).map((entry:any)=>{
                    const child=plans.get(entry.planId);
                    if(!child)return null;
                    const scheduled=child.data.schedule?.find((item:any)=>item.id===entry.scheduleId);
                    const day=scheduled?.date||(row.data.from?shiftScheduledDate(row.data.from,(previewWeek.week-1)*7+entry.day-1):'');
                    return <li key={entry.planId}><time dateTime={day||undefined}>{day?programDates(day):c('第 '+entry.day+' 天','Day '+entry.day,entry.day+' 日目')}</time><strong>{drafts.get(entry.planId) || child.data.name}</strong>{drafts.has(entry.planId)&&<span className="program-preview-draft">{c('草稿','Draft','下書き')}</span>}</li>;
                })}</ol></div>}
                {pending.length + pendingNew > 0 && <div className="program-pending">
                    {pending.map(plan => <button key={plan.id} type="button" onClick={() => onResume(plan, versions.filter(version => version.data.planId === plan.id).sort((a,b) => Number(b.data.version) - Number(a.data.version))[0])}><span><small>{c('續寫草稿', 'Resume draft', '下書きを続ける')}</small><strong>{drafts.get(plan.id) || plan.data.name}</strong></span><Icon name="arrow" size={18}/></button>)}
                    {pendingNew > 0 && <button type="button" onClick={() => onOpen(row)}>{c('續寫新增的訓練日', 'Continue new session', '新しいセッションを続ける')}<Icon name="arrow" size={18}/></button>}
                </div>}
            </article>;
        })}</div>
        {!shown.length && search && <p className="plan-library-no-results">{c('找不到符合的課表', 'No matching programs', '一致するプログラムはありません')}</p>}
    </section>;
}

import '../components/DailyDesk.css';

import '../components/EverydayState.css';
