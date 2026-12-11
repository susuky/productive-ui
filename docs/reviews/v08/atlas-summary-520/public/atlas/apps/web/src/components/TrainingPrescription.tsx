import { AdaptivePrescription } from './AdaptivePrescription.tsx';
import { RelativePrescription } from './RelativePrescription.tsx';
import * as React from 'react';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import type { UIContext } from '../lib/context.ts';
import { convertUnit } from '../../../../packages/domain/preferences.ts';
import { exerciseUnits } from '../../../../packages/domain/exercise-settings.ts';
import { trainingPerformanceData } from '../../../../packages/domain/exercise-performance.ts';
import { estimated1RM } from '../../../../packages/domain/strength.ts';
import { buildTrainingMax, prescribeTrainingLoad, supportsTrainingMax,
    trainingComparisonKey, trainingMaxSettings, updateTrainingMaxOverride } from '../../../../packages/domain/training-autoregulation.ts';
import type { TrainingLoadDecision, TrainingLoadRequest } from '../../../../packages/domain/training-autoregulation.ts';
import type { TrainingPrescriptionTarget } from '../lib/training-prescription.ts';
import { getPreferences } from '../lib/preferences.ts';
import { dayMove } from '../lib/api.ts';
import { validDate } from '../../../../packages/domain/validate.ts';
import { mergeScopeRows, readScopedRows, useScopedRows } from '../lib/scoped-records.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { t } from '../lib/i18n.ts';
import { Button } from './ui.tsx';
import './TrainingPrescription.css';

