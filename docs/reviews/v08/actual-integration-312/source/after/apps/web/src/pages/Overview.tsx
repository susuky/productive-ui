import {OverviewMetricSettings} from '../components/OverviewMetricSettings.tsx';
import {dailyOverviewReading} from '../lib/daily-health.ts';
import {TodayOverview} from '../components/TodayOverview.tsx';
import {OverviewBlock} from '../components/OverviewBlocks.tsx';
import * as React from 'react';
import './Overview.css';
import { today, measurement, getPreferences,dateTime,readingStamp,number } from '../lib/preferences.ts';
import { t } from '../lib/i18n.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { SavedAnalysisChart } from '../components/SavedAnalysisChart.tsx';
import { pinnedAnalysisCharts } from '../lib/analysis-display.ts';
import { FollowUpDue } from '../components/CoachFollowUps.tsx';
import { ProactiveOverview } from '../components/ProactiveOverview.tsx';
import { Button, Icon } from '../components/ui.tsx';
import { OverviewActivityChart } from '../components/OverviewActivityChart.tsx';
import { RecordDetails } from '../components/RecordDetails.tsx';
import type { UIContext } from '../lib/context.ts';
import { id } from '../../../../packages/domain/types.ts';
import { bodyRecordUrl, bodyMetricUrl, healthDefinitions, visibleHealthGroups, visibleMeasurementConditions } from '../lib/health-reading.ts';
import { overviewDetailReadings, overviewMetrics, saveOverviewMetric, journalPeriodUrl,overviewCardReading,healthReadingDigits } from '../lib/overview-reading.ts';
import { sessionDisplayName, displayValue } from '../lib/presentation.ts';
import { dayMove, fmt } from '../lib/api.ts';

// A route change remounts Overview, but does not change its immutable record snapshot.
type OverviewCache = { day: string; timezone: string; owner: string; generation: number; at: number } & ReturnType<typeof overviewDetailReadings>;
const overviewCache = new WeakMap<UIContext['rows'], OverviewCache>();

