import {healthSamples,observedHealthSample} from '../../../../packages/domain/health-samples.ts';
import {healthRowsByPhysiologicalDay} from '../../../../packages/domain/physiological-day.ts';
import {heartReadingPoint,currentHeartRows,latestHeartRecordIds,latestOverviewHeart} from '../lib/overview-reading.ts';
import {readSleepSignals} from '../lib/sleep-signal-queries.ts';
import {displayHealthRows,healthDisplay,type HealthDisplay} from '../lib/health-display.ts';
import {correctedSleepStages, sleepMetrics} from '../../../../packages/domain/sleep-summary.ts';
import {healthSourceName} from '../lib/health-provenance.ts';
import {historicalDisplayHealthRows} from '../../../../packages/domain/health-view.ts';
import * as React from 'react';
import { t } from '../lib/i18n.ts';
import { sleepType } from '../../../../packages/domain/sleep.ts';
import { mergeSleepEpisodes } from '../../../../packages/domain/sleep-episodes.ts';
import { getPreferences, today, measurement, formatMeasurement, dateTime } from '../lib/preferences.ts';
import { preferredUnit, convertUnit, canonicalInput, inputNumber, localInZone, localTimeCandidates, parseLocalTime, dateInZone } from '../../../../packages/domain/preferences.ts';
import { id } from '../../../../packages/domain/types.ts';
import { validDate } from '../../../../packages/domain/validate.ts';
import { Field, Button, Icon } from '../components/ui.tsx';
import { MiniChart } from '../components/MiniChart.tsx';
import { records } from '../lib/context.ts';
import { recordRowsForKinds } from '../lib/record-view.ts';
import type { UIContext } from '../lib/context.ts';
import { RecordDetails } from '../components/RecordDetails.tsx';
import { displayValue } from '../lib/presentation.ts';
import { formData, numberOrNull, fmt } from '../lib/api.ts';
import { healthDefinitions, healthReadingRows, healthRecordDay, healthRecordOrder, visibleHealthGroups, visibleMeasurementConditions, bodyReadingView, bodyUrlView, bodyViewUrl, bodyViewKey, bodyPeriod, bodyReadQueries, inBodyPeriod, BODY_TABS, VITAL_METRICS, bodySourceReadings } from '../lib/health-reading.ts';
import type { BodyReadingView } from '../lib/health-reading.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { BodyJournalForm } from '../components/BodyJournalForm.tsx';
import { BodyQuestionAnswers, BodyQuestionsButton } from '../components/BodyQuestions.tsx';
import { HealthImport } from '../components/HealthImport.tsx';
import { MeasurementsForm } from '../components/MeasurementsForm.tsx';
import { SleepTimeline } from '../components/SleepTimeline.tsx';
import { HealthTrendPanel } from '../components/HealthTrendPanel.tsx';
import { RecoveryPanel } from '../components/RecoveryPanel.tsx';
import { GripStrength, GripForm } from '../components/GripStrength.tsx';
import { summarizeGrip } from '../../../../packages/domain/grip-strength.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import './Body.css';
import {HealthPeriod,type HealthPeriodValue} from '../components/HealthPeriod.tsx';
import {HealthNavigation} from '../components/HealthNavigation.tsx';
import {HealthDeviceStatus} from '../components/HealthDeviceStatus.tsx';
export { BodyJournalForm } from '../components/BodyJournalForm.tsx';
const vital = VITAL_METRICS;
function metricUnitLabel(unit: string) { return unit === 'score' ? t('分') : unit === 'steps' ? t('步') : unit === 'breaths/min' ? t('次/分') : unit; }
function measurementLabel(data: any) {
    const conditions=visibleMeasurementConditions(data),point=data.measurementPoint??data.point;
    return [data.side&&data.side!=='both'?displayValue(data.side,'side'):'',
        point?displayValue(point,'measurementPoint'):'',
        conditions.method?displayValue(conditions.method,'method',data):'',conditions.window].filter(Boolean).join(' · ');
}
function metricPointDate(row: RecordRow): string { return [row.data.measuredAt, row.data.windowEndAt, row.data.startAt, row.data.windowStartAt].find(value => typeof value === 'string' && Number.isFinite(Date.parse(value))) || row.data.date; }
function BodyActions({ children }: { children: React.ReactNode }) {
    const ref = React.useRef<HTMLDetailsElement>(null);
    React.useEffect(() => { const close = (event: PointerEvent) => { if (ref.current?.open && event.target instanceof Node && !ref.current.contains(event.target)) ref.current.open = false; }; document.addEventListener('pointerdown', close); return () => document.removeEventListener('pointerdown', close); }, []);
    return <details ref={ref} className="body-actions" onKeyDown={e => { if (e.key === 'Escape' && ref.current?.open) { ref.current.open = false; ref.current.querySelector('summary')?.focus(); } }}><summary aria-label={t('更多操作')}><Icon name="more"/></summary><div className="body-actions-menu" onClick={() => { if (ref.current) ref.current.open = false; }}>{children}</div></details>;
}
function definitions(ctx: UIContext) { return healthDefinitions(ctx.rows,ctx.user?.id||''); }
export function MeasurementForm({ ctx, row, defaultMetric = 'weight', defaultDate }: any) {
    const defs = definitions(ctx).filter(d => d[0] !== 'grip_strength'), prefs = getPreferences();
    const stableId = React.useRef(row?.id || id());
    const initialMethod = React.useRef(visibleMeasurementConditions(row?.data || {}).method);
    const [metric, setMetric] = React.useState(row?.data.metric || defaultMetric);
    const initialUnit = row?.data.unit || defs.find(d => d[0] === metric)?.[2] || '';
    const [unit, setUnit] = React.useState(preferredUnit(initialUnit, prefs));
    const [value, setValue] = React.useState(inputNumber(row?.data.value, initialUnit, preferredUnit(initialUnit, prefs)));
    const canonicalValue = React.useRef(row?.data.value == null ? null : convertUnit(row.data.value, initialUnit, ['kg', 'lb'].includes(initialUnit) ? 'kg' : ['cm', 'in'].includes(initialUnit) ? 'cm' : initialUnit));
    const [error, setError] = React.useState(''), [busy, setBusy] = React.useState(false);
    const systemic = VITAL_METRICS.includes(metric);
    const canonicalUnit = ['kg', 'lb'].includes(unit) ? 'kg' : ['cm', 'in'].includes(unit) ? 'cm' : unit;
    return <form className="body-record-form" onSubmit={async e => { e.preventDefault(); if (busy) return; setBusy(true); setError(''); const d = formData(e.currentTarget);
        try {
            const method = String(d.method || '');
            const methodPatch = !row || method !== initialMethod.current ? { method: method || 'unknown' } : {};
            await ctx.write('health', { ...row?.data, ...methodPatch, metric, value: canonicalValue.current, unit: canonicalUnit, date: d.date, provider: row?.data.provider || 'manual', transport: row?.data.transport || 'manual', side: systemic ? row?.data.side : d.side, measurementPoint: systemic ? row?.data.measurementPoint : d.measurementPoint, note: d.note, timezone: row?.data.timezone || prefs.timezone, manualInput: { value: Number(value), unit } }, stableId.current); ctx.close();
        } catch (e: any) { setError(e.message); } finally { setBusy(false); }
    }}><div className="form-grid">
        <label className="field"><span>{t('指標')}</span><select aria-label={t('指標')} name="metric" value={metric} onChange={e => { const metric = e.target.value, nextUnit = preferredUnit(defs.find(d => d[0] === metric)?.[2] || '', prefs); canonicalValue.current = null; setMetric(metric); setUnit(nextUnit); setValue(''); }}>{defs.map(d => <option key={d[0]} value={d[0]}>{d[1]}</option>)}</select></label>
        <Field label={t('日期')} name="date" type="date" required value={row?.data.date || defaultDate || today()}/>
        <label className="field"><span>{t('數值')}</span><input name="value" type="number" step="any" required value={value} onChange={e => { canonicalValue.current = canonicalInput(e.target.value, unit, canonicalUnit, Number(e.target.value) === Number(value) ? canonicalValue.current : undefined); setValue(e.target.value); }}/></label>
        {['kg', 'lb', 'cm', 'in'].includes(unit) ? <label className="field"><span>{t('單位')}</span><select aria-label={t('單位')} name="unit" value={unit} onChange={e => { const next = e.target.value; setValue(canonicalValue.current == null ? '' : inputNumber(canonicalValue.current, canonicalUnit, next)); setUnit(next); }}>{(['kg', 'lb'].includes(unit) ? ['kg', 'lb'] : ['cm', 'in']).map(u => <option key={u} value={u}>{u === 'in' ? 'inch' : u}</option>)}</select></label> : <label className="field"><span>{t('單位')}</span><input name="unit" required value={unit} onChange={e => setUnit(e.target.value)}/></label>}
    </div><details className="body-measurement-advanced"><summary>{t('進階設定')}</summary><div className="form-grid">
        <Field label={t(metric === 'hrv' ? 'HRV 方法' : '量測方法')} name="method" value={initialMethod.current} placeholder={t(metric === 'hrv' ? '例如 RMSSD、SDNN' : '例如皮尺、體脂計')}/>
        {!systemic && <><Field label={t('側別')} name="side" value={row?.data.side || 'both'} options={[["both", t('不分側／雙側')], ["left", t('左側')], ["right", t('右側')]]}/>
        <Field label={t('量測點／姿勢')} name="measurementPoint" value={row?.data.measurementPoint ?? row?.data.point} placeholder={t('例如肚臍、放鬆狀態')}/></>}
    </div><Field label={t('備註')} name="note" type="textarea" value={row?.data.note}/></details>{error && <p role="alert" className="error-box">{t(error)}</p>}<div className="form-actions">{row && <Button kind="danger" disabled={busy} onClick={async () => { if (confirm(t('刪除這筆量測？'))) { await ctx.write('health', {}, row.id, true); ctx.close(); } }}>{t('刪除')}</Button>}<Button disabled={busy} onClick={ctx.close}>取消</Button><Button kind="primary" type="submit" disabled={busy}>{t('儲存量測')}</Button></div></form>;
}
export function SleepForm({ ctx, row }: any) {
    const stableId = React.useRef(row?.id || id());
    const originalZone = row?.data.timezone || getPreferences().timezone;
    const [timezone, setTimezone] = React.useState(originalZone);
    const [start, setStart] = React.useState(row?.data.startAt ? localInZone(row.data.startAt, timezone) : '');
    const [end, setEnd] = React.useState(row?.data.endAt ? localInZone(row.data.endAt, timezone) : '');
    const [error, setError] = React.useState(''), [busy, setBusy] = React.useState(false);
    const manual = !row?.data.provider || row.data.provider === 'manual';
    const originalType = row?.data.nap === true ? t('午睡／補眠') : row?.data.nap === false ? t('主睡眠') : t('類型未標記');
    const selectedType = manual ? (row ? sleepType(row.data) : 'main') : row.data.userSleepType;
    const previousSleep = manual && row ? sleepMetrics(row.data) : null;
    const awakeMinutes = !row ? 0 : previousSleep?.totalAsleepMs != null ? (previousSleep.durationMs - previousSleep.totalAsleepMs) / 60000 : '';
    const occurrences = (value: string, field: string) => localTimeCandidates(value, timezone).length > 1 && !(row?.data[field] && localInZone(row.data[field], timezone) === value);
    return <form className="body-record-form" onSubmit={async e => { e.preventDefault(); if (busy) return; setBusy(true); setError(''); const d = formData(e.currentTarget);
        try {
            const startAt = parseLocalTime(start, timezone, String(d.startOccurrence || ''), row?.data.startAt), endAt = parseLocalTime(end, timezone, String(d.endOccurrence || ''), row?.data.endAt);
            const durationMinutes = (Date.parse(endAt) - Date.parse(startAt)) / 60000;
            const awake = manual ? numberOrNull(d.awakeMinutes) : null;
            if (manual && awake !== null && (!Number.isFinite(awake) || awake < 0 || awake > durationMinutes)) throw Error(c('清醒時間必須介於 0 與睡眠區間分鐘數之間', 'Awake time must be between 0 and the sleep interval in minutes.', '起きていた時間は睡眠区間の分数以内で入力してください'));
            const manualTotal = manual ? { sourceSleepMinutes: awake === null ? null : durationMinutes - awake, sleepMinutes: null } : {};
            const changedInterval = row && (startAt !== row.data.startAt || endAt !== row.data.endAt || timezone !== originalZone);
            const nap = d.nap === 'true' ? true : d.nap === 'false' ? false : null;
            const classification = manual ? { nap, ...(row?.data.userSleepType ? { userSleepType: null } : {}) }
                : { userSleepType: nap === null ? null : nap ? 'nap' : 'main' };
            await ctx.write('sleep', {
                ...row?.data, startAt, endAt, timezone, date: row?.data.date && !changedInterval ? row.data.date : dateInZone(endAt, timezone),
                provider: row?.data.provider || 'manual', transport: row?.data.transport || 'manual', ...classification,
                ...(changedInterval ? { userCorrectedInterval: true } : {}), ...correctedSleepStages(row?.data || {}, startAt, endAt), ...manualTotal,
                inBedStartAt: d.inBedStart ? parseLocalTime(String(d.inBedStart), timezone, undefined, row?.data.inBedStartAt) : null,
                inBedEndAt: d.inBedEnd ? parseLocalTime(String(d.inBedEnd), timezone, undefined, row?.data.inBedEndAt) : null,
                quality: numberOrNull(d.quality), note: d.note,
            }, stableId.current, false, row?.revision); ctx.close();
        }
        catch (e: any) { setError(e.message); } finally { setBusy(false); }
    }}><div className="form-grid">
        <label className="field"><span>{t('時區')}</span><input name="timezone" required value={timezone} onChange={e => setTimezone(e.target.value)}/></label>
        <label className="field"><span>{t('開始睡眠')}</span><input name="startAt" type="datetime-local" required value={start} onChange={e => setStart(e.target.value)}/></label>
        {occurrences(start, 'startAt') && <Field label={t('開始時間出現兩次，選擇時段')} name="startOccurrence" required options={[["", t('選擇時段')], ["earlier", t('較早的時段')], ["later", t('較晚的時段')]]}/>}
        <label className="field"><span>{t('結束睡眠')}</span><input name="endAt" type="datetime-local" required value={end} onChange={e => setEnd(e.target.value)}/></label>
        {occurrences(end, 'endAt') && <Field label={t('結束時間出現兩次，選擇時段')} name="endOccurrence" required options={[["", t('選擇時段')], ["earlier", t('較早的時段')], ["later", t('較晚的時段')]]}/>}
        {manual && <Field label={c('清醒時間（分鐘）', 'Awake time (minutes)', '起きていた時間（分）')} name="awakeMinutes" type="number" min="0" step="any" value={awakeMinutes}/>}
        <Field label={t('睡眠類型')} name="nap" value={selectedType === 'main' ? 'false' : selectedType === 'nap' ? 'true' : ''} options={[["", manual ? t('類型未標記') : c('原分類', 'Original classification', '元の分類') + ' · ' + originalType], ["false", t('主睡眠')], ["true", t('午睡／補眠')]]}/>
        <Field label={t('主觀睡眠品質（0–10）')} name="quality" type="number" min="0" max="10" step="1" value={row?.data.quality}/>
    </div><details><summary>在床時間</summary><div className="form-grid"><Field label="上床" name="inBedStart" type="datetime-local" value={row?.data.inBedStartAt?localInZone(row.data.inBedStartAt,timezone):''}/><Field label="離床" name="inBedEnd" type="datetime-local" value={row?.data.inBedEndAt?localInZone(row.data.inBedEndAt,timezone):''}/></div></details><Field label={t('睡眠筆記')} name="note" type="textarea" value={row?.data.note}/>{error && <p className="error-box" role="alert">{t(error)}</p>}<div className="form-actions">{row && <Button kind="danger" disabled={busy} onClick={async () => { if (confirm(t('刪除這次睡眠？'))) { await ctx.write('sleep', {}, row.id, true); ctx.close(); } }}>{t('刪除')}</Button>}<Button disabled={busy} onClick={ctx.close}>取消</Button><Button type="submit" kind="primary" disabled={busy}>{t('儲存睡眠')}</Button></div></form>;
}
export function openSleepEpisode(ctx: UIContext, episode: RecordRow, raw: RecordRow[], open: (row: RecordRow) => void) {
    const ids: string[] = Array.isArray(episode.data.displayEpisodeSourceIds) ? episode.data.displayEpisodeSourceIds : [episode.id];
    const originals = ids.map(id => raw.find(row => row.kind === 'sleep' && row.id === id && row.userId === ctx.user.id
        && !row.deletedAt && !row.data.contextPurged && !row.data.privacyErased)).filter((row): row is RecordRow => !!row);
    if (!originals.length) { ctx.toast(t('這筆紀錄已刪除或無法取得。')); return; }
    if (originals.length === 1) { open(originals[0]); return; }
    ctx.modal(t('睡眠紀錄'), <div className="button-row">{originals.map(row =>
        <Button key={row.id} onClick={() => open(row)}>{dateTime(row.data.startAt, { dateStyle: 'short', timeStyle: 'short' })} — {dateTime(row.data.endAt, { dateStyle: 'short', timeStyle: 'short' })}</Button>
    )}</div>);
}
/** Reuse normalized health data across tabs and chart gestures. */
function bodyReadings(rows: readonly RecordRow[], userId: string, timezone: string, policy:HealthDisplay, tab:string) {
    const own = rows.filter(row => row.userId === userId && !row.deletedAt);
    const defs = healthDefinitions(own, userId);
    // Sleep signals are loaded when a night is opened. Measurement, journal
    // and grip pages never need to select or sort every raw pulse window.
    const input=tab==='sleep'?own.filter(row=>row.kind==='sleep')
        :tab==='measurements'?own.filter(row=>row.kind==='health'&&!vital.includes(row.data.metric)&&row.data.metric!=='grip_strength')
        :tab==='journal'||tab==='grip'?[]:own;
    const displayRows=historicalDisplayHealthRows(tab==='full'?healthRowsByPhysiologicalDay(input,timezone):input,timezone,policy);
    const readings = healthReadingRows(displayRows, userId, timezone);
    const preferred = readings;
    const byMetric = new Map<string, RecordRow[]>();
    for (const row of preferred) if (row.kind === 'health') {
        const group = byMetric.get(row.data.metric) || [];
        group.push(row); byMetric.set(row.data.metric, group);
    }
    for (const group of byMetric.values()) group.sort(healthRecordOrder);
    return {
        own, displayRows, defs, byMetric,
        sleepAlternatives: tab==='sleep'||tab==='full'?mergeSleepEpisodes(own.filter(row => row.kind === 'sleep')):[],
        measurements: preferred.filter(row => row.kind === 'health' && !vital.includes(row.data.metric) && row.data.metric !== 'grip_strength').sort(healthRecordOrder),
        sleeps: preferred.filter(row => row.kind === 'sleep').sort((a, b) => (Date.parse(b.data.endAt) || 0) - (Date.parse(a.data.endAt) || 0)),
        diary: own.filter(row => row.kind === 'body_journal').sort((a, b) => b.data.date.localeCompare(a.data.date) || b.createdAt.localeCompare(a.createdAt)),
        groups: new Map<string, [string, RecordRow[]][]>(),
        points: new Map<RecordRow[], { id: string; date: string; day: string; value: number }[]>(),
    };
}
interface BodyState extends BodyReadingView {
    rangeFromChart?: boolean; historyCount?: number; deletingId?: string; deleteError?: string; sleepRecordId?: string;
    local?: { key: string; rows?: RecordRow[]; error?: string };
}
function SleepPeriodDialog({initial,allowAll,onApply}:{initial:HealthPeriodValue;allowAll:boolean;onApply:(value:HealthPeriodValue)=>void}){
    const [range,setRange]=React.useState(initial);
    return <div className="sleep-period-dialog"><HealthPeriod {...range} extended allowAll={allowAll} onChange={value=>{
        if(value.days==='custom'&&range.days!=='custom')setRange(value);
        else onApply(value);
    }}/></div>;
}

