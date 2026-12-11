import { coachText as c } from '../lib/coach-copy.ts';
import { exerciseName } from '../lib/exercise-names.ts';
import * as React from 'react';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { buildAthleteProgress, buildSessionProgress, athleteProfile, strengthCalculation } from '../../../../packages/domain/athlete-progress.ts';
import { buildExerciseAnalysis, type ExerciseAnalysisMetric } from '../../../../packages/domain/exercise-analysis.ts';
import { athleteGoals, athleteOwnedRows, daysToMeet } from '../../../../packages/domain/athlete-goals.ts';
import { latestPreference } from '../../../../packages/domain/preferences.ts';
import type { UIContext } from '../lib/context.ts';
import { getPreferences, today, measurement, number } from '../lib/preferences.ts';
import { Button, Icon } from './ui.tsx';
import { AthleteProfileForm } from './AthleteProfile.tsx';
import { StrengthCalculationControls } from './StrengthControls.tsx';
import { exerciseAnalysisUrl, formatStrengthMetric, strengthMetricLabel, strengthMetricValue, strengthMetricUnit, type StrengthRange } from '../lib/strength-view.ts';
import { mergeScopeRows, useScopedRows } from '../lib/scoped-records.ts';
import { t } from '../lib/i18n.ts';
import { dayMove } from '../lib/api.ts';
import './AthleteProgress.css';
import '../pages/ExerciseInsights.css';

const copy = (zh: string, en: string) => getPreferences().locale === 'zh-TW' ? zh : en;
const liftLabel = (lift: string) => lift === 'squat' ? copy('深蹲', 'Squat') : lift === 'bench' ? copy('臥推', 'Bench press') : copy('硬舉', 'Deadlift');
const weight = (value: number | null | undefined) => { if (value == null) return '—'; const v = measurement(value, 'kg'); return `${number(v.value, 1)} ${v.unit}`; };
function exerciseVariant(lift: string, name: string | null) {
    if (!name) return null;
    const key = name.trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (lift === 'squat' && ['barbellsquat', 'squat', '深蹲', '槓鈴深蹲'].includes(key)) return null;
    if (lift === 'bench' && ['benchpress', 'bench', '臥推', '槓鈴臥推'].includes(key)) return null;
    if (lift === 'deadlift') {
        if (['deadlift', '硬舉'].includes(key)) return null;
        if (['sumodeadlift', '相撲硬舉'].includes(key)) return exerciseName('Sumo Deadlift');
        if (['conventionaldeadlift', '傳統硬舉'].includes(key)) return exerciseName('Conventional Deadlift');
    }
    return exerciseName(name);
}
function change(value: number | null | undefined, unit: 'kg' | 'GL' = 'kg') {
    if (value == null) return '';
    if (Math.abs(value) < 0.000001) return copy('與前期相同', 'Same as the previous period');
    const amount = unit === 'kg' ? weight(Math.abs(value)) : `${number(Math.abs(value), 2)} GL`;
    return `${value > 0 ? '+' : '−'}${amount} ${copy('較前期', 'vs previous period')}`;
}
function RecordButton({ ctx, sessionId, label }: { ctx: UIContext; sessionId: string; label?: string }) {
    return <Button kind="text small" onClick={() => ctx.goto('/journal?session=' + encodeURIComponent(sessionId))}>{label || copy('查看紀錄', 'View record')}</Button>;
}

function recentChange(metric: ExerciseAnalysisMetric, current: number, previous: number) {
    const delta = strengthMetricValue(metric, current)! - strengthMetricValue(metric, previous)!;
    if (Math.abs(delta) < .05) return copy('與前次相同', 'Same as previous');
    return (delta > 0 ? '+' : '−') + number(Math.abs(delta), 1) + ' ' + strengthMetricUnit(metric) + ' ' + copy('較前次', 'since previous');
}

