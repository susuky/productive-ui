import { exerciseName } from '../lib/exercise-names.ts';
import * as React from 'react';
import { buildTrainingReview, type TrainingComparison } from '../../../../packages/domain/training-review.ts';
import type { UIContext } from '../lib/context.ts';
import { getPreferences, number, measurement } from '../lib/preferences.ts';
import { Button } from './ui.tsx';
import './TrainingReview.css';

const copy = (zh: string, en: string) => getPreferences().locale === 'zh-TW' ? zh : en;
const weight = (value: number) => { const converted = measurement(value, 'kg'); return number(converted.value, 1) + ' ' + converted.unit; };
const volume = (value: number | null) => value === null ? '—' : weight(value) + copy('·次', '·reps');
const delta = (value: number, format: (value: number) => string = value => number(value)) => (value > 0 ? '+' : value < 0 ? '−' : '') + format(Math.abs(value));
const setLabel = (set: TrainingComparison['current']) => `${set.mode === 'bodyweight_reps' ? copy('體重 ', 'BW ') + (set.weight >= 0 ? '+' : '') : ''}${weight(set.weight)} × ${set.reps}${set.rpe != null ? ' @ RPE ' + number(set.rpe, 1) : ''}`;
function difference(item: TrainingComparison) {
    if (item.kind === 'load') return delta(item.delta, weight);
    if (item.kind === 'reps') return delta(item.delta) + copy(' 下', ' reps');
    if (item.kind === 'rpe') return 'RPE ' + delta(-item.delta, value => number(value, 1));
    return copy('相同', 'Same');
}

export function TrainingReview({ ctx, from, to, weekStartsOn = getPreferences().weekStartsOn, filters = {} }: { ctx: UIContext; from: string; to: string; weekStartsOn?: number; filters?: { exerciseId?: string; family?: string; movementPattern?: string } }) {
    const review = React.useMemo(() => buildTrainingReview(ctx.rows, ctx.user.id, from, to, weekStartsOn, filters), [ctx.rows, ctx.user.id, from, to, weekStartsOn, filters.exerciseId, filters.family, filters.movementPattern]);
    const [showAll, setShowAll] = React.useState(false);
    const comparisons = showAll ? review.comparisons : review.comparisons.slice(0, 8);
    const openWeek = (weekFrom: string, weekTo: string) => ctx.goto('/journal?view=range&from=' + (weekFrom < from ? from : weekFrom) + '&to=' + (weekTo > to ? to : weekTo));
    return <section className="training-review" data-training-review>
        <div className="training-review-metrics">
            {[
                { label: copy('訓練天數', 'Training days'), value: number(review.current.days), change: delta(review.current.days - review.previous.days) + copy(' 天', ' days') },
                { label: copy('記錄組數', 'Recorded sets'), value: number(review.current.sets), change: delta(review.current.sets - review.previous.sets) + copy(' 組', ' sets') },
                { label: copy('訓練量', 'Training volume'), value: volume(review.current.volume), change: review.current.volume !== null && review.previous.volume !== null ? delta(review.current.volume - review.previous.volume, volume) : null },
            ].map(metric => <div key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong>{review.previous.sessions > 0 && metric.change !== null && <small>{metric.change}</small>}</div>)}
            {review.prescribed > 0 && <div><span>{copy('完成處方', 'Prescriptions met')}</span><strong>{review.achieved} / {review.prescribed}</strong><progress value={review.achieved} max={review.prescribed}/></div>}
        </div>
        {review.previous.sessions > 0 && <p className="training-review-period">{copy('比較', 'Compared with')} {review.previousFrom} — {review.previousTo}</p>}
        <section className="panel"><h3>{copy('每週訓練', 'Weekly training')}</h3><div className="training-review-scroll"><table className="training-review-table"><thead><tr><th>{copy('週', 'Week')}</th><th>{copy('訓練天數', 'Training days')}</th><th>{copy('組數', 'Sets')}</th><th>{copy('訓練量', 'Volume')}</th><th/></tr></thead><tbody>{[...review.weekly].reverse().map(week => <tr key={week.from}><td>{week.from.slice(5)} — {week.to.slice(5)}</td><td><span className="training-week-days" aria-hidden="true">{Array.from({ length: 7 }, (_, index) => { const date = new Date(Date.parse(week.from) + index * 86400000).toISOString().slice(0, 10); return <i key={date} className={week.days.includes(date) ? 'active' : ''} title={date}/>; })}</span><span>{week.days.length} {copy('天', 'days')}</span></td><td>{number(week.sets)}</td><td>{volume(week.volume)}</td><td><Button kind="text small" onClick={() => openWeek(week.from, week.to)}>{copy('查看', 'View')}</Button></td></tr>)}</tbody></table></div></section>
        {comparisons.length > 0 && <section className="panel"><h3>{copy('動作表現', 'Exercise performance')}</h3><div className="training-review-scroll"><table className="training-review-table"><thead><tr><th>{copy('動作', 'Exercise')}</th><th>{copy('前次', 'Previous')}</th><th>{copy('最近', 'Latest')}</th><th>{copy('變化', 'Change')}</th></tr></thead><tbody>{comparisons.map(item => <tr key={item.exerciseId}><th scope="row">{exerciseName(item.name)}</th><td><button className="training-set-link" onClick={() => ctx.goto('/train?session=' + encodeURIComponent(item.previous.sessionId))}><span>{setLabel(item.previous)}</span><time>{item.previous.date}</time></button></td><td><button className="training-set-link" onClick={() => ctx.goto('/train?session=' + encodeURIComponent(item.current.sessionId))}><span>{setLabel(item.current)}</span><time>{item.current.date}</time></button></td><td className={item.delta > 0 ? 'training-improved' : ''}>{difference(item)}</td></tr>)}</tbody></table></div>{review.comparisons.length > 8 && <Button kind="text small" onClick={() => setShowAll(value => !value)}>{showAll ? copy('收合', 'Show less') : copy('全部動作', 'All exercises')}</Button>}</section>}
    </section>;
}