export class Body extends React.Component<{ ctx: UIContext; tab?: string }, BodyState> {
    mounted = false;
    ready = false;
    hydrating = true;
    explicitUrl = false;
    lastHash = '';
    requestedRecord?: string;
    coachRecordId?: string;
    coachRows?: UIContext['rows'];
    coachRepo?: UIContext['repo'];
    coachInputRevision = 0;
    coachSignature = '';
    frame?: number;
    timer?: ReturnType<typeof setTimeout>;
    metaQueue = Promise.resolve();
    visibleDay = today();
    owner: { repo: UIContext['repo']; userId: string; generation: number };
    readingCache?: { rows: readonly RecordRow[]; key: string; scope: string; value: ReturnType<typeof bodyReadings> };
    private scopeRequest?: { key: string; version?: string };
    private exactRequest?: object;
    private detailRequest?: object;
    private pendingRecord?: RecordRow;
    readingData = () => {
        const { ctx } = this.props, prefs = getPreferences();
        const scope = this.localScope();
        const loaded = scope && this.state.local?.key === scope.key && this.owner.repo === ctx.repo ? this.state.local.rows : undefined;
        const rows = loaded ?? recordRowsForKinds(ctx.rows, scope ? ['metrics'] : ['health', 'sleep', 'body_journal', 'metrics']);
        const policy=healthDisplay(ctx.rows);const key = [ctx.user.id, prefs.timezone, prefs.locale, prefs.weightUnit, prefs.lengthUnit,policy.main,policy.pulse,policy.activity,policy.excludeWhoop].join('|');
        const readingScope=['vitals','recovery'].includes(this.state.tab)?'full':this.state.tab;
        if (!this.readingCache || this.readingCache.rows !== rows || this.readingCache.key !== key || (this.readingCache.scope!=='full'&&this.readingCache.scope!==readingScope))
            this.readingCache = { rows, key, scope:readingScope, value: bodyReadings(rows, ctx.user.id, prefs.timezone,policy,readingScope) };
        return this.readingCache.value;
    };
    metricGroups = (metric: string) => {
        const data = this.readingData();
        let groups = data.groups.get(metric);
        if (!groups) {
            const readings=data.byMetric.get(metric)||[];
            groups = metric==='heart_rate' ? [['heart_rate',readings.slice()]] : metric==='hrv' ? [...new Set(readings.map(row=>/sdnn/i.test(row.data.method||'')?'SDNN':'HRV'))].map(key=>[key,readings.filter(row=>(/sdnn/i.test(row.data.method||'')?'SDNN':'HRV')===key)] as [string,RecordRow[]]) : visibleHealthGroups(readings);
            if (metric === 'heart_rate') for (const [, rows] of groups) rows.sort((a, b) => (Date.parse(metricPointDate(a)) - Date.parse(metricPointDate(b))) || healthRecordOrder(a, b));
            data.groups.set(metric, groups);
        }
        return groups;
    };
    chartPoints = (rows: RecordRow[], metric: string) => {
        const cache = this.readingData().points;
        let points = cache.get(rows);
        if (!points) {
            points = rows.flatMap(row => {
                const raw=healthSamples(row.data);
                const samples=raw.flatMap(sample=>{const point=observedHealthSample(sample,metric);return point&&point.time<=Date.now()?[{id:row.id+':'+point.time,date:new Date(point.time).toISOString(),day:row.data.date,value:measurement(point.value,row.data.unit).value}]:[];});
                if(raw.length)return samples;
                if(!Number.isFinite(row.data.value)||['invalid','off_body','insufficient'].includes(row.data.status))return [];
                const stamp=metricPointDate(row),time=Date.parse(stamp);
                if(stamp.includes('T')&&Number.isFinite(time)&&time>Date.now())return [];
                return [{id:row.id,date:['heart_rate','hrv','spo2','respiratory_rate','skin_temperature'].includes(metric)?stamp:row.data.date,day:row.data.date,value:measurement(row.data.value,row.data.unit).value}];
            }).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
            cache.set(rows, points);
        }
        return points;
    };

