import { sessionDisplayName } from '../lib/presentation.ts';
import { exerciseName } from '../lib/exercise-names.ts';
import * as React from 'react';
import { buildExerciseAnalysis, type ExerciseAnalysisExercise, type ExerciseAnalysisMetric, type ExerciseAnalysisSession, type ExerciseAnalysisSet } from '../../../../packages/domain/exercise-analysis.ts';
import { athleteProfile, strengthCalculation } from '../../../../packages/domain/athlete-progress.ts';
import { exerciseMetrics, isBodyweightMode } from '../../../../packages/domain/exercise-settings.ts';
import type { UIContext } from '../lib/context.ts';
import { getPreferences, measurement, number } from '../lib/preferences.ts';
import { currentAnalysisReturn, formatStrengthMetric, restoreStrengthScroll, safeAnalysisReturn, strengthCopy as copy, strengthMetricLabel, strengthMetricUnit, strengthMetricValue, strengthRange } from '../lib/strength-view.ts';
import { StrengthCalculationControls, StrengthPeriodControls } from '../components/StrengthControls.tsx';
import { StrengthChart, type StrengthChartLine } from '../components/StrengthChart.tsx';
import { Button, Empty, Heading, Icon } from '../components/ui.tsx';
import './ExerciseInsights.css';
import './ExerciseAnalysis.css';

function metricsFor(exercise: ExerciseAnalysisExercise | undefined): ExerciseAnalysisMetric[] {
    if (!exercise) return [];
    const recordedModes = exercise.sessions.flatMap(session => session.sets);
    const modes = recordedModes.length ? recordedModes : [{ trackingMode: exercise.trackingMode, weightMode: exercise.weightMode }];
    const fields = new Set(modes.flatMap(mode => exerciseMetrics(mode.trackingMode)));
    const weightedReps = modes.some(mode => mode.trackingMode === 'weight_reps' && !['bodyweight', 'assistance'].includes(mode.weightMode));
    const comparableWeight = modes.some(mode => exerciseMetrics(mode.trackingMode).includes('weight') && mode.weightMode !== 'asymmetric_pair');
    const estimatedStrength = modes.some(mode => mode.trackingMode === 'weight_reps' && !['bodyweight', 'assistance', 'asymmetric_pair'].includes(mode.weightMode));
    return [
        ...(estimatedStrength ? ['estimated_1rm' as const] : []),
        ...(comparableWeight ? ['max_weight' as const] : []),
        ...(fields.has('reps') ? ['max_reps' as const, 'total_reps' as const] : []),
        ...(weightedReps ? ['volume' as const] : []),
        ...(fields.has('seconds') ? ['max_time' as const, 'total_time' as const] : []),
        ...(fields.has('meters') ? ['total_distance' as const] : []),
    ];
}

function weightMeaning(set: Pick<ExerciseAnalysisSet, 'trackingMode' | 'weightMode'>) {
    if (isBodyweightMode(set.trackingMode) || ['bodyweight', 'assistance'].includes(set.weightMode)) return copy('負重／輔助', 'Added / assisted');
    if (set.weightMode === 'asymmetric_pair') return copy('雙手', 'Both hands');
    if (set.weightMode === 'per_hand') return copy('單手', 'Per hand');
    if (set.weightMode === 'per_side') return copy('每側', 'Per side');
    return copy('重量', 'Weight');
}