export function RecentExerciseProgress({ ctx }: { ctx: UIContext }) {
    const to = today(), from = dayMove(to, -182);
    const calculation = strengthCalculation(athleteProfile(ctx.rows, ctx.user.id));
    const analysis = React.useMemo(() => buildExerciseAnalysis(ctx.rows, ctx.user.id, { from, to, formula: calculation.oneRmFormula }), [ctx.rows, ctx.user.id, from, to, calculation.oneRmFormula]);
    const items = analysis.exercises.flatMap(exercise => {
        const latest = exercise.sessions[0];
        if (!latest) return [];
        const options: ExerciseAnalysisMetric[] = [calculation.strengthMetric, 'max_reps', 'max_time', 'total_distance'];
        const metric = options.find(key => latest.metrics[key] !== null);
        if (!metric) return [];
        const bestSets = latest.sets.filter(set => set.status === 'completed' && set.setKind !== 'warmup' && (metric === 'estimated_1rm' ? set.estimated1rmKg === latest.metrics[metric] : metric === 'max_weight' && set.weightMode !== 'asymmetric_pair' && set.weightKg === latest.metrics[metric]));
        const perHand = bestSets.length > 0 && bestSets.every(set => set.weightMode === 'per_hand');
        const metricUnit = strengthMetricUnit(metric) + (perHand ? c('/單手', '/hand', '/片手') : '');
        return [{ exercise, latest, metric, metricUnit, previous: exercise.sessions[1]?.metrics[metric] }];
    }).slice(0, 3);
    if (!items.length) return null;
    return <section className="overview-strength" data-exercise-progress>
        <div className="section-heading"><h2>{copy('動作進展', 'Exercise progress')}</h2><Button kind="text small" onClick={() => ctx.goto('/insights?view=exercises')}>{copy('查看全部', 'View all')} →</Button></div>
        <div className="overview-lifts overview-exercise-progress">{items.map(({ exercise, latest, metric, metricUnit, previous }) => <button key={exercise.exerciseId} onClick={() => ctx.goto(exerciseAnalysisUrl(exercise.exerciseId, { from, to, period: '183' }))}>
            <span className="progress-exercise">{exerciseName(exercise.name)}</span><strong className="progress-value">{number(strengthMetricValue(metric, latest.metrics[metric])!, 1)}<small>{metricUnit}</small></strong>
            <span className="progress-context"><small>{metric === 'estimated_1rm' ? c('本次最高 1RM · 次數', 'Session best 1RM · reps', '今回最高 1RM · 回数') + ' · ' + (calculation.oneRmFormula === 'epley' ? 'Epley' : 'Brzycki') : strengthMetricLabel(metric)}</small>
            {previous != null && <small title={copy('前次', 'Previous') + ' ' + formatStrengthMetric(metric, previous)}>{recentChange(metric, latest.metrics[metric]!, previous)}</small>}
            <time dateTime={latest.date} title={latest.date}>{new Intl.DateTimeFormat(getPreferences().locale, { month: 'short', day: 'numeric', ...(latest.date.slice(0, 4) === to.slice(0, 4) ? {} : { year: 'numeric' as const }) }).format(new Date(latest.date + 'T12:00:00'))}</time></span>
        </button>)}</div>
    </section>;
}