export class Overview extends React.Component<{ ctx: UIContext }, { busy: boolean; error: string }> {
    state = { busy: false, error: '' };
    preferenceId = id();
    saving = false;
    mounted = false;
    ready = false;
    frame?: number;
    timer?: ReturnType<typeof setTimeout>;
    coachRows?: UIContext['rows'];
    coachRepo?: UIContext['repo'];
    coachInputRevision = 0;
    coachSignature = '';
    private readHealth(own: UIContext['rows'], day: string, timezone: string, selected: string[]) {
        const { ctx } = this.props, owner = ctx.user.id, generation = ctx.privacyGeneration ?? 0, now = Date.now();
        const cached = overviewCache.get(ctx.rows);
        const changing = own.some(row => row.kind === 'activities' && ['active','paused'].includes(row.data.status)
            || row.kind === 'sleep' && Date.parse(row.data.endAt) > now
            || row.kind === 'health' && row.data.measurementPoint === 'morning_seated' && Date.parse(row.data.measuredAt) > now);
        if (!changing && cached?.day === day && cached.timezone === timezone && cached.owner === owner && cached.generation === generation && now >= cached.at && now - cached.at < 60_000) return cached;
        const result = { day, timezone, owner, generation, at: now, ...overviewDetailReadings(own, owner, day, timezone, [...new Set([...selected,'edwards_trimp','heart_rate','respiratory_rate','spo2','skin_temperature'])]) };
        if (!changing) overviewCache.set(ctx.rows, result);
        return result;
    }
    owner = { repo: this.props.ctx.repo, userId: this.props.ctx.user.id, generation: this.props.ctx.privacyGeneration ?? 0 };
    current = (owner = this.owner) => this.mounted && owner === this.owner && owner.repo === this.props.ctx.repo && owner.userId === this.props.ctx.user.id && owner.generation === (this.props.ctx.privacyGeneration ?? 0);
    onPage = () => typeof location !== 'undefined' && location.hash.split('?')[0] === '#/overview';
    capturePosition = () => { if (this.ready && this.current()) void this.owner.repo.meta('overviewPosition', { top: window.scrollY }, this.owner.generation).catch(() => {}); };
    onScroll = () => { clearTimeout(this.timer); this.timer = setTimeout(this.capturePosition, 150); };
    publishCoachContext = () => {
        const { ctx } = this.props;
        if (!ctx.publishPageCoach || !this.current()) return;
        if (this.coachRepo !== ctx.repo) { this.coachRepo = ctx.repo; this.coachSignature = ''; this.coachRows = undefined; }
        if (this.coachRows !== ctx.rows) { this.coachRows = ctx.rows; this.coachInputRevision++; }
        const to = today(), from = dayMove(to, -27);
        const view = { key: `overview:${from}:${to}`, title: t('總覽'), from, to, autoAnalyze: false, inputRevision: String(this.coachInputRevision), hint: { from, to, metrics: overviewMetrics(ctx.rows, ctx.user.id), timezone: getPreferences().timezone } };
        const signature = JSON.stringify([ctx.user.id, ctx.privacyGeneration ?? 0, view]);
        if (signature !== this.coachSignature) { this.coachSignature = signature; ctx.publishPageCoach(view); }
    };
    async componentDidMount() {
        this.mounted = true;
        this.publishCoachContext();
        const owner = this.owner;
        let saved: { top?: number } | undefined;
        try { saved = await this.owner.repo.meta('overviewPosition'); } catch {}
        if (!this.current(owner) || !this.onPage()) return;
        this.frame = requestAnimationFrame(() => {
            if (!this.current(owner) || !this.onPage()) return;
            if (Number.isFinite(saved?.top)) window.scrollTo({ top: Math.max(0, saved!.top!), behavior: 'instant' });
            this.ready = true; window.addEventListener('scroll', this.onScroll, { passive: true });
        });
    }
    componentDidUpdate(previous: { ctx: UIContext }) {
        if (previous.ctx.repo !== this.props.ctx.repo || previous.ctx.user.id !== this.props.ctx.user.id || (previous.ctx.privacyGeneration ?? 0) !== (this.props.ctx.privacyGeneration ?? 0)) {
            this.owner = { repo: this.props.ctx.repo, userId: this.props.ctx.user.id, generation: this.props.ctx.privacyGeneration ?? 0 }; this.saving = false; this.setState({ busy: false, error: '' });
        }
        this.publishCoachContext();
    }
    componentWillUnmount() { this.capturePosition(); this.mounted = false; this.props.ctx.publishPageCoach?.(null); clearTimeout(this.timer); if (this.frame) cancelAnimationFrame(this.frame); window.removeEventListener('scroll', this.onScroll); }
    selectMetric = async (code: string, selected: boolean) => {
        if (this.saving || !this.current()) return;
        this.saving = true; this.setState({ busy: true, error: '' });
        const ctx = this.props.ctx, owner = this.owner, current = () => this.current(owner);
        try { await saveOverviewMetric(ctx, code, selected, this.preferenceId, current); }
        catch (error: any) { if (current()) this.setState({ error: error.message }); }
        finally { if (current()) { this.saving = false; this.setState({ busy: false }); } }
    };
    openRecord = (id: string) => {
        const ctx = this.props.ctx;
        const row = ctx.rows.find(row => row.userId === ctx.user.id && row.id === id && !row.deletedAt && ['health', 'sleep'].includes(row.kind));
        if (!row) { ctx.toast(t('這筆紀錄已刪除或無法取得。')); return; }
        this.capturePosition();
        ctx.modal(t('紀錄明細'), <><RecordDetails data={row.data} rows={ctx.rows}/><div className="form-actions"><Button onClick={() => { ctx.close(); ctx.goto(bodyRecordUrl(row)); }}>{t('在身體頁查看')}</Button></div></>);
    };
    render() {
        const { ctx } = this.props, timezone = getPreferences().timezone;
        const own = ctx.rows.filter(row => row.userId === ctx.user.id && !row.deletedAt);
        const sessions = own.filter(row => row.kind === 'sessions').sort((a, b) => b.data.date.localeCompare(a.data.date) || b.createdAt.localeCompare(a.createdAt));
        const to = today(), from = dayMove(to, -27), recent = sessions.filter(row => row.data.date >= from && row.data.date <= to);
        const recentTraining = sessions.filter(row => row.data.date !== to);
        const sessionDates = new Map(sessions.filter(row => row.data.status !== 'skipped').map(row => [row.id, row.data.date])), counts = new Map<string, number>(), daily = new Map<string, number>();
        for (const row of own) if (row.kind === 'sets' && row.data.status !== 'planned' && sessionDates.has(row.data.sessionId)) { const day = sessionDates.get(row.data.sessionId)!; counts.set(row.data.sessionId, (counts.get(row.data.sessionId) || 0) + 1); daily.set(day, (daily.get(day) || 0) + 1); }
        const recordedRecent = recent.filter(row => row.data.status !== 'skipped' && ((counts.get(row.id) || 0) > 0 || row.data.competition?.attempts?.some((attempt: any) => ['good', 'bad'].includes(attempt.status))));
        const setCount = recordedRecent.reduce((sum, row) => sum + (counts.get(row.id) || 0), 0);
        const oldestRecordedDay = [...daily.keys()].filter(day => day <= to).sort()[0] || from;
        const activityFrom = oldestRecordedDay < from ? oldestRecordedDay : from;
        const activityDays = Math.round((Date.parse(to) - Date.parse(activityFrom)) / 86400000) + 1;
        const activity = Array.from({ length: activityDays }, (_, i) => { const date = dayMove(activityFrom, i); return { date, value: daily.get(date) || 0 }; });
        const definitions = healthDefinitions(own, ctx.user.id), selected = overviewMetrics(own, ctx.user.id);
        const options = new Map<string, string>([['training', t('訓練天數')], ['sleep', t('睡眠')], ...definitions.map(([code, label]): [string, string] => [code, label])]);
        for (const metric of selected) if (!options.has(metric)) options.set(metric, metric);
        const customized = own.some(row => row.kind === 'preferences' && row.data.key === 'overview_metrics');
        const showTrainingActivity = sessions.length > 0 && selected.includes('training');
        const healthView=this.readHealth(own,to,timezone,selected),{details,daily:dailySummary}=healthView, pinned = pinnedAnalysisCharts(own, ctx.user.id).filter(chart => chart.run.data.workflow !== 'A12' && !(showTrainingActivity && setCount > 0 && chart.run.data.workflow === 'A01' && chart.series.name === '記錄組數'));
        const metricCards=details.filter(code=>selected.includes(code)&&code!=='edwards_trimp'&&!(code==='steps'&&dailySummary.steps.steps!=null)&&!(code==='total_energy_kcal'&&(dailySummary.energy??dailySummary.energyKnown)!=null)).filter(code=>customized||overviewCardReading(healthView,code,to)!=null).map(code=>{
            const reading=overviewCardReading(healthView,code,to),label=code==='respiratory_rate_estimated'?(reading?.row?.data.metric==='respiratory_rate'?'呼吸率':'呼吸率估計'):options.get(code)||code;
            const shown=reading?measurement(reading.value,reading.unit):null;
            const title=code==='vo2max'&&reading?.estimated?label+'（估計）':label;
            const route=reading?.route|| (code==='vo2max'?'/body/healthspan?date='+to:code==='edwards_trimp'?'/body/today?date='+to:code==='respiratory_rate_estimated'?bodyMetricUrl('respiratory_rate'):bodyMetricUrl(code));
            return <OverviewBlock key={code} blockId={'metric:'+code} title={title} width={3}><button className="overview-metric" data-overview-metric={code} data-overview-record-id={reading?.row?.id} onClick={()=>ctx.goto(route)}><span>{title}</span><strong>{shown?number(shown.value,healthReadingDigits(code)):'—'}{shown&&<small>{shown.unit}</small>}</strong>{reading?readingStamp(reading.date,to,reading.time)&&<time className="reading-date" dateTime={reading.time||reading.date}>{readingStamp(reading.date,to,reading.time)}</time>:code==='vo2max'?<small className="overview-metric-action">{t('資料不足')}</small>:null}</button></OverviewBlock>;
        });
        const metricSettings=<OverviewMetricSettings options={options} selected={selected} busy={this.state.busy} error={this.state.error} onChange={(code,enabled)=>void this.selectMetric(code,enabled)}/>;
        return <div className="overview-page">
            <TodayOverview ctx={ctx} healthSummary={dailySummary} healthView={healthView} settings={metricSettings} logActionsInTrends={showTrainingActivity}>{emptyLogAction => <>
            {metricCards}
            {showTrainingActivity && <OverviewBlock blockId="training-trend" title={t("訓練趨勢")} width={6}><section className="overview-activity" data-overview-metric="training">
                <div className="section-heading"><div><h2>{t('訓練趨勢')}</h2><p className="overview-training-total"><span>{t('最近 28 天')} · </span><strong>{new Set(recordedRecent.map(row => row.data.date)).size}</strong> {t('天訓練')} <span>· {t`${setCount} 組`}</span></p></div><div className="today-trend-actions"><Button kind="text small" aria-label={t('查看期間紀錄')} onClick={() => { this.capturePosition(); ctx.goto(journalPeriodUrl(from, to)); }}><span className="today-trend-action-label">{emptyLogAction ? t('日誌') : t('查看期間紀錄')}</span><Icon name="arrow" size={14}/></Button>{emptyLogAction}</div></div>
                {daily.size ? <OverviewActivityChart points={activity} initialFrom={from} initialTo={to} onPoint={point => { this.capturePosition(); ctx.goto(journalPeriodUrl(point.date, point.date)); }}/> : <p className="overview-no-activity">{t('這段期間尚未記錄組數')}</p>}
            </section></OverviewBlock>}
            {recentTraining.length > 0 && <OverviewBlock blockId="recent-training" title={t("最近訓練")} width={6}><section className="overview-recent">
                <div className="section-heading"><h2>{t('最近訓練')}</h2><Button kind="text small" onClick={() => { this.capturePosition(); ctx.goto(journalPeriodUrl(sessions[sessions.length - 1].data.date, sessions[0].data.date)); }}>{t('查看全部')}<Icon name="arrow" size={14}/></Button></div>
                {recentTraining.slice(0, 3).map(row => <button className="overview-session" key={row.id} data-overview-session-id={row.id} onClick={() => { this.capturePosition(); ctx.goto(row.data.status === 'active' ? '/train?session=' + encodeURIComponent(row.id) : '/journal?session=' + row.id); }}>
                    <time>{row.data.date.slice(5)}</time><strong>{sessionDisplayName(row.data) || t('訓練')}</strong><span>{row.data.status === 'active' ? c('進行中', 'In progress', '進行中') : t`${counts.get(row.id) || 0} 組`}</span><Icon name="arrow" size={16}/>
                </button>)}
            </section></OverviewBlock>}
            {pinned.map(chart => <OverviewBlock key={chart.run.id+":"+chart.index} blockId={"chart:"+chart.run.id+":"+chart.index} title={chart.series.name} width={6}><SavedAnalysisChart ctx={ctx} run={chart.run} index={chart.index} overview/></OverviewBlock>)}
            </>}</TodayOverview><FollowUpDue ctx={ctx}/><ProactiveOverview ctx={ctx}/>
        </div>;
    }
}