function SessionSets({ session }: { session: ExerciseAnalysisSession }) {
    const showWeight = session.sets.some(set => set.weightKg !== null), showReps = session.sets.some(set => set.reps !== null);
    const showTime = session.sets.some(set => set.seconds !== null), showDistance = session.sets.some(set => set.meters !== null);
    const showEffort = session.sets.some(set => set.effort !== null), showNote = session.sets.some(set => set.note);
    const meanings = [...new Set(session.sets.filter(set => set.weightKg !== null).map(weightMeaning))];
    const showSide = session.sets.some(set => set.side && set.side !== 'both');
    const weightUnit = strengthMetricUnit('max_weight'), distanceUnit = strengthMetricUnit('total_distance');
    const shown = (value: number | null, unit?: 'kg' | 'm') => value === null ? '—' : number(unit ? measurement(value, unit).value : value, 2);
    return <div className="strength-table-scroll"><table className="exercise-analysis-sets"><caption className="sr-only">{session.date} {session.name}</caption><thead><tr>
        <th scope="col">{copy('組', 'Set')}</th>
        {showWeight && <th scope="col">{meanings.length === 1 ? meanings[0] : copy('重量', 'Weight')} · {weightUnit}</th>}
        {showReps && <th scope="col">{copy('次數', 'Reps')}</th>}
        {showTime && <th scope="col">{copy('秒', 'Seconds')}</th>}
        {showDistance && <th scope="col">{copy('距離', 'Distance')} · {distanceUnit}</th>}
        {showSide && <th scope="col">{copy('側別', 'Side')}</th>}
        {showEffort && <th scope="col">RPE / RIR</th>}
        {showNote && <th scope="col">{copy('筆記', 'Notes')}</th>}
    </tr></thead><tbody>{session.sets.map((set, index) => <tr key={set.setId}>
        <th scope="row">{index + 1}{set.setKind === 'warmup' ? <small>{copy('暖身', 'Warmup')}</small> : set.setKind === 'test' ? <small>{copy('測試', 'Test')}</small> : null}{set.status === 'partial' && <small>{copy('部分完成', 'Partial')}</small>}</th>
        {showWeight && <td>{set.handWeights ? <><span className="exercise-analysis-hand-weights">{shown(set.handWeights.firstKg, 'kg')} + {shown(set.handWeights.secondKg, 'kg')}</span><small>{set.handWeights.assignment === 'left_right' ? copy('左 + 右', 'Left + right') : copy('重量 A + 重量 B', 'Weight A + weight B')}</small></> : <>{shown(set.weightKg, 'kg')}{meanings.length > 1 && set.weightKg !== null && <small>{weightMeaning(set)}</small>}</>}</td>}
        {showReps && <td>{shown(set.reps)}</td>}
        {showTime && <td>{shown(set.seconds)}</td>}
        {showDistance && <td>{shown(set.meters, 'm')}</td>}
        {showSide && <td>{set.side === 'left' ? copy('左', 'Left') : set.side === 'right' ? copy('右', 'Right') : set.side === 'alternating' ? copy('交替', 'Alternating') : '—'}</td>}
        {showEffort && <td>{set.effort === null ? '—' : `${set.effortScale || 'RPE'} ${number(set.effort, 1)}`}</td>}
        {showNote && <td className="exercise-analysis-note">{set.note || '—'}</td>}
    </tr>)}</tbody></table></div>;
}