export function AthleteProgress({ ctx, range, compact = false }: { ctx: UIContext; range?: StrengthRange; compact?: boolean }) {
    return <AthleteProgressScope key={ctx.user.id + ':' + (ctx.privacyGeneration ?? 0)} ctx={ctx} range={range} compact={compact}/>;
}
function AthleteProgressScope({ ctx, range, compact }: { ctx: UIContext; range?: StrengthRange; compact?: boolean }) {
    const heading = React.useId();
    const to = range?.to || today();
    const profileRow = latestPreference(athleteOwnedRows(ctx.rows, ctx.user.id, 'preferences'), 'athlete_profile');
    const result = React.useMemo(() => buildAthleteProgress(ctx.rows, ctx.user.id, { to, windowDays: range?.windowDays || 183, profile: { equipment: 'classic', ...profileRow?.data } }), [ctx.rows, ctx.user.id, to, range?.windowDays, profileRow]);
    const configured = !!profileRow?.data.equipment, training = result.training;
    const estimated = result.strengthMetric === 'estimated_1rm';
    const shownRange = range || { from: result.from, to, period: '183' };
    const goals = athleteGoals(ctx.rows, ctx.user.id).filter(row => row.data.status !== 'completed').sort((a, b) => (a.data.targetDate || a.data.date).localeCompare(b.data.targetDate || b.data.date));
    const goal = goals.find(row => (row.data.targetDate || row.data.date) >= to) || goals.at(-1);
    const remainingDays = goal ? daysToMeet(goal.data.targetDate || goal.data.date, to) : null;
    const target = goal?.data.totalTargetKg ?? goal?.data.target;
    if (compact) {
        if (!result.lifts.some(item => item.current)) return null;
        return <section className="overview-strength" data-athlete-progress>
            <div className="section-heading"><h2>{copy('三項力量', 'Powerlifting')}</h2><Button kind="text small" onClick={() => ctx.goto('/insights?view=powerlifting')}>{estimated ? copy('次數估算 1RM', 'Rep-based 1RM') : copy('最重一組', 'Heaviest set')} →</Button></div>
            <div className="overview-lifts">{result.lifts.map(item => <button key={item.lift} onClick={() => ctx.goto(item.exerciseId ? exerciseAnalysisUrl(item.exerciseId, shownRange) : '/insights?view=powerlifting')}>
                <span>{liftLabel(item.lift)}</span><strong>{item.current ? number(measurement(item.current.valueKg, 'kg').value, 1) : '—'}<small>{item.current ? measurement(item.current.valueKg, 'kg').unit : ''}</small></strong>
                {item.current && <time>{item.current.date.slice(5)}</time>}
            </button>)}</div>
            {training.totalKg != null && <div className="overview-lift-total">
                <div className="overview-strength-score"><span>{estimated ? copy('估算合計', 'Estimated total') : copy('合計', 'Total')}</span><strong>{weight(training.totalKg)}</strong></div>
                <div className="overview-strength-score" data-overview-gl><span>{estimated ? copy('估算 GL Points', 'Estimated GL Points') : 'GL Points'}</span>{training.glPoints != null ? <strong>{number(training.glPoints, 2)}</strong> : !result.profile.sexClass || !result.profile.glVersion ? <Button kind="text small" onClick={() => ctx.modal(copy('組別設定', 'Division settings'), <AthleteProfileForm ctx={ctx} done={ctx.close}/>)}>{copy('設定組別', 'Set division')}</Button> : !training.bodyweight ? <Button kind="text small" onClick={() => ctx.goto('/body/measurements')}>{copy('記錄體重', 'Record bodyweight')}</Button> : <strong>—</strong>}</div>
                {training.deltaKg != null && <small>{change(training.deltaKg)}</small>}
            </div>}
        </section>;
    }
    return <section className="athlete-progress panel" aria-labelledby={heading} data-athlete-progress>
        <header className="athlete-progress-heading"><div><h2 id={heading}>{copy('你的力量進度', 'Your strength progress')}</h2><p className="small muted">{result.from} — {result.to}</p></div><Button kind="text small athlete-profile-action" aria-label={configured ? copy('調整三項與組別', 'Edit lifts and division') : copy('設定三項與組別', 'Set lifts and division')} title={configured ? copy('調整三項與組別', 'Edit lifts and division') : copy('設定三項與組別', 'Set lifts and division')} onClick={() => ctx.modal(copy('三項與組別', 'Lifts and division'), <AthleteProfileForm ctx={ctx} done={ctx.close}/>)}><Icon name="settings" size={20}/></Button></header>
        <>
            <StrengthCalculationControls ctx={ctx}/><>
                <div className="athlete-score-grid">
                    <div className="athlete-score"><span>{estimated ? copy('估算合計', 'Estimated total') : copy('最重組合計', 'Heaviest sets total')}</span><strong>{weight(training.totalKg)}</strong>{training.deltaKg != null && <small className={training.deltaKg > 0 ? 'athlete-improved' : ''}>{change(training.deltaKg)}</small>}</div>
                    <div className="athlete-score"><span>{estimated ? copy('估算 GL', 'Estimated GL') : 'GL Points'}</span>{training.glPoints == null && !training.bodyweight && training.totalKg != null ? <Button kind="text small" onClick={() => ctx.goto('/body/measurements')}>{copy('記錄體重', 'Record bodyweight')}</Button> : <strong>{training.glPoints == null ? '—' : number(training.glPoints, 2)}<small>{training.glPoints == null ? '' : ' GL'}</small></strong>}{training.glDelta != null && <small className={training.glDelta > 0 ? 'athlete-improved' : ''}>{change(training.glDelta, 'GL')}</small>}</div>
                </div>
                <div className="athlete-lift-grid">{result.lifts.map(item => <article className="athlete-lift" key={item.lift}>
                    <h3>{item.exerciseId ? <button className="strength-text-link" onClick={() => ctx.goto(exerciseAnalysisUrl(item.exerciseId!, shownRange))}>{liftLabel(item.lift)}</button> : liftLabel(item.lift)}</h3>{exerciseVariant(item.lift, exerciseName(item.exerciseName)) && <p className="small muted">{exerciseVariant(item.lift, exerciseName(item.exerciseName))}</p>}
                    <strong className="athlete-lift-value">{weight(item.current?.valueKg)}</strong><span className="small muted">{estimated ? copy('次數估算 1RM', 'Rep-based 1RM') : copy('最重一組', 'Heaviest set')}</span>
                    {item.deltaKg != null && <p className={item.deltaKg > 0 ? 'athlete-improved small' : 'small muted'}>{change(item.deltaKg)}</p>}
                    {item.current && <><p className="small">{weight(item.current.weightKg)} × {item.current.reps} · {item.current.date}</p><RecordButton ctx={ctx} sessionId={item.current.sessionId}/></>}
                    {item.previous && <details><summary>{copy('前期基準', 'Previous baseline')}</summary><p className="small">{weight(item.previous.valueKg)} · {weight(item.previous.weightKg)} × {item.previous.reps} · {item.previous.date}</p><RecordButton ctx={ctx} sessionId={item.previous.sessionId}/></details>}
                </article>)}</div>

            </>
            {result.competition && <div className="athlete-meet-result"><div><h3>{copy('最近比賽成績', 'Latest meet result')}</h3><p className="small muted">{result.competition.date} · {result.competition.name}</p></div><strong>{weight(result.competition.totalKg)}{result.competition.glPoints != null ? ` · ${number(result.competition.glPoints, 2)} GL` : ''}</strong><RecordButton ctx={ctx} sessionId={result.competition.sessionId}/></div>}
            <div className="athlete-next-goal">{goal ? <><div className="athlete-progress-heading"><div><h3>{goal.data.name}</h3><p className="small muted">{goal.data.targetDate || goal.data.date}{remainingDays != null ? ` · ${remainingDays > 0 ? copy(`距比賽 ${remainingDays} 天`, `${remainingDays} days to meet`) : remainingDays === 0 ? copy('比賽日', 'Meet day') : copy('更新下一場比賽目標', 'Update your next meet goal')}` : ''}</p></div><Button kind="text small" onClick={() => ctx.goto('/plans')}>{copy('管理目標', 'Manage goals')}</Button></div>{typeof target === 'number' && target > 0 && <><p>{copy('合計目標', 'Total target')} <strong>{weight(target)}</strong>{training.totalKg != null && <span> · {copy('目前', 'Current')} {weight(training.totalKg)}</span>}</p>{training.totalKg != null && <progress aria-label={copy('三項合計對比比賽目標', 'Lift total against meet target')} max={target} value={Math.min(target, Math.max(0, training.totalKg))}/>}</>}{typeof goal.data.glTarget === 'number' && goal.data.glTarget > 0 && <p>{copy('GL 目標', 'GL target')} <strong>{number(goal.data.glTarget, 2)}</strong>{training.glPoints != null && <span> · {copy('目前', 'Current')} {number(training.glPoints, 2)} GL</span>}</p>}</> : <div className="athlete-progress-heading"><Button onClick={() => ctx.goto('/plans')}>{copy('建立比賽目標', 'Create meet goal')}</Button></div>}</div>
        </>
    </section>;
}