const number = (value: number) => String(Number(value.toFixed(2)));
type Props = {
    ctx: UIContext; session: RecordRow; block: RecordRow; exercise: RecordRow; targets: TrainingPrescriptionTarget[]; disabled?: boolean;
    onApply: (decision: TrainingLoadDecision, targetIds: string[]) => void | Promise<void>;
};
export function TrainingPrescription(props: Props) {
    if (!supportsTrainingMax(trainingPerformanceData(props.exercise.data, props.block.data))) return null;
    return <PrescriptionPanel key={props.ctx.user.id + ':' + (props.ctx.privacyGeneration || 0) + ':' + props.block.id + ':' + props.exercise.id} {...props}/>;
}
function PrescriptionPanel({ ctx, session, block, exercise, targets, disabled, onApply }: Props) {
    const [selected, setSelected] = React.useState(targets[0]?.id || '');
    const target = targets.find(item => item.id === selected) || targets[0];
    const targetId = target?.id || '';
    const [all, setAll] = React.useState(false);
    const [unit, setUnit] = React.useState<'kg' | 'lb'>(exerciseUnits(exercise, getPreferences().weightUnit).weightUnit);
    const performance = trainingPerformanceData(exercise.data, block.data, target?.data);
    const comparisonKey = trainingComparisonKey(performance);
    const loadUnit = unit + (performance.weightMode === 'per_hand' ? c('/單手', '/hand', '/片手') : '');
    const latestSet = ctx.rows.filter(row => row.userId === ctx.user.id && row.kind === 'sets' && !row.deletedAt
        && row.data.blockId === block.id && row.data.status === 'completed' && row.data.weight > 0)
        .sort((a, b) => (b.data.position ?? 0) - (a.data.position ?? 0))
        .map(row => trainingPerformanceData(exercise.data, block.data, row.data))
        .find(data => supportsTrainingMax(data) && trainingComparisonKey(data) === comparisonKey);
    const [sampleWeight, setSampleWeight] = React.useState(latestSet ? number(convertUnit(latestSet.weight, 'kg', unit)) : '');
    const [sampleReps, setSampleReps] = React.useState(String(latestSet?.reps || 5));
    const [sampleRpe, setSampleRpe] = React.useState(latestSet?.effort != null ? String(latestSet.effortScale === 'RIR' ? 10 - latestSet.effort : latestSet.effort) : '');
    const [calculatedKg, setCalculatedKg] = React.useState<number | null>(null);
    const [calculatorError, setCalculatorError] = React.useState('');
    const sampleContext = React.useRef(comparisonKey);
    React.useEffect(() => {
        if (sampleContext.current === comparisonKey) return;
        sampleContext.current = comparisonKey;
        setSampleWeight(latestSet ? number(convertUnit(latestSet.weight, 'kg', unit)) : '');
        setSampleReps(String(latestSet?.reps || 5));
        setSampleRpe(latestSet?.effort != null ? String(latestSet.effortScale === 'RIR' ? 10 - latestSet.effort : latestSet.effort) : '');
        setCalculatedKg(null); setCalculatorError('');
    }, [comparisonKey, latestSet, unit]);
    const [increment, setIncrement] = React.useState(unit === 'kg' ? '2.5' : '5');
    const [method, setMethod] = React.useState<'rpe' | 'percentage'>('rpe');
    const [reps, setReps] = React.useState(String(Number.isInteger(target?.data.reps) && target!.data.reps > 0 && target!.data.reps <= 12 ? target!.data.reps : 5));
    const repsEdited = React.useRef(false), repsTarget = React.useRef(targetId);
    React.useEffect(() => {
        if (repsTarget.current !== targetId) { repsTarget.current = targetId; repsEdited.current = false; }
        if (!repsEdited.current && Number.isInteger(target?.data.reps) && target!.data.reps >= 1 && target!.data.reps <= 12) setReps(String(target!.data.reps));
    }, [targetId, target?.data.reps]);
    const [rpe, setRpe] = React.useState('8');
    const [percent, setPercent] = React.useState('75');
    const [manualInput, setManualInput] = React.useState('');
    const [working, setWorking] = React.useState(false);
    const [opened, setOpened] = React.useState(false);
    const held = React.useRef(false);
    const [error, setError] = React.useState('');
    const [notice, setNotice] = React.useState('');
    const mounted = React.useRef(true);
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const owner = { repo: ctx.repo, userId: ctx.user.id, generation: ctx.privacyGeneration, blockId: block.id, api: ctx.api };
    const latestOwner = React.useRef(owner); latestOwner.current = owner;
    const isCurrent = () => mounted.current && latestOwner.current.repo === owner.repo && latestOwner.current.userId === owner.userId
        && latestOwner.current.generation === owner.generation && latestOwner.current.blockId === owner.blockId
        && (!latestOwner.current.api?.accountId || latestOwner.current.api.accountId === owner.userId);
    const date = session.data.date;
    const scoped = !!ctx.repo.readScopedView, startDate = validDate(date) ? dayMove(date, -83) : '';
    const history = useScopedRows(scoped ? ctx : undefined, opened && validDate(date) ? [{ kinds: ['sessions'], ...(validDate(startDate) ? { from: startDate } : {}), to: date, exerciseIds: [exercise.id], includeSessionChildren: true }] : undefined);
    const historyRows = React.useMemo(() => history.rows ? mergeScopeRows(history.rows, ctx.rows) : ctx.rows, [ctx.rows, history.rows]);
    const max = buildTrainingMax({ rows: historyRows, userId: ctx.user.id, exercise, block, target: target?.data, throughDate: date });
    const settings = trainingMaxSettings(ctx.rows, ctx.user.id);
    const currentSetting = settings.value.entries.find(entry => entry.exerciseId === exercise.id && entry.comparisonKey === max.comparisonKey);
    const comparable = targets.filter(item => trainingComparisonKey(trainingPerformanceData(exercise.data, block.data, item.data)) === max.comparisonKey);
    const targetIds = target ? all ? comparable.map(item => item.id) : [target.id] : [];
    const request: TrainingLoadRequest = { method, reps: Number(reps), rpe: Number(rpe), percent: Number(percent),
        unit, increment: Number(increment) };
    const historyReady = !scoped || history.fresh || !!currentSetting;
    const decision = historyReady ? prescribeTrainingLoad(max, request, new Date().toISOString()) : null;
    const referenceLabel = calculatedKg != null
        ? sampleRpe === '' ? c('次數估算 1RM', 'Rep-based 1RM', '回数から推定した 1RM') : c('RPE 估算 1RM', 'RPE-adjusted 1RM', 'RPE 調整 1RM')
        : max.source === 'manual' ? c('自訂配重 1RM', 'Custom load 1RM', '手動の配重 1RM')
        : max.source === 'automatic' ? c('當日 RPE 中位 1RM · Brzycki', 'Daily RPE median 1RM · Brzycki', '当日 RPE 中央値 1RM · Brzycki')
        : c('1RM 與配重', '1RM & load', '1RM と配重');
    const displayKg = (kg: number | null) => kg == null ? '—' : number(convertUnit(kg, 'kg', unit)) + ' ' + loadUnit;
    const busy = !!disabled || working;
    const calculatorId = React.useId();
    function changeUnit(next: 'kg' | 'lb') {
        if (sampleWeight && Number.isFinite(Number(sampleWeight))) setSampleWeight(number(convertUnit(Number(sampleWeight), unit, next)));
        if (manualInput && Number.isFinite(Number(manualInput))) setManualInput(number(convertUnit(Number(manualInput), unit, next)));
        setUnit(next); setIncrement(next === 'kg' ? '2.5' : '5');
    }
    function calculate(event: React.FormEvent) {
        event.preventDefault();
        const estimate = estimated1RM(convertUnit(Number(sampleWeight), unit, 'kg'), Number(sampleReps), 'brzycki', sampleRpe === '' ? undefined : Number(sampleRpe));
        setCalculatedKg(estimate?.valueKg ?? null);
        setCalculatorError(estimate ? '' : c('請填入重量、1–12 次與 RPE 1–10。', 'Enter a load, 1–12 reps and RPE 1–10.', '重量、1–12 回、RPE 1–10 を入力してください。'));
    }
    async function saveMax(valueKg: number | null) {
        if (busy || held.current || !isCurrent()) return;
        held.current = true; setWorking(true); setError(''); setNotice('');
        try {
            const rows = scoped ? await readScopedRows(ctx, [{ kinds: ['preferences'] }]) : await ctx.repo.list('preferences');
            if (!isCurrent()) return;
            const latest = trainingMaxSettings(rows, owner.userId);
            if (latest.invalid) throw Error(c('1RM 設定無法讀取，請重新同步。', 'Sync to reload the 1RM settings.', '同期して 1RM 設定を再読み込みしてください。'));
            const data = updateTrainingMaxOverride(latest.value, { exerciseId: exercise.id, comparisonKey: max.comparisonKey, valueKg, at: new Date().toISOString() });
            await ctx.write('preferences', data, latest.row?.id, false, latest.row?.revision || 0);
            if (isCurrent()) {
                setManualInput('');
                setNotice(valueKg == null ? c('已使用訓練紀錄估算', 'Using the training-history estimate', 'トレーニング記録から推定') : c('配重 1RM 已更新', 'Load reference updated', '配重の 1RM を更新しました'));
            }
        } catch (reason) { if (isCurrent()) setError(reason instanceof Error ? reason.message : c('儲存失敗，請重試。', 'Could not save. Try again.', '保存できません。再試行してください。')); }
        finally { held.current = false; if (isCurrent()) setWorking(false); }
    }
    async function apply(event: React.FormEvent) {
        event.preventDefault();
        if (busy || held.current || !isCurrent() || !historyReady) return;
        const accepted = prescribeTrainingLoad(max, request, new Date().toISOString());
        if (!accepted) {
            setError(max.valueKg == null ? c('先計算 1RM 並設為配重基準，或輸入已有的 1RM。', 'Calculate and use a 1RM, or enter your current 1RM.', '1RM を計算して設定するか、現在の 1RM を入力してください。')
                : c('請調整次數、RPE 或重量間距。', 'Check reps, RPE and load increment.', '回数、RPE、重量刻みを確認してください。'));
            return;
        }
        held.current = true; setWorking(true); setError(''); setNotice('');
        try {
            await onApply(accepted, targetIds);
            if (isCurrent()) setNotice(c(`已帶入 ${targetIds.length || 1} 組`, `Applied to ${targetIds.length || 1} set(s)`, `${targetIds.length || 1} セットに適用しました`));
        } catch (reason) { if (isCurrent()) setError(reason instanceof Error ? reason.message : c('套用失敗，請重試。', 'Could not apply. Try again.', '適用できません。再試行してください。')); }
        finally { held.current = false; if (isCurrent()) setWorking(false); }
    }
    const automaticReference = max.source === 'automatic' && calculatedKg == null;
    const summaryLabel = automaticReference ? c('RPE 中位 1RM', 'RPE median 1RM', 'RPE 中央値 1RM') : referenceLabel;
    const summaryDate = automaticReference ? max.latestDate : '';
    const shortDate = summaryDate && validDate(summaryDate)
        ? new Intl.DateTimeFormat(getPreferences().locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(summaryDate + 'T12:00:00Z'))
        : summaryDate;
    const summaryValue = displayKg(calculatedKg ?? (historyReady ? max.valueKg : null));
    const summaryDescription = [referenceLabel, summaryDate, summaryValue].filter(Boolean).join(' · ');
    return <details className="training-prescription" onToggle={scoped ? event => { if (event.currentTarget.open) setOpened(true); } : undefined}>
        <summary aria-label={summaryDescription} title={summaryDescription}>
            <span className="prescription-summary-label">{summaryLabel}</span>
            <span className="prescription-summary-reading">{summaryDate && <time dateTime={summaryDate}>{shortDate}</time>}<strong>{summaryValue}</strong></span>
        </summary>
        <div className="prescription-body">
            <form className="one-rm-calculator" aria-labelledby={calculatorId} onSubmit={calculate}>
                <div className="prescription-calculator-heading"><h3 id={calculatorId}>{c('估算 1RM', 'Estimate 1RM', '1RM を推定')}</h3>
                    <select aria-label={c('重量單位', 'Weight unit', '重量単位')} value={unit} disabled={busy} onChange={event => changeUnit(event.target.value as typeof unit)}><option>kg</option><option>lb</option></select>
                </div>
                <div className="one-rm-fields">
                    <label className="field"><span>{c('重量', 'Load', '重量')} ({unit})</span><input name="weight" required type="number" min="0.01" step="any" inputMode="decimal" value={sampleWeight} disabled={busy} onChange={event => { setSampleWeight(event.target.value); setCalculatedKg(null); setCalculatorError(''); }}/></label>
                    <label className="field"><span>{c('次數', 'Reps', '回数')}</span><input name="reps" required type="number" min="1" max="12" step="1" inputMode="numeric" value={sampleReps} disabled={busy} onChange={event => { setSampleReps(event.target.value); setCalculatedKg(null); setCalculatorError(''); }}/></label>
                    <label className="field"><span>RPE {c('選填', 'optional', '任意')}</span><input name="rpe" type="number" min="1" max="10" step="0.5" inputMode="decimal" value={sampleRpe} disabled={busy} onChange={event => { setSampleRpe(event.target.value); setCalculatedKg(null); setCalculatorError(''); }}/></label>
                </div>
                <Button kind="primary" type="submit" disabled={busy}>{c('計算 1RM', 'Calculate 1RM', '1RM を計算')}</Button>
                <p className="prescription-formula">{c('Brzycki 公式；未填 RPE 時，按力竭組估算。', 'Brzycki formula; blank RPE uses reps to failure.', 'Brzycki 式。RPE が空欄の場合は限界まで行ったセットとして推定します。')}</p>
                {calculatedKg != null && <div className="prescription-result one-rm-result"><output aria-live="polite">{displayKg(calculatedKg)}</output>
                    <Button kind="small" disabled={busy} onClick={() => void saveMax(calculatedKg)}>{c('設為配重 1RM', 'Use for loads', '配重の 1RM に設定')}</Button>
                </div>}
                {calculatorError && <p className="error-box" role="alert">{calculatorError}</p>}
            </form>
            <RelativePrescription ctx={ctx} session={session} block={block} exercise={exercise} targets={targets} disabled={busy} onApply={onApply}/>
            <details className="prescription-load">
                <summary><span>{c('建議重量', 'Suggested load', '推奨重量')}</span><strong>{decision ? displayKg(decision.weightKg) + ' × ' + decision.reps : ''}</strong></summary>
                <details className="prescription-max" open={max.valueKg == null}>
                    <summary><span>{c('配重 1RM', 'Load reference 1RM', '配重の 1RM')} <strong>{displayKg(max.valueKg)}</strong></span><span>{max.source === 'manual' ? c('自訂', 'Custom', '手動') : c('當日估算中位數', 'Daily estimate median', 'その日の推定値の中央値')}</span></summary>
                    <form className="prescription-max-controls" aria-label={c('設定配重 1RM', 'Set load reference 1RM', '配重の 1RM 設定')} onSubmit={event => { event.preventDefault(); void saveMax(convertUnit(Number(manualInput), unit, 'kg')); }}>
                        <label className="field"><span>1RM ({unit})</span><input required name="reference" type="number" min="0.01" max={convertUnit(5000, 'kg', unit)} step="any" inputMode="decimal" value={manualInput} placeholder={max.valueKg == null ? '' : number(convertUnit(max.valueKg, 'kg', unit))} disabled={busy} onChange={event => setManualInput(event.target.value)}/></label>
                        <Button kind="small" type="submit" disabled={busy}>{c('儲存', 'Save', '保存')}</Button>
                        {currentSetting?.manualKg != null && <Button kind="text small" disabled={busy} onClick={() => void saveMax(null)}>{c('使用訓練紀錄', 'Use training history', 'トレーニング記録を使う')}</Button>}
                    </form>
                    {!!max.history.length && <table className="prescription-history"><thead><tr><th scope="col">{c('日期', 'Date', '日付')}</th><th scope="col">{c('估算 1RM', 'Estimated 1RM', '推定 1RM')} ({unit})</th></tr></thead><tbody>{max.history.slice(-8).reverse().map(day => <tr key={day.date}><td>{day.date}</td><td>{number(convertUnit(day.estimateKg, 'kg', unit))}</td></tr>)}</tbody></table>}
                </details>
                <form aria-label={c('計算建議重量', 'Calculate load', '推奨重量を計算')} onSubmit={apply}>
                    <div className="prescription-fields">
                        {!!targets.length && <label className="field"><span>{c('套用組別', 'Apply to set', '適用するセット')}</span><select name="target" disabled={busy} value={targetId} onChange={event => { repsEdited.current = false; setSelected(event.target.value); setAll(false); setNotice(''); const next = targets.find(item => item.id === event.target.value); if (Number.isInteger(next?.data.reps) && next!.data.reps >= 1 && next!.data.reps <= 12) setReps(String(next!.data.reps)); }}>{targets.map(item => <option key={item.id} value={item.id}>{c('第', 'Set', 'セット')} {item.position + 1}{item.data.side === 'left' ? c('・左', ' · left', '・左') : item.data.side === 'right' ? c('・右', ' · right', '・右') : ''}</option>)}</select></label>}
                        <label className="field"><span>{c('計算方式', 'Method', '計算方法')}</span><select name="method" disabled={busy} value={method} onChange={event => setMethod(event.target.value as typeof method)}><option value="rpe">RPE</option><option value="percentage">% 1RM</option></select></label>
                        <label className="field"><span>{c('次數', 'Reps', '回数')}</span><input name="reps" required type="number" min="1" max="12" step="1" inputMode="numeric" value={reps} disabled={busy} onChange={event => { repsEdited.current = true; setReps(event.target.value); }}/></label>
                        {method === 'rpe' ? <label className="field"><span>{c('目標 RPE', 'Target RPE', '目標 RPE')}</span><input name="rpe" required type="number" min="6" max="10" step="0.5" inputMode="decimal" value={rpe} disabled={busy} onChange={event => setRpe(event.target.value)}/></label>
                            : <label className="field"><span>% 1RM</span><input name="percent" required type="number" min="1" max="100" step="0.5" inputMode="decimal" value={percent} disabled={busy} onChange={event => setPercent(event.target.value)}/></label>}
                        <label className="field"><span>{c('重量間距', 'Load increment', '重量刻み')} ({unit})</span><input name="increment" required type="number" min="0.01" max="25" step="any" inputMode="decimal" value={increment} disabled={busy} onChange={event => setIncrement(event.target.value)}/></label>
                    </div>
                    {comparable.length > 1 && <label className="prescription-check"><input type="checkbox" checked={all} disabled={busy} onChange={event => setAll(event.target.checked)}/>{c(`套用到同條件的 ${comparable.length} 組`, `Apply to all ${comparable.length} matching sets`, `同じ条件の ${comparable.length} セットに適用`)}</label>}
                    <div className="prescription-result"><div>{decision && <><output>{displayKg(decision.weightKg) + ' × ' + decision.reps}</output><small>{decision.targetRpe != null ? 'RPE ' + decision.targetRpe : decision.targetPercent + '% 1RM'}</small></>}</div>
                        <Button kind="small primary" type="submit" disabled={busy || !historyReady}>{targetIds.length ? c(`帶入 ${targetIds.length} 組`, `Apply to ${targetIds.length} set(s)`, `${targetIds.length} セットに適用`) : c('新增 1 組', 'Add 1 set', '1 セットを追加')}</Button>
                    </div>
                </form>
                {method === 'rpe' && target && <details className="prescription-forecast"><summary>{c('進階預測', 'Advanced prediction', '詳細予測')}</summary><AdaptivePrescription key={[targetId, reps, rpe, unit, increment, target?.data.weight, target?.data.setKind, max.comparisonKey].join(':')} ctx={ctx} session={session} block={block} exercise={exercise} target={target} reps={Number(reps)} rpe={Number(rpe)} unit={unit} increment={Number(increment)} disabled={busy} onApply={onApply}/></details>}
            </details>
            {!historyReady && (history.failed ? <p className="error-box" role="alert">{t('訓練紀錄暫時無法讀取')} <Button kind="text small" onClick={history.retry}>{t('重試')}</Button></p> : <p role="status">{t('載入中…')}</p>)}
            {error && <p className="error-box" role="alert">{t(error)}</p>}{notice && <p className="prescription-notice" role="status">{notice}</p>}
        </div>
    </details>;
}