export function ExerciseAnalysis({ ctx, route }: { ctx: UIContext; route: string }) {
    const [path, query = ''] = route.split('?'), params = new URLSearchParams(query);
    let exerciseId = '';
    try { exerciseId = decodeURIComponent(path.slice('/insights/exercise/'.length)); } catch { /* An invalid route has no readable exercise. */ }
    const calculation = strengthCalculation(athleteProfile(ctx.rows, ctx.user.id));
    const historyRange = strengthRange(new URLSearchParams({ period: 'all' }), ctx.rows, ctx.user.id);
    const history = React.useMemo(() => buildExerciseAnalysis(ctx.rows, ctx.user.id, { from: historyRange.from, to: historyRange.to, exerciseIds: [exerciseId], formula: calculation.oneRmFormula }).exercises[0], [ctx.rows, ctx.user.id, ctx.privacyGeneration, exerciseId, historyRange.from, historyRange.to, calculation.oneRmFormula]);
    const automaticRange = params.get('period') === 'recorded' || !['period', 'from', 'to'].some(key => params.has(key));
    const firstDate = history?.points[0]?.date, lastDate = history?.points.at(-1)?.date;
    const range = automaticRange && firstDate && lastDate
        ? { period: 'recorded', from: firstDate, to: lastDate, windowDays: Math.round((Date.parse(lastDate) - Date.parse(firstDate)) / 86400000) + 1 }
        : strengthRange(params, ctx.rows, ctx.user.id);
    const exercise = React.useMemo(() => buildExerciseAnalysis(ctx.rows, ctx.user.id, { from: range.from, to: range.to, exerciseIds: [exerciseId], formula: calculation.oneRmFormula }).exercises[0], [ctx.rows, ctx.user.id, ctx.privacyGeneration, exerciseId, range.from, range.to, calculation.oneRmFormula]);
    const available = metricsFor(history);
    const requested = params.get('metric') as ExerciseAnalysisMetric;
    const metric = available.includes(requested) ? requested : available.includes(calculation.strengthMetric) ? calculation.strengthMetric : available[0] || 'max_reps';
    const dates = exercise?.points.map(point => point.date).reverse() || [];
    const day = dates.includes(params.get('day') || '') ? params.get('day')! : '';
    const requestedCount = Number(params.get('limit') || 20);
    const initialCount = Number.isSafeInteger(requestedCount) ? Math.min(1000, Math.max(20, requestedCount)) : 20;
    const [visibleCount, setVisibleCount] = React.useState(initialCount);
    React.useEffect(() => { setVisibleCount(initialCount); }, [exerciseId, range.from, range.to, day, initialCount, ctx.user.id, ctx.privacyGeneration]);
    React.useEffect(() => { if (new URLSearchParams(route.split('?')[1] || '').has('scroll')) restoreStrengthScroll(); }, [route]);
    const change = (patch: Record<string, string>) => {
        const next = new URLSearchParams(query);
        next.delete('scroll');
        for (const [key, value] of Object.entries(patch)) { if (value) next.set(key, value); else next.delete(key); }
        ctx.goto(path + (next.size ? '?' + next.toString() : ''));
    };
    const lines = React.useMemo<StrengthChartLine[]>(() => exercise ? [{ id: exercise.exerciseId, name: exerciseName(exercise.name), points: exercise.points.map(point => ({ date: point.date, value: strengthMetricValue(metric, point.metrics[metric]), exerciseId, sessionIds: point.sessionIds })) }] : [], [exercise, exerciseId, metric, getPreferences().locale]);
    const returnTo = safeAnalysisReturn(params.get('returnTo')) || '/insights';
    const back = <Button kind="text exercise-analysis-back" onClick={() => ctx.goto(returnTo)}><span className="flipped"><Icon name="arrow" size={16}/></span>{returnTo.startsWith('/train') ? copy('返回訓練', 'Back to workout') : returnTo.startsWith('/journal') ? copy('返回日誌', 'Back to journal') : returnTo.startsWith('/overview') ? copy('返回總覽', 'Back to overview') : returnTo.startsWith('/exercises') ? copy('返回動作庫', 'Back to exercises') : copy('返回分析', 'Back to analysis')}</Button>;
    const editSession = (sessionId: string) => {
        const [base, query = ''] = currentAnalysisReturn().split('?'), back = new URLSearchParams(query);
        if (visibleCount > 20) back.set('limit', String(visibleCount));
        ctx.goto('/train?' + new URLSearchParams({ session: sessionId, returnTo: base + '?' + back.toString() }).toString());
    };
    if (!exercise) return <div className="exercise-analysis">{back}<Heading title={copy('動作分析', 'Exercise analysis')}/><Empty icon="training" title={copy('找不到這個動作', 'Exercise not found')}/></div>;
    const sessionNames = new Map(ctx.rows.filter(row => row.kind === 'sessions' && row.userId === ctx.user.id && !row.deletedAt).map(row => [row.id, sessionDisplayName(row.data)]));
    const sessions = (day ? exercise.sessions.filter(session => session.date === day) : exercise.sessions).map(session => ({ ...session, name: sessionNames.get(session.sessionId) || '' }));
    const secondary = (metric === 'estimated_1rm' ? 'max_weight' : metric === 'max_weight' && available.includes('estimated_1rm') ? 'estimated_1rm' : metric === 'max_time' ? 'total_time' : metric === 'max_reps' ? 'total_reps' : null) as ExerciseAnalysisMetric | null;
    return <div className="exercise-analysis">
        {back}<Heading title={exerciseName(exercise.name) || copy('動作分析', 'Exercise analysis')}/>
        <section className="card exercise-analysis-chart" aria-label={copy('動作趨勢', 'Exercise trend')}>
            <div className="strength-toolbar">
                <select aria-label={copy('分析指標', 'Analysis metric')} value={metric} onChange={event => change({ metric: event.target.value })}>{available.map(value => <option key={value} value={value}>{value === 'estimated_1rm' ? copy('最高估算 1RM · 次數', 'Best 1RM · reps') : strengthMetricLabel(value)}</option>)}</select>
                <StrengthPeriodControls range={range} change={change} recorded/>
                {metric === 'estimated_1rm' && <StrengthCalculationControls ctx={ctx} metric={false}/>}
                <time>{range.from} — {range.to}</time>
            </div>
            <StrengthChart lines={lines} unit={strengthMetricUnit(metric)} label={exerciseName(exercise.name) + ' · ' + strengthMetricLabel(metric)} from={range.from} to={range.to} onPoint={point => change({ day: point.date })}/>
        </section>
        <dl className="exercise-analysis-stats">
            <div><dt>{metric === 'estimated_1rm' ? copy('最高估算 1RM · 次數', 'Best 1RM · reps') + ' · ' + (calculation.oneRmFormula === 'epley' ? 'Epley' : 'Brzycki') : strengthMetricLabel(metric)}</dt><dd>{formatStrengthMetric(metric, exercise.summary.metrics[metric])}</dd></div>
            {secondary && <div><dt>{strengthMetricLabel(secondary)}</dt><dd>{formatStrengthMetric(secondary, exercise.summary.metrics[secondary])}</dd></div>}
            <div><dt>{copy('訓練次數', 'Workouts')}</dt><dd>{number(exercise.summary.sessionCount, 0)}</dd></div>
            <div><dt>{copy('總組數', 'Total sets')}</dt><dd>{number(exercise.summary.setCount, 0)}</dd></div>
        </dl>
        <section className="exercise-analysis-history" aria-label={copy('訓練紀錄', 'Workout history')}>
            <div className="exercise-analysis-history-heading"><h2>{copy('訓練紀錄', 'Workout history')}</h2><select aria-label={copy('訓練日期', 'Workout date')} value={day} onChange={event => change({ day: event.target.value })}><option value="">{copy('全部日期', 'All dates')}</option>{dates.map(date => <option key={date} value={date}>{date}</option>)}</select>{day && <Button kind="text small" onClick={() => change({ day: '' })}>{copy('清除日期', 'Clear date')}</Button>}</div>
            {sessions.slice(0, visibleCount).map(session => <article key={session.sessionId} className="card exercise-analysis-session">
                <header><div><h3>{session.date}</h3>{session.name && <p>{session.name}</p>}</div><Button kind="text small" aria-label={copy(`編輯 ${session.date} ${session.name}`, `Edit ${session.date} ${session.name}`)} onClick={() => editSession(session.sessionId)}>{copy('編輯訓練', 'Edit workout')}</Button></header>
                <div className="exercise-analysis-session-metrics"><span>{number(session.sets.length, 0)} {copy('組', 'sets')}</span>{session.metrics.total_reps !== null && <span>{formatStrengthMetric('total_reps', session.metrics.total_reps)}</span>}{session.metrics.volume !== null && <span>{formatStrengthMetric('volume', session.metrics.volume)}</span>}{session.metrics.total_time !== null && <span>{formatStrengthMetric('total_time', session.metrics.total_time)}</span>}{session.metrics.total_distance !== null && <span>{formatStrengthMetric('total_distance', session.metrics.total_distance)}</span>}</div>
                <SessionSets session={session}/>
            </article>)}
            {!sessions.length && <Empty icon="training" title={copy('這個期間沒有紀錄', 'No records in this period')}/>}
            {sessions.length > visibleCount && <Button kind="text" onClick={() => setVisibleCount(count => count + 20)}>{copy('顯示更多', 'Show more')}</Button>}
        </section>
    </div>;
}
