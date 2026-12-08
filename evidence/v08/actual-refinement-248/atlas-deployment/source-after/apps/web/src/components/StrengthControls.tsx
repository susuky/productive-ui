import * as React from 'react';
import { id } from '../../../../packages/domain/types.ts';
import { latestPreference } from '../../../../packages/domain/preferences.ts';
import { athleteOwnedRows } from '../../../../packages/domain/athlete-goals.ts';
import { strengthCalculation, type StrengthMetric, type OneRmFormula } from '../../../../packages/domain/athlete-progress.ts';
import type { UIContext } from '../lib/context.ts';
import { strengthCopy as copy, type StrengthRange } from '../lib/strength-view.ts';

export function StrengthCalculationControls({ ctx, metric = true }: { ctx: UIContext; metric?: boolean }) {
    const row = latestPreference(athleteOwnedRows(ctx.rows, ctx.user.id, 'preferences'), 'athlete_profile');
    const calculation = strengthCalculation(row?.data);
    const [busy, setBusy] = React.useState(false), [error, setError] = React.useState('');
    const latest = React.useRef(ctx); latest.current = ctx;
    const mounted = React.useRef(false), locked = React.useRef(false);
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    async function save(patch: { strengthMetric?: StrengthMetric; oneRmFormula?: OneRmFormula }) {
        if (locked.current) return;
        const owner = ctx;
        const current = () => mounted.current && latest.current.repo === owner.repo && latest.current.user.id === owner.user.id && latest.current.privacyGeneration === owner.privacyGeneration;
        locked.current = true; setBusy(true); setError('');
        try {
            if ((await owner.repo.meta<number>('privacyGeneration') || 0) !== (owner.privacyGeneration || 0) || !current()) return;
            await owner.write('preferences', { ...row?.data, key: 'athlete_profile', ...calculation, ...patch }, row?.id || id(), false, row?.revision || 0);
        } catch (failure: any) { if (current()) setError(failure.message || copy('設定未儲存，請重試。', 'Settings could not be saved. Retry.')); }
        finally { locked.current = false; if (current()) setBusy(false); }
    }
    return <div className="strength-calculation-controls">
        {metric && <select aria-label={copy('力量指標', 'Strength metric')} disabled={busy} value={calculation.strengthMetric} onChange={event => void save({ strengthMetric: event.target.value as StrengthMetric })}>
            <option value="estimated_1rm">{copy('e1RM', 'e1RM')}</option><option value="max_weight">{copy('最重一組', 'Heaviest set')}</option>
        </select>}
        {(!metric || calculation.strengthMetric === 'estimated_1rm') && <select aria-label={copy('1RM 公式', '1RM formula')} disabled={busy} value={calculation.oneRmFormula} onChange={event => void save({ oneRmFormula: event.target.value as OneRmFormula })}><option value="brzycki">Brzycki</option><option value="epley">Epley</option></select>}
        {error && <p role="alert" className="error-box">{error}</p>}
    </div>;
}

export function StrengthPeriodControls({ range, change, recorded = false }: { range: StrengthRange; change: (patch: Record<string, string>) => void; recorded?: boolean }) {
    return <div className="strength-period-controls">
        <select aria-label={copy('期間', 'Period')} value={range.period} onChange={event => change({ period: event.target.value, from: range.from, to: range.to, day: '' })}>
            {recorded && <option value="recorded">{copy('紀錄期間', 'Recorded dates')}</option>}
            {[['14', copy('最近兩週', 'Last 2 weeks')], ['30', copy('最近一個月', 'Last month')], ['60', copy('最近兩個月', 'Last 2 months')], ['90', copy('最近三個月', 'Last 3 months')], ['183', copy('最近半年', 'Last 6 months')], ['365', copy('最近一年', 'Last year')], ['all', copy('全部', 'All time')], ['custom', copy('自訂期間', 'Custom range')]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {range.period === 'custom' && <><input aria-label={copy('開始日期', 'Start date')} type="date" value={range.from} max={range.to} onChange={event => { if (event.target.value) change({ from: event.target.value, day: '' }); }}/><span aria-hidden="true">—</span><input aria-label={copy('結束日期', 'End date')} type="date" value={range.to} min={range.from} onChange={event => { if (event.target.value) change({ to: event.target.value, day: '' }); }}/></>}
    </div>;
}

export function StrengthNavigation({ ctx, active }: { ctx: UIContext; active: string }) {
    const navigate = (view: string) => {
        const current = new URLSearchParams(location.hash.split('?')[1] || ''), next = new URLSearchParams({ view });
        for (const key of ['period', 'from', 'to']) if (current.has(key)) next.set(key, current.get(key)!);
        ctx.goto('/insights?' + next.toString());
    };
    return <nav className="tabs strength-navigation" aria-label={copy('分析分類', 'Analysis views')}>{[
        ['exercises', copy('動作比較', 'Exercises')], ['powerlifting', copy('三項力量', 'Powerlifting')], ['training', copy('訓練回顧', 'Training review')], ['cycles', copy('週期比較', 'Cycles')], ['adaptive', copy('預測紀錄', 'Prediction history')], ['reports', copy('其他分析', 'More analysis')],
    ].map(([view, label]) => <button key={view} className={active === view ? 'selected' : ''} aria-current={active === view ? 'page' : undefined} onClick={() => navigate(view)}>{label}</button>)}</nav>;
}