    constructor(p: any) {
        super(p);
        const scoped = !!p.ctx.repo?.readScopedView;
        const tab = (p.tab || '').split('?')[0], fallback = { tab: BODY_TABS.includes(tab) ? tab : 'measurements', metric: tab === 'vitals' ? 'hrv' : 'weight', source: 'preferred', days: tab==='sleep'?'7':scoped ? '28' : 'all', from: '', to: '' };
        const hash = typeof location === 'undefined' ? '' : location.hash, url = bodyUrlView(hash, fallback);
        this.lastHash = hash;
        const requested = new URLSearchParams(hash.split('?')[1] || '').get('record');
        const row = p.ctx.rows.find((row: RecordRow) => row.userId === p.ctx.user.id && !row.deletedAt && row.id === requested && ['health', 'sleep', 'body_journal'].includes(row.kind));
        this.requestedRecord = scoped ? requested || undefined : row?.id;
        this.coachRecordId = row?.id;
        this.explicitUrl = !!url || !!this.requestedRecord;
        this.state = this.visibleView(row ? this.viewForRecord(row, url || fallback, scoped) : url || fallback, scoped);
        this.owner = { repo: p.ctx.repo, userId: p.ctx.user.id, generation: p.ctx.privacyGeneration ?? 0 };
    }
    private visibleView = ({ tab, metric, days, from, to }: BodyReadingView, scoped: boolean): BodyReadingView => ({
        tab, metric, source: 'preferred', ...(scoped && days === 'all' ? { days: '28', from: '', to: '' } : { days, from, to }),
    });
    private viewForRecord = (row: RecordRow, view: BodyReadingView, scoped: boolean): BodyReadingView => {
        const day = healthRecordDay(row, getPreferences().timezone);
        return {
            ...view,
            tab: row.kind === 'sleep' ? 'sleep' : row.kind === 'body_journal' ? 'journal' : row.data.metric === 'grip_strength' ? 'grip' : VITAL_METRICS.includes(row.data.metric) ? 'vitals' : 'measurements',
            metric: row.data.metric || 'weight', ...(validDate(day) && validDate(view.from) && validDate(view.to) && day >= view.from && day <= view.to ? { days: view.days, from: view.from, to: view.to } : scoped && validDate(day) ? { days: 'custom', from: day, to: day } : { days: 'all', from: '', to: '' }),
        };
    };
    private loadSleepSignals = async (row:RecordRow) => {
        const owner=this.owner,ctx=this.props.ctx;
        const signals=await readSleepSignals(ctx,row,getPreferences().timezone);
        return this.current(owner)?signals:[];
    };
    private localScope = () => {
        const { ctx } = this.props;
        if (!ctx.repo?.readScopedView) return undefined;
        const queries = bodyReadQueries(this.currentView(), today());
        return { queries, key: JSON.stringify([ctx.user.id, ctx.privacyGeneration, getPreferences().timezone, queries]) };
    };
    private loadScope = () => {
        const owner = this.owner, { ctx } = this.props, scope = this.localScope();
        if (this.hydrating || this.exactRequest || !this.current(owner) || !this.onPage() || !scope?.queries.length || !owner.repo.readScopedView) return;
        if (this.scopeRequest?.key === scope.key && this.scopeRequest?.version === ctx.recordVersion) return;
        const request = { key: scope.key, version: ctx.recordVersion };
        this.scopeRequest = request;
        const current = () => this.current(owner) && this.onPage() && this.scopeRequest === request && this.localScope()?.key === request.key;
        void owner.repo.readScopedView(scope.queries).then(async view => {
            let loaded=view.rows;
            if(current()&&this.state.tab==='vitals'&&this.state.metric==='heart_rate'&&!scope.queries.some(q=>q.metric==='heart_rate'&&!q.healthSummary)){
                const ids=latestHeartRecordIds(loaded,this.currentView().to||today(),healthDisplay(this.props.ctx.rows));
                if(ids.length){
                    const exact=await owner.repo.readScopedView!([{kinds:['health'],ids}]);
                    if(exact.version===view.version){const merged=new Map(loaded.map(r=>[r.kind+':'+r.id,r]));for(const r of exact.rows)merged.set(r.kind+':'+r.id,r);loaded=[...merged.values()];}
                }
            }
            if (current()) this.setState({ local: { key: scope.key, rows: [...loaded, ...records(this.props.ctx, 'metrics')] } }, this.openScopedRecord);
        }).catch(() => {
            if (current()) this.setState({ local: { key: scope.key, error: t('無法讀取本機資料。') } });
        });
    };
    private openScopedRecord = () => {
        const row = this.pendingRecord, scope = this.localScope();
        if (!row || row.id !== this.requestedRecord || !scope || scope.key !== this.state.local?.key || !this.state.local.rows || !this.current() || !this.onPage()) return;
        this.pendingRecord = undefined;
        const current = this.state.local.rows.find(candidate => candidate.kind === row.kind && candidate.id === row.id && !candidate.deletedAt);
        this.focusRecord(row.id);
        this.showRecord(row.id, current?.revision === row.revision ? row : undefined);
    };
    private openRequested = async (id: string, tab: string) => {
        const owner = this.owner, request = {};
        this.exactRequest = request;
        const current = () => this.current(owner) && this.onPage() && this.requestedRecord === id && this.exactRequest === request;
        const kind = tab === 'sleep' ? 'sleep' : tab === 'journal' ? 'body_journal' : 'health';
        try {
            const row = await owner.repo.get(kind, id);
            if (!current()) return;
            this.exactRequest = undefined;
            if (!row || row.userId !== owner.userId || row.deletedAt || row.data.contextPurged || row.data.privacyErased) {
                this.requestedRecord = undefined;
                this.updateUrl();
                this.props.ctx.toast(t('這筆紀錄已刪除或無法取得。'));
                this.loadScope();
                return;
            }
            this.coachRecordId = row.id;
            this.pendingRecord = row;
            this.setState(this.visibleView(this.viewForRecord(row, this.state, true), true), () => {
                if (!this.current(owner) || !this.onPage() || this.requestedRecord !== id) return;
                this.updateUrl(); this.openScopedRecord();
            });
        } catch {
            if (!current()) return;
            this.exactRequest = undefined;
            this.requestedRecord = undefined;
            this.updateUrl();
            this.props.ctx.toast(t('無法讀取本機資料。'));
            this.loadScope();
        }
    };
    private saveVisibleView = () => this.saveMeta('bodyView', this.visibleView(this.state, !!this.owner.repo?.readScopedView));
    current = (owner = this.owner) => this.mounted && owner === this.owner && owner.repo === this.props.ctx.repo && owner.userId === this.props.ctx.user.id && owner.generation === (this.props.ctx.privacyGeneration ?? 0);
    onPage = () => {
        if (typeof location === 'undefined') return false;
        const [path, query = ''] = location.hash.split('?');
        if (path === '#/body' || path === '#/body/') return true;
        const tab = path.slice('#/body/'.length);
        return path.startsWith('#/body/') && BODY_TABS.includes(tab) && (tab !== 'recovery' || new URLSearchParams(query).has('view'));
    };
    saveMeta = (key: string, value: unknown) => {
        const owner = this.owner;
        this.metaQueue = this.metaQueue.then(async () => { if (this.current(owner)) await owner.repo.meta(key, value, owner.generation); }).catch(() => {});
    };
    capturePosition = () => { if (this.ready && this.current()) void this.owner.repo.meta('bodyPosition', { top: window.scrollY, viewKey: bodyViewKey(this.state) }, this.owner.generation).catch(() => {}); };
    onScroll = () => { clearTimeout(this.timer); this.timer = setTimeout(this.capturePosition, 150); };
    currentView = () => {
        const { days, from, to } = this.state;
        return days !== 'all' && days !== 'custom' && !from && !to ? { ...this.state, ...bodyPeriod(days, today()) } : this.state;
    };
    onVisibility = () => {
        const date = today();
        if (document.visibilityState !== 'visible' || date === this.visibleDay) return;
        this.visibleDay = date;
        this.forceUpdate();
    };
    publishCoachContext = () => {
        const { ctx } = this.props, viewRange = this.currentView(), { tab, days } = viewRange;
        if (!ctx.publishPageCoach || !this.current()) return;
        const data = this.readingData();
        if (this.coachRepo !== ctx.repo) { this.coachRepo = ctx.repo; this.coachSignature = ''; this.coachRows = undefined; }
        if (this.coachRows !== data.own) { this.coachRows = data.own; this.coachInputRevision++; }
        const available = data.defs.filter(d => d[0] !== 'grip_strength' && (tab === 'vitals' ? vital.includes(d[0]) : !vital.includes(d[0])));
        const metric = tab === 'grip' ? 'grip_strength' : ['measurements', 'vitals'].includes(tab) ? available.some(d => d[0] === this.state.metric) ? this.state.metric : available[0]?.[0] || 'weight' : undefined;
        const selected = this.coachRecordId || this.requestedRecord ? data.own.find(row => row.id === (this.coachRecordId || this.requestedRecord) && ['health', 'sleep', 'body_journal'].includes(row.kind)) : undefined;
        const periodReady = days === 'all' || validDate(viewRange.from) && validDate(viewRange.to) && viewRange.from <= viewRange.to;
        const from = days === 'all' || !periodReady ? undefined : viewRange.from, to = days === 'all' || !periodReady ? undefined : viewRange.to;
        const view = { key: 'body:' + bodyViewKey(this.state) + (selected ? ':' + selected.id : ''), title: t('身體資訊'), from, to, autoAnalyze: false, inputRevision: String(this.coachInputRevision),
            hint: { tab, metric, source: 'all', days, from, to, periodReady, selectedFrom: viewRange.from, selectedTo: viewRange.to, timezone: getPreferences().timezone, ...(selected ? { recordId: selected.id, recordKind: selected.kind, recordDate: healthRecordDay(selected, getPreferences().timezone), recordRevision: selected.revision, recordSource: selected.data.provider } : {}) } };
        const signature = JSON.stringify([ctx.user.id, ctx.privacyGeneration ?? 0, view]);
        if (signature !== this.coachSignature) { this.coachSignature = signature; ctx.publishPageCoach(view); }
    };
    updateUrl = () => {
        if (typeof history === 'undefined' || !this.onPage()) return;
        const params = new URLSearchParams(location.hash.split('?')[1] || ''), returnTo = params.get('returnTo');
        this.lastHash = bodyViewUrl(this.state, this.requestedRecord);
        if (this.state.tab === 'recovery' && params.has('view')) this.lastHash += '&view=' + encodeURIComponent(params.get('view')!);
        if (validDate(this.state.to) && this.state.days !== 'custom' && (validDate(params.get('date')) || this.state.to !== today()))
            this.lastHash += '&date=' + this.state.to;
        if (returnTo && (returnTo.startsWith('/body/night?') || returnTo.startsWith('/body/recovery?'))) this.lastHash += '&returnTo=' + encodeURIComponent(returnTo);
        history.replaceState(history.state, '', this.lastHash);
    };
    async componentDidMount() {
        this.mounted = true;
        globalThis.document?.addEventListener('visibilitychange', this.onVisibility);
        this.publishCoachContext();
        const owner = this.owner, initial = bodyViewKey(this.state);
        let saved: BodyReadingView | undefined, position: { top: number; viewKey: string } | undefined;
        try { [saved, position] = await Promise.all([owner.repo.meta<BodyReadingView>('bodyView'), owner.repo.meta<typeof position>('bodyPosition')]); } catch {}
        if (!this.current(owner) || !this.onPage()) return;
        const unchanged = initial === bodyViewKey(this.state), tab = (this.props.tab || '').split('?')[0];
        const restore = !this.explicitUrl && unchanged;
        const view = restore ? bodyReadingView({ ...saved, ...(BODY_TABS.includes(tab) ? { tab } : {}) }, this.state) : this.state;
        // Older WebViews can restore the exact date bounds that the previous app saved.
        const dated = validDate(new URLSearchParams(this.lastHash.split('?')[1]).get('date'));
        const resumed = !dated && unchanged && !this.requestedRecord && saved && bodyViewKey(saved) === initial;
        const rolling = (restore || resumed) && view.days !== 'all' && view.days !== 'custom';
        const scoped = !!owner.repo?.readScopedView;
        const readableView = this.visibleView({ ...view, ...(rolling ? { from: '', to: '' } : {}) }, scoped);
        this.setState(readableView, () => {
            if (!this.current(owner) || !this.onPage()) return;
            this.hydrating = false; this.updateUrl(); this.saveVisibleView();
            if (scoped && this.requestedRecord) void this.openRequested(this.requestedRecord, this.state.tab);
            else this.loadScope();
            this.frame = requestAnimationFrame(() => {
                if (!this.current(owner) || !this.onPage()) return;
                if (this.requestedRecord && !scoped) { this.focusRecord(this.requestedRecord); this.showRecord(this.requestedRecord); }
                else if (unchanged && position?.viewKey === bodyViewKey(view) && Number.isFinite(position.top)) window.scrollTo({ top: Math.max(0, position.top), behavior: 'instant' });
                this.ready = true; window.addEventListener('scroll', this.onScroll, { passive: true }); window.addEventListener('pagehide', this.capturePosition);
            });
        });
    }
    componentWillUnmount() { this.capturePosition(); this.mounted = false; this.props.ctx.publishPageCoach?.(null); clearTimeout(this.timer); if (this.frame) cancelAnimationFrame(this.frame); window.removeEventListener('scroll', this.onScroll); window.removeEventListener('pagehide', this.capturePosition); globalThis.document?.removeEventListener('visibilitychange', this.onVisibility); }
    componentDidUpdate(previous: { ctx: UIContext; tab?: string }, state: BodyState) {
        if (previous.ctx.repo !== this.props.ctx.repo || previous.ctx.user.id !== this.props.ctx.user.id || (previous.ctx.privacyGeneration ?? 0) !== (this.props.ctx.privacyGeneration ?? 0)) {
            this.owner = { repo: this.props.ctx.repo, userId: this.props.ctx.user.id, generation: this.props.ctx.privacyGeneration ?? 0 };
            this.requestedRecord = undefined; this.coachRecordId = undefined; this.exactRequest = undefined; this.detailRequest = undefined; this.pendingRecord = undefined; this.scopeRequest = undefined;
            this.setState({ deletingId: undefined, deleteError: '', sleepRecordId: undefined, local: undefined }); this.publishCoachContext(); return;
        }
        if (this.onPage() && location.hash !== this.lastHash) {
            const hash = location.hash, url = bodyUrlView(hash, this.state), tab = hash.split('?')[0].split('/')[2];
            this.lastHash = hash;
            const requested = new URLSearchParams(hash.split('?')[1] || '').get('record');
            const row = this.props.ctx.rows.find(row => row.userId === this.props.ctx.user.id && !row.deletedAt && row.id === requested && ['health', 'sleep', 'body_journal'].includes(row.kind));
            const scoped = !!this.owner.repo?.readScopedView;
            this.requestedRecord = scoped ? requested || undefined : row?.id;
            this.exactRequest = undefined; this.detailRequest = undefined; this.pendingRecord = undefined;
            this.coachRecordId = row?.id;
            const view = row ? this.viewForRecord(row, url || this.state, scoped) : url || { ...this.state, ...(BODY_TABS.includes(tab) ? { tab } : {}) };
            const readable = this.visibleView(bodyReadingView(view, this.state), scoped);
            if (scoped && requested) void this.openRequested(requested, readable.tab);
            this.setState({ ...readable, sleepRecordId: undefined }, () => {
                if (!scoped && row && this.current() && this.onPage()) { this.focusRecord(row.id); this.showRecord(row.id); }
            });
            return;
        }
        if (!this.hydrating && bodyViewKey(state) !== bodyViewKey(this.state)) { this.updateUrl(); this.saveVisibleView(); }
        this.loadScope();
        this.publishCoachContext();
    }
    change = (patch: Partial<BodyState>) => {
        this.requestedRecord = undefined; this.coachRecordId = undefined; this.exactRequest = undefined; this.detailRequest = undefined; this.pendingRecord = undefined;
        const view = this.visibleView(bodyReadingView({ ...this.state, ...patch }, this.state), !!this.props.ctx.repo?.readScopedView);
        this.setState({ ...view, historyCount: view.tab==='sleep'?7:30, rangeFromChart: patch.rangeFromChart ?? false, sleepRecordId: patch.sleepRecordId });
    };
    focusRecord = (id: string) => {
        const element = Array.from(document.querySelectorAll<HTMLElement>('[data-body-record-id]')).find(element => element.dataset.bodyRecordId === id);
        if (!element) return;
        const details = element.closest('details'); if (details) details.open = true;
        window.scrollTo({ top: Math.max(0, window.scrollY + element.getBoundingClientRect().top - 96), behavior: 'instant' });
    };
    showRecord = (id: string, found?: RecordRow) => {
        const { ctx } = this.props;
        const rows = ctx.repo?.readScopedView ? this.readingData().own : ctx.rows;
        const row = found || rows.find(row => row.userId === ctx.user.id && !row.deletedAt && row.id === id && ['health', 'sleep', 'body_journal'].includes(row.kind));
        if (!row) { ctx.toast(t('這筆紀錄已刪除或無法取得。')); return; }
        if (ctx.repo?.readScopedView && !found) {
            const owner = this.owner, request = {};
            this.detailRequest = request;
            const current = () => this.current(owner) && this.onPage() && this.detailRequest === request;
            void owner.repo.get(row.kind, row.id).then(detail => {
                if (!current()) return;
                if (!detail || detail.userId !== owner.userId || detail.deletedAt || detail.data.contextPurged || detail.data.privacyErased) ctx.toast(t('這筆紀錄已刪除或無法取得。'));
                else this.showRecord(id, detail);
            }, () => { if (current()) ctx.toast(t('無法讀取本機資料。')); });
            return;
        }
        this.coachRecordId = row.id; this.publishCoachContext();
        this.capturePosition();
        if (row.kind === 'health' && row.data.metric === 'grip_strength' && row.data.provider === 'manual') {
            const test = summarizeGrip(rows, ctx.user.id).tests.find(test => test.sourceIds.includes(row.id));
            ctx.modal(c('編輯握力', 'Edit grip', '握力を編集'), <GripForm ctx={ctx} rows={test ? rows.filter(r => r.userId === ctx.user.id && r.kind === 'health' && !r.deletedAt && test.sourceIds.includes(r.id)) : [row]}/>); return;
        }
        ctx.modal(row.kind === 'sleep' ? t('睡眠紀錄')+' · '+healthSourceName(row.data) : row.kind === 'body_journal' ? t('編輯身體日記') : row.data.provider === 'manual' ? t('編輯量測') : t('量測紀錄'), row.kind === 'body_journal' ? <BodyJournalForm ctx={ctx} row={row}/> : row.data.provider === 'manual' ? row.kind === 'sleep' ? <SleepForm ctx={ctx} row={row}/> : <MeasurementForm ctx={ctx} row={row}/> : row.kind === 'sleep' ? <SleepForm ctx={ctx} row={row}/> : <RecordDetails data={row.data} rows={rows} showAllFields/>);
    };
    showSleepEpisode = (episode: RecordRow) => {
        const ctx = this.props.ctx, rows = ctx.repo?.readScopedView ? this.readingData().own : ctx.rows;
        this.capturePosition();
        openSleepEpisode(ctx, episode, rows, row => this.showRecord(row.id));
    };
    deleting = false;
    deleteMeasurement = async (id: string) => {
        const owner = this.owner, { ctx } = this.props;
        if (!this.current(owner) || this.deleting) return;
        const rows = ctx.repo?.readScopedView ? this.readingData().own : ctx.rows;
        const row = rows.find(row => row.id === id && row.kind === 'health' && row.userId === owner.userId && !row.deletedAt);
        if (!row) return;
        const label = definitions(ctx).find(def => def[0] === row.data.metric)?.[1] || row.data.metric;
        if (!confirm(t('刪除這筆量測？') + '\n' + [row.data.date, label, formatMeasurement(row.data.value, row.data.unit), measurementLabel(row.data)].filter(Boolean).join(' · '))) return;
        if (!this.current(owner) || !(ctx.repo?.readScopedView ? this.readingData().own : this.props.ctx.rows).includes(row)) return;
        this.deleting = true;
        this.setState({ deletingId: id, deleteError: '' });
        try {
            await ctx.write('health', {}, id, true);
            if (!this.current(owner)) return;
            if (this.requestedRecord === id) { this.requestedRecord = undefined; this.updateUrl(); }
            if (this.coachRecordId === id) this.coachRecordId = undefined;
            this.publishCoachContext();
        } catch (error: any) {
            if (this.current(owner)) this.setState({ deleteError: error.message });
        } finally {
            this.deleting = false;
            if (this.current(owner)) this.setState({ deletingId: undefined });
        }
    };
    deleteButton = (row: RecordRow) => <Button kind="danger icon small" disabled={!!this.state.deletingId} aria-busy={this.state.deletingId === row.id || undefined} title={t(this.state.deletingId === row.id ? '刪除中…' : '刪除')} aria-label={t(this.state.deletingId === row.id ? '刪除中…' : '刪除') + ' ' + row.data.date + ' ' + (this.readingData().defs.find(def => def[0] === row.data.metric)?.[1] || row.data.metric) + ' ' + formatMeasurement(row.data.value, row.data.unit)} onClick={() => this.deleteMeasurement(row.id)}><Icon name="trash" size={18}/></Button>;
    render() {
        const { ctx } = this.props, viewRange = this.currentView(), { tab, days, from, to } = viewRange, timezone = getPreferences().timezone;
        const scope = this.localScope();
        const local = scope && this.state.local?.key === scope.key && this.owner.repo === ctx.repo ? this.state.local : undefined;
        const reading = scope && (this.exactRequest || scope.queries.length > 0 && !local?.rows && !local?.error);
        const data = this.readingData(), { own, defs } = data;
        const available = defs.filter(d => d[0] !== 'grip_strength' && (tab === 'vitals' ? vital.includes(d[0]) : !vital.includes(d[0])));
        const metric = available.some(d => d[0] === this.state.metric) ? this.state.metric : available[0]?.[0] || 'weight';
        const chartPoints = data.byMetric.get(metric) || [];
        const relevant = tab === 'sleep' ? data.sleeps : tab === 'vitals' ? chartPoints : tab === 'measurements' ? data.measurements : [];
        const selected = relevant.filter(row => inBodyPeriod(row, viewRange, timezone));
        const requested = this.requestedRecord ? own.find(row => row.id === this.requestedRecord && ['health', 'sleep'].includes(row.kind)) : undefined;
        if (requested && inBodyPeriod(requested, viewRange, timezone) && !selected.some(row => row.id === requested.id || Array.isArray(row.data.displayEpisodeSourceIds) && row.data.displayEpisodeSourceIds.includes(requested.id))) selected.push(requested);
        const measurements = tab === 'measurements' ? selected.filter(row => row.kind === 'health').sort(healthRecordOrder) : [];
        const grouped = ['measurements', 'vitals'].includes(tab) ? this.metricGroups(metric) : [];
        const focusedSleep = tab === 'sleep' && this.state.sleepRecordId ? data.sleepAlternatives.find(row => (row.id === this.state.sleepRecordId || Array.isArray(row.data.displayEpisodeSourceIds) && row.data.displayEpisodeSourceIds.includes(this.state.sleepRecordId)) && inBodyPeriod(row, viewRange, timezone)) : undefined;
        const sleeps = tab === 'sleep' ? focusedSleep ? [focusedSleep] : selected : [];
        const sleepDay = (row: RecordRow) => healthRecordDay(row, timezone) || t('日期未提供');
        const diary = tab === 'journal' ? data.diary.filter(row => inBodyPeriod(row, viewRange, timezone)) : [];
        const entryDate = to && to !== today() ? to : undefined;
        const add = () => tab === 'grip' ? ctx.modal(c('記錄握力', 'Record grip', '握力を記録'), <GripForm ctx={{...ctx,rows:own}} defaultDate={to||today()} compact/>) : ctx.modal(tab === 'sleep' ? t('新增睡眠') : tab === 'journal' ? t('新增身體日記') : t('新增量測'), tab === 'sleep' ? <SleepForm ctx={ctx}/> : tab === 'journal' ? <BodyJournalForm ctx={ctx} defaultDate={entryDate}/> : tab === 'measurements' ? <MeasurementsForm ctx={ctx} defaultMetric={metric} defaultDate={entryDate}/> : <MeasurementForm ctx={ctx} defaultMetric={metric} defaultDate={entryDate}/>);
        const latest = new Map<string, RecordRow | undefined>([['weight:both', undefined], ['body_fat:both', undefined]]);
        for (const row of measurements) latest.set(row.data.metric + ':' + (row.data.side || 'both'), row);
        const historyCount = this.state.historyCount || (tab==='sleep'?7:30);
        const series = grouped.map(([group, rows]) => {
            const periodRows = rows.filter(row => inBodyPeriod(row, viewRange, timezone));
            const label = defs.find(d => d[0] === metric)?.[1] || metric, detail = measurementLabel(rows.at(-1)!.data);
            const showAll = scope ? undefined : () => this.change({ days: 'all', from: '', to: '' });
            if (tab === 'vitals') return <HealthTrendPanel key={group} label={metric==='hrv'?(group==='SDNN'?'HRV · SDNN':'HRV'):label} metric={metric} unit={metricUnitLabel(preferredUnit(rows[0].data.unit, getPreferences()))}
                points={this.chartPoints(rows, metric)}
                from={days === 'all' ? rows[0].data.date : from} to={days === 'all' ? rows.at(-1)!.data.date : to}
                onRangeChange={(from, to) => this.change({ days: 'custom', from, to, rangeFromChart: true })} onShowAll={showAll} onPoint={point => this.showRecord(point.id)}/>;
            if (!periodRows.length) return <section className="panel body-series" key={group}>
                <header className="body-series-header"><h2>{label}</h2>{grouped.length > 1 && detail && <p>{detail}</p>}</header>
                <div className="body-period-empty"><p>{t('這個期間沒有量測紀錄')}</p>{showAll && <Button kind="text" onClick={showAll}>{t('全部')}</Button>}</div>
            </section>;
            const first = periodRows[0], last = periodRows.at(-1)!;
            const shown = measurement(last.data.value, last.data.unit);
            return <section className="panel body-series" key={group}>
                <header className="body-series-header"><div className="body-series-value"><span>{label}</span><strong>{fmt(shown.value)} <small>{metricUnitLabel(shown.unit)}</small></strong></div><time>{metric === 'heart_rate' && metricPointDate(last) !== last.data.date ? dateTime(metricPointDate(last), { dateStyle: 'short', timeStyle: 'short' }) : last.data.date}</time>{grouped.length > 1 && detail && <p>{detail}</p>}</header>
                <MiniChart initialFrom={days === 'all' ? metric === 'heart_rate' ? metricPointDate(rows[0]) : rows[0].data.date : from} initialTo={days === 'all' ? metric === 'heart_rate' ? metricPointDate(rows.at(-1)!) : rows.at(-1)!.data.date : to} title={[label, detail].filter(Boolean).join(' · ')} unit={metricUnitLabel(preferredUnit(first.data.unit, getPreferences()))} points={this.chartPoints(rows, metric)} onRangeChange={(first: { day: string }, last: { day: string }) => { if (first && last) this.change({ days: 'custom', from: first.day, to: last.day, rangeFromChart: true }); }} onPoint={(point: { id: string }) => this.showRecord(point.id)}/>
            </section>;
        });
        const metricTitle=(code:string,label:string)=>({hrv:'HRV',rhr:c('靜息心率','Resting HR','安静時心拍数'),heart_rate:c('心率','Heart rate','心拍数'),respiratory_rate:c('呼吸','Respiration','呼吸数'),skin_temperature:c('皮溫','Skin temp.','皮膚温度'),temperature:c('體溫','Temperature','体温'),spo2:c('血氧','SpO₂','血中酸素'),recovery_score:c('恢復分數','Recovery','回復'),strain:c('負荷','Strain','負荷')} as Record<string,string>)[code]||label;
        const returnTo=new URLSearchParams((typeof location==='undefined'?'':location.hash).split('?')[1]||'').get('returnTo');
        const backHref=tab==='recovery'?'/body/recovery?date='+(to||today()):returnTo&&(returnTo.startsWith('/body/night?')||returnTo.startsWith('/body/recovery?'))?returnTo:undefined;
        return <div className={'body-page body-page-' + tab}><HealthNavigation active={tab} titleControl={tab==='vitals'?<select className="health-title-select" aria-label={t('指標')} value={metric} onChange={e=>this.change({metric:e.target.value})}>{available.map(([code,label])=><option key={code} value={code}>{metricTitle(code,label)}</option>)}</select>:undefined} headerActions={tab!=='recovery'?<>{tab==='sleep'&&<button className="health-tool health-period-trigger" type="button" aria-label={t('睡眠期間')} onClick={()=>ctx.modal(t('睡眠期間'),<SleepPeriodDialog initial={{days,from,to}} allowAll={!scope} onApply={value=>{this.change({...value,rangeFromChart:false});ctx.close();}}/>)}>{days==='all'?t('全部'):days==='custom'?t('期間'):days+t('天')}</button>}<button className="health-tool health-tool-primary" type="button" aria-label={t(tab==='sleep'?'記錄睡眠':tab==='journal'?'記日誌':tab==='grip'?'記錄握力':'新增量測')} onClick={add}><Icon name="plus" size={20}/></button></>:undefined} title={tab==='recovery'?c('訓練恢復','Training recovery','トレーニング回復分析'):tab==='vitals'?defs.find(d=>d[0]===metric)?.[1]:undefined} backHref={backHref} day={to||today()} onDevice={()=>ctx.modal('資料同步',<HealthDeviceStatus ctx={ctx}/>)}>{tab==='sleep'&&<Button kind="text" onClick={()=>ctx.modal(t('匯入身體 CSV'),<HealthImport ctx={ctx} kind="sleep"/>)}>{t('匯入 CSV')}</Button>}</HealthNavigation>
            {tab !== 'recovery' && tab!=='sleep' && <div className="body-controls" data-body-controls>
                {tab==='measurements'&&<div className="body-data-picker"><label className="body-measurement-select"><span>{t('指標')}</span><select aria-label={t('指標')} data-ux-action="choose_health_metric" value={metric} onChange={e=>this.change({metric:e.target.value})}>{available.map(d=><option key={d[0]} value={d[0]}>{d[1]}</option>)}</select></label></div>}
                <div className="body-range-row"><HealthPeriod days={days} from={from} to={to} extended allowAll={!scope} selectOnNarrow={tab==='grip'} onChange={value=>this.change({...value,rangeFromChart:false})}/><BodyActions>
                    <Button kind="text" onClick={() => ctx.modal(t('匯入身體 CSV'), <HealthImport ctx={ctx} kind={tab === 'sleep' ? 'sleep' : tab === 'journal' ? 'body_journal' : 'health'}/>)}>{t('匯入 CSV')}</Button>
                    {tab === 'journal' && <BodyQuestionsButton ctx={ctx}/>}
                    {tab === 'measurements' && <Button kind="text" onClick={() => ctx.modal(t('自訂量測項目'), <form onSubmit={async e => { e.preventDefault(); const d = formData(e.currentTarget); await ctx.write('metrics', { code: String(d.code), label: d.label, unit: d.unit }); ctx.close(); }}><Field label={t('代碼（英文或自訂識別）')} name="code" required/><Field label={t('顯示名稱')} name="label" required/><Field label={t('單位')} name="unit" required/><div className="form-actions"><Button kind="primary" type="submit">{t('新增指標')}</Button></div></form>)}>{t('自訂項目')}</Button>}
                </BodyActions></div>

            </div>}
            {tab !== 'recovery' && days !== 'all' && !(from && to && from <= to) && <p className="small" data-body-period>{t('請選擇開始與結束日期。')}</p>}
            {this.state.deleteError && <p role="alert" className="error-box">{t(this.state.deleteError)}</p>}
            {reading ? <p className="loading-state" role="status">{t('載入中…')}</p> : local?.error ? <>
                <p role="alert" className="error-box">{t(local.error)}</p><Button onClick={() => { this.scopeRequest = undefined; this.setState({ local: undefined }, this.loadScope); }}>{t('重試')}</Button>
            </> : scope && !scope.queries.length ? null : tab === 'recovery' ? <RecoveryPanel rows={[...data.own,...ctx.rows.filter(row=>row.kind==='preferences')]} userId={ctx.user.id} selectedDate={to || undefined}
                onDateChange={date => this.change({ days: 'custom', from: date, to: date })}
                onJournal={(row, date) => ctx.modal(c('記錄狀態', 'Log how you feel', '体調を記録'), <BodyJournalForm ctx={ctx} row={row || undefined} defaultDate={date}/>)}
                onSleep={row => { const day = healthRecordDay(row, timezone); this.change({ tab: 'sleep', days: 'custom', from: day, to: day, sleepRecordId: row.id }); }} onSources={() => ctx.goto('/settings/preferences')} onSync={() => ctx.modal('資料同步',<HealthDeviceStatus ctx={ctx}/>)}/> : tab === 'grip' ? <GripStrength ctx={scope ? { ...ctx, rows: own } : ctx} from={days === 'all' ? '' : from} to={days === 'all' ? '' : to}/> : (tab === 'measurements' || tab === 'vitals') ? <>
                <div className={tab === 'measurements' ? 'body-measurements-layout' : undefined}>
                    <div className="body-trends">{series}{!chartPoints.length && <section className="body-empty"><h3>{defs.find(d => d[0] === metric)?.[1] || metric}</h3><p>{t('這個期間沒有量測紀錄')}</p>{tab === 'vitals' ? <Button kind="text" onClick={() => ctx.goto('/settings/connections')}>{t('查看連線狀態')}<Icon name="arrow" size={16}/></Button> : <Button kind="text" onClick={add}>{t('新增一筆')}<Icon name="plus" size={16}/></Button>}</section>}</div>
                    {tab === 'measurements' && <section className="panel body-measurement-history"><div className="section-heading"><h2>{t('量測紀錄')}</h2><span className="small">{measurements.length} {t('筆')}</span></div>
                        {measurements.length ? <div className="metric-rows body-history-rows">{measurements.slice().reverse().slice(0, historyCount).map(row => <div className="body-health-row" key={row.id} data-body-record-id={row.id}><button className="body-health-details" onClick={() => this.showRecord(row.id)}>
                            <span className="body-history-date">{row.data.date}{row.data.measuredAt && Number.isFinite(Date.parse(row.data.measuredAt)) && <small>{dateTime(row.data.measuredAt, { dateStyle: undefined, timeStyle: 'short' })}</small>}</span>
                            <span className="body-history-metric">{defs.find(def => def[0] === row.data.metric)?.[1] || row.data.metric}{measurementLabel(row.data) && <small>{measurementLabel(row.data)}</small>}{row.data.note && <small>{row.data.note}</small>}</span>
                            <strong>{formatMeasurement(row.data.value, row.data.unit)}</strong>
                        </button>{this.deleteButton(row)}</div>)}</div> : <p className="small">{t('尚未記錄')}</p>}
                        {measurements.length > historyCount && <Button kind="text small" onClick={() => this.setState({ historyCount: historyCount + 30 })}>{t('顯示更多')}</Button>}
                    </section>}
                </div>
                {tab === 'measurements' && <details className="body-latest"><summary>{t('最新量測')}</summary><div className="body-latest-values">{[...latest].map(([key, row]) => {
                    const code = key.split(':')[0], label = defs.find(def => def[0] === code)?.[1] || code;
                    const side = row?.data.side && row.data.side !== 'both' ? ' · ' + displayValue(row.data.side, 'side') : '';
                    return <button key={key} className={metric === code ? 'selected' : ''} aria-pressed={metric === code} aria-label={t('查看趨勢') + ' ' + label + side} onClick={() => this.change({ metric: code })}><span>{label}{side}</span><strong>{row ? formatMeasurement(row.data.value, row.data.unit) : '—'}</strong><small>{row?.data.date || t('尚未記錄')}</small>{row && measurementLabel(row.data) && <small>{measurementLabel(row.data)}</small>}</button>;
                })}</div></details>}
            </> : tab === 'sleep' ? <><section className="sleep-history" aria-label="近期睡眠">{sleeps.slice(0, historyCount).map((row, index) => <SleepTimeline key={row.id} row={row} rows={data.displayRows} loadSignals={this.loadSleepSignals} day={sleepDay(row)} expanded={!!focusedSleep||index===0} onDetails={selected => this.showSleepEpisode(selected || row)}/>)}</section>{sleeps.length > historyCount && <Button kind="text small" onClick={() => this.setState({ historyCount: historyCount + 7 })}>{t('顯示更多')}</Button>}{!sleeps.length && <section className="body-empty"><h3>{t('這個期間沒有睡眠紀錄')}</h3><Button kind="text" onClick={() => ctx.goto('/settings/connections')}>{t('查看連線狀態')}<Icon name="arrow" size={16}/></Button></section>}</> : <><div className="body-journal-grid">{diary.map(row => <section className="panel body-journal-card" key={row.id} data-body-record-id={row.id}><div className="section-heading"><h3>{row.data.date}</h3><Button kind="small" onClick={() => this.showRecord(row.id)}>{t('編輯')}</Button></div><div className="body-journal-values"><div className="inline-metrics"><span>{t('精神')}<b>{fmt(row.data.energy)}</b></span><span>{t('疲勞')}<b>{fmt(row.data.fatigue)}</b></span><span>{t('壓力')}<b>{fmt(row.data.stress)}</b></span></div><BodyQuestionAnswers answers={row.data.answers} compact/></div>{row.data.discomfort && <p className="body-journal-discomfort">{t`不適：${row.data.discomfort}`}</p>}{row.data.note && <p className="preserve body-journal-note">{row.data.note}</p>}</section>)}</div>{!diary.length && <section className="body-empty"><h3>{t('這個期間沒有身體日記')}</h3><Button kind="text" onClick={add}>{t('寫日記')}<Icon name="plus" size={16}/></Button></section>}</>}
        </div>;
    }
}