export function WorkoutProgress({ ctx, session, compact = false }: { ctx: UIContext; session: RecordRow; compact?: boolean }) {
    const heading = React.useId();
    const completed = session.data.status === 'completed', scoped = !!ctx.repo?.readScopedView;
    const exerciseIds = React.useMemo(() => scoped && completed ? [...new Set(ctx.rows.flatMap(row => row.kind === 'sets' && row.userId === ctx.user.id && !row.deletedAt && row.data.sessionId === session.id && row.data.status === 'completed' ? [String(row.data.exerciseId)] : []))].sort() : [], [scoped, completed, ctx.rows, ctx.user.id, session.id]);
    const history = useScopedRows(scoped ? ctx : undefined, completed && exerciseIds.length ? [{ kinds: ['sessions'], exerciseIds, to: session.data.date, includeSessionChildren: true }] : undefined);
    const progress = React.useMemo(() => completed && (!scoped || history.rows) ? buildSessionProgress(history.rows ? mergeScopeRows(history.rows, ctx.rows) : ctx.rows, ctx.user.id, session.id) : null, [ctx.rows, ctx.user.id, session.id, completed, scoped, history.rows]);
    if (history.failed) return <p className="error-box" role="alert">{t('訓練紀錄暫時無法讀取')} <Button kind="text small" onClick={history.retry}>{t('重試')}</Button></p>;
    if (!progress?.completedSets) return null;
    const highlights = progress.evidence.filter(item => item.kind !== 'baseline');
    const evidence = (highlights.length ? highlights : progress.evidence).slice(0, 3);
    if (!evidence.length) return null;
    return <section className={"workout-progress" + (compact ? " in-dialog" : "")} aria-labelledby={compact ? undefined : heading} data-workout-progress>{!compact && <header><h3 id={heading}>{highlights.length ? copy('訓練比較', 'Workout comparison') : copy('本次訓練摘要', 'Workout summary')}</h3></header>}
        {evidence.length ? <ul>{evidence.map((item, index) => {
            const label = item.kind === 'rep_pr' ? copy(`${item.current.reps} 下重量紀錄`, `Best load for ${item.current.reps} reps`) : item.kind === 'more_reps' ? copy('同重量完成更多次數', 'More reps at the same load') : item.kind === 'lower_rpe' ? copy('同重量與次數，RPE 更低', 'Same load and reps, lower RPE') : copy('建立可比較的起點', 'A baseline to build on');
            return <li key={item.current.setId + ':' + item.kind + ':' + index}><strong>{exerciseName(item.exerciseName)} · {label}</strong><p>{weight(item.current.weightKg)} × {item.current.reps}{item.current.effort != null ? ` @ RPE ${item.current.effort}` : ''}</p>{item.previous && <div className="small muted">{copy('比較紀錄', 'Comparison')}：{item.previous.date} · {weight(item.previous.weightKg)} × {item.previous.reps}{item.previous.effort != null ? ` @ RPE ${item.previous.effort}` : ''} <RecordButton ctx={ctx} sessionId={item.previous.sessionId} label={copy('查看訓練', 'View workout')}/></div>}</li>;
        })}</ul> : <p>{copy('尚無可比較的歷史組次', 'No comparable historical sets')}</p>}
    </section>;
}
