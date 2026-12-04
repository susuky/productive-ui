import {dailyOverviewReading} from '../lib/daily-health.ts';
import {TodayOverview} from '../components/TodayOverview.tsx';
import {OverviewBlock} from '../components/OverviewBlocks.tsx';
import {openVo2Profile} from '../components/PhysiologyProfileForm.tsx';
import {healthDisplay} from '../lib/health-display.ts';
import * as React from 'react';
import { latestPreference } from '../../../../packages/domain/preferences.ts';
import { sleepInterval } from '../../../../packages/domain/sleep.ts';
import { id } from '../../../../packages/domain/types.ts';
import type { RecordRow } from '../../../../packages/domain/types.ts';
import { Button, Icon } from '../components/ui.tsx';
import { dayMove, fmt } from '../lib/api.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import type { UIContext } from '../lib/context.ts';
import { bodyMetricUrl, bodyRecordUrl, healthDefinitions, healthRecordDay, healthRecordOrder, preferredBodyReadings } from '../lib/health-reading.ts';
import { t } from '../lib/i18n.ts';
import { overviewDetailReadings, overviewMetrics, saveOverviewMetric,overviewCardReading,healthReadingDigits } from '../lib/overview-reading.ts';
import { getPreferences, measurement, today,dateTime,readingStamp,number } from '../lib/preferences.ts';
import './Overview.css';

function overviewData(ctx: UIContext, date: string, timezone: string) {
    const own = ctx.rows.filter(row => row.userId === ctx.user.id && !row.deletedAt && !row.data.privacyErased && !row.data.contextPurged);
    const report = latestPreference(own, 'dashboard')?.data.reportTemplateId;
    const from = dayMove(date, -6);
    const selected = overviewMetrics(own, ctx.user.id).filter(code => code !== 'training');
    const view=overviewDetailReadings(own,ctx.user.id,date,timezone,selected),summary=view.daily;
    const labels=new Map([['sleep',t('睡眠')],...healthDefinitions(own,ctx.user.id).map(([code,label]):[string,string]=>[code,label])]);
    for(const code of selected)if(!labels.has(code))labels.set(code,code);
    const metrics=view.details.map(code=>({code,reading:overviewCardReading(view,code,date),label:labels.get(code)||code}));
    return { report, metrics, labels, selected, summary };
}

export function NativeOverview({ ctx }: { ctx: UIContext }) {
    const date = today(), { timezone, locale } = getPreferences();
    const data = React.useMemo(() => overviewData(ctx, date, timezone), [ctx.rows, ctx.user.id, date, timezone, locale]);
    const { report, metrics, labels, selected, summary } = data;
    const latest = React.useRef(ctx); latest.current = ctx;
    const mounted = React.useRef(false), saving = React.useRef(false);
    React.useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const [preferenceId] = React.useState(id);
    const [busy, setBusy] = React.useState(false), [error, setError] = React.useState(''), [showMetrics, setShowMetrics] = React.useState(false);
    const current = () => mounted.current && latest.current.repo === ctx.repo && latest.current.user.id === ctx.user.id && latest.current.privacyGeneration === ctx.privacyGeneration;
    const selectMetric = async (code: string, enabled: boolean) => {
        if (saving.current || !current()) return;
        saving.current = true; setBusy(true); setError('');
        try { await saveOverviewMetric(ctx, code, enabled, preferenceId, current); }
        catch (error: any) { if (current()) setError(error.message); }
        finally { saving.current = false; if (current()) setBusy(false); }
    };
    const settings=<details className="overview-metric-settings" data-overview-metrics onToggle={event=>setShowMetrics(event.currentTarget.open)}><summary>{t('選擇總覽指標')}</summary>{showMetrics&&<div className="toolbar">{[...labels].filter(([code])=>code!=='atlas_recovery_score'&&code!=='night_hrv').map(([code,label])=><label className="checkbox" key={code}><input type="checkbox" checked={selected.includes(code)} disabled={busy} onChange={e=>void selectMetric(code,e.target.checked)}/>{label}</label>)}</div>}{error&&<p role="alert" className="error-box">{t(error)}</p>}</details>;
    return <div className="overview-page native-overview"><TodayOverview ctx={ctx} healthSummary={summary} settings={settings}>
        {metrics.map(({code,reading,label})=>{
            const shown=reading?measurement(reading.value,reading.unit):null;
            const title=code==='respiratory_rate_estimated'?'呼吸率':code==='vo2max'&&reading?.estimated?label+'（估計）':label;
            const route=reading?.route||(code==='vo2max'?'/body/healthspan?date='+date:code==='edwards_trimp'?'/body/today?date='+date:bodyMetricUrl(code==='respiratory_rate_estimated'?'respiratory_rate':code));
            return <OverviewBlock key={code} blockId={'metric:'+code} title={title} width={3}><button type="button" className="overview-metric" data-overview-metric={code} data-overview-record-id={reading?.row?.id} onClick={()=>code==='vo2max'&&!reading?openVo2Profile(ctx):ctx.goto(route)}><span>{title}</span><strong>{shown?number(shown.value,healthReadingDigits(code)):'—'}{shown&&<small>{shown.unit}</small>}</strong>{reading?readingStamp(reading.date,date,reading.time)&&<time className="reading-date" dateTime={reading.time||reading.date}>{readingStamp(reading.date,date,reading.time)}</time>:code==='vo2max'?<small className="overview-metric-action">{t('填寫資料')}</small>:null}</button></OverviewBlock>;
        })}
        {report&&<OverviewBlock blockId="report" title={c('自訂總覽','Custom dashboard','カスタム概要')} width={6}><Button kind="text" onClick={()=>ctx.goto('/reports/'+encodeURIComponent(report))}>{c('自訂總覽','Custom dashboard','カスタム概要')}<Icon name="arrow" size={16}/></Button></OverviewBlock>}
    </TodayOverview></div>;
}
