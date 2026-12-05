import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import type {RecordQuery} from '../../../../packages/storage/repository.ts';
import {validDate} from '../../../../packages/domain/validate.ts';
import {dailyHrvTrend,dailyRecoveryHistory} from '../lib/daily-recovery.ts';
import {dailyHealthSummary} from '../lib/daily-health.ts';
import {recoveryPendingText,nightHrvPendingText,samsungEnergyHistory,recoveryScoreBand,recoveryBandText} from '../lib/daily-health-status.ts';
import {NightHrvStatus} from '../components/NightHrvStatus.tsx';
import {useScopedRows} from '../lib/scoped-records.ts';
import {dayMove} from '../lib/api.ts';
import {today,getPreferences,number,dateTime} from '../lib/preferences.ts';
import {healthSourceLabel,healthSourceName} from '../lib/health-provenance.ts';
import {HealthPeriod,type HealthPeriodValue} from '../components/HealthPeriod.tsx';
import {HealthNavigation} from '../components/HealthNavigation.tsx';
import {HealthDeviceStatus} from '../components/HealthDeviceStatus.tsx';
import {DailyTrend} from '../components/WellnessCharts.tsx';
import {Button,Icon} from '../components/ui.tsx';
import {coachText as c} from '../lib/coach-copy.ts';
import {RecoveryQuality} from '../components/RecoveryQuality.tsx';
import {RecoveryFreshness} from '../components/RecoveryFreshness.tsx';
import './Wellness.css';
import './DailyHealthDetail.css';

export function DailyHealthDetail({ctx,route}:{ctx:UIContext;route:string}){
    const params=new URLSearchParams(route.split('?')[1]||''),recovery=route.split('?')[0]==='/body/recovery';
    const metric=recovery?'recovery':params.get('metric')==='rhr'?'rhr':'hrv';
    const selectedDay=validDate(params.get('date'))?params.get('date')!:today();
    const days=['7','28','90','custom'].includes(params.get('days')||'')?params.get('days')!:'28';
    const day=days==='custom'&&validDate(params.get('to'))?params.get('to')!:selectedDay;
    const from=days==='custom'&&validDate(params.get('from'))&&params.get('from')!<=day?params.get('from')!:dayMove(day,-(Number(days)||28)+1),{timezone}=getPreferences();
    const scopes:RecordQuery[]=[{kinds:['preferences','metrics']},{kinds:['sleep'],from:dayMove(from,-31),to:dayMove(day,1)},...['hrv','night_hrv','rhr','energy_score','skin_temperature','respiratory_rate'].map(name=>({kinds:['health'] as RecordQuery['kinds'],metric:name,from:dayMove(from,-35),to:dayMove(day,1),healthSummary:true as const}))];
    const scoped=useScopedRows(ctx,scopes),rows=ctx.repo.readScopedView?scoped.rows||[]:ctx.rows;
    const morningDetail=metric==='hrv'&&params.get('point')==='morning';
    const selectedParam=validDate(params.get('selected'))&&params.get('selected')!>=from&&params.get('selected')!<=day?params.get('selected'):null;
    const [pickedDate,setPickedDate]=React.useState<string|null>(selectedParam);
    React.useEffect(()=>setPickedDate(selectedParam),[from,day,metric,morningDetail,selectedParam]);
    const readingDay=pickedDate&&pickedDate>=from&&pickedDate<=day?pickedDate:day;
    const rangeView=React.useMemo(()=>dailyHealthSummary(rows,ctx.user.id,day,timezone,undefined,true),[rows,ctx.user.id,day,timezone]);
    const view=React.useMemo(()=>readingDay===day?rangeView:dailyHealthSummary(rows,ctx.user.id,readingDay,timezone,undefined,true),[rows,ctx.user.id,readingDay,day,timezone,rangeView]);
    const hrvTrend=React.useMemo(()=>metric==='hrv'?dailyHrvTrend(rangeView.nights,rangeView.morningReadings,from,day,morningDetail?'morning_seated':'night'):null,[metric,rangeView,from,day,morningDetail]);
    const morningReading=morningDetail?view.morningReadings.find(r=>r.date===readingDay):undefined;
    const pinnedScore=params.get('score');
    const samsungEnergy=recovery&&(pinnedScore==='samsung'||pinnedScore!=='atlas'&&rangeView.recoveryDisplay.kind==='samsung');
    const samsungHistory=React.useMemo(()=>recovery?samsungEnergyHistory(rangeView.rows,ctx.user.id,from,day):[],[recovery,rangeView.rows,ctx.user.id,from,day]);
    const atlasHistory=React.useMemo(()=>recovery?dailyRecoveryHistory(rangeView.nights,rangeView.morningReadings,from,day,rangeView.profile.sleepNeedHours??8):[],[recovery,rangeView,from,day]);
    const otherScoreAvailable=samsungEnergy?atlasHistory.some(p=>p.value!=null):samsungHistory.length>0;
    const samsungScore=samsungHistory.find(p=>p.date===readingDay)?.value;
    const value=recovery?(samsungEnergy?samsungScore:view.recovery?.score):morningDetail?morningReading?.value:view.night?.[metric as 'hrv'|'rhr'];
    const scoreBand=recovery?recoveryScoreBand(value,view.recovery?.mode,samsungEnergy?'samsung':'atlas'):undefined;
    const label=recovery?samsungEnergy?c('Samsung 活力分數','Samsung Energy Score','Samsungエナジースコア'):c('Atlas 恢復','Atlas Recovery','Atlas回復'):morningDetail?c('晨間 HRV','Morning HRV','朝の HRV'):metric==='hrv'?c('夜間 HRV','Night HRV','夜間 HRV'):c('夜間靜息心率','Night resting heart rate','夜間安静時心拍');
    const unit=recovery?' / 100':metric==='hrv'?' ms':' bpm';
    const sleepMinutes=view.night?.minutes??view.night?.observedMinutes;
    const points=recovery?(samsungEnergy?samsungHistory:atlasHistory):hrvTrend?.points??rangeView.nights.filter(n=>n.date>=from&&n.date<=day).map(n=>({date:n.date,value:n.rhr,sourceKey:n.rhrSourceKey}));
    const morning=view.hrvReading.point==='morning_seated';
    const historyModeLabel=(date:string)=>{const mode=atlasHistory.find(p=>p.date===date)?.mode;return mode==='partial'?c('部分資料','Partial data','一部のデータ'):mode==='baseline_needed'?c('基準不足','Building baseline','基準を作成中'):'—';};
    const hrvHref=morning?'#/body/vitals?metric=hrv&record='+encodeURIComponent(view.hrvReading.id||'')+'&date='+readingDay:'#/body/night?metric=hrv&date='+day+'&selected='+readingDay;
    const detailUrl=(date:string,range:string,first:string,score=pinnedScore)=>{
        const query=new URLSearchParams({date,days:range,from:first,to:date});
        if(!recovery)query.set('metric',metric);
        if(morningDetail)query.set('point','morning');
        if(recovery&&(score==='atlas'||score==='samsung'))query.set('score',score);
        for(const key of ['returnTo','source'])if(params.get(key))query.set(key,params.get(key)!);
        return (recovery?'/body/recovery':'/body/night')+'?'+query;
    };
    const selectDate=(date:string|null)=>{
        if(date===pickedDate)return;
        setPickedDate(date);
        history.replaceState(history.state,'','#'+detailUrl(day,days,from)+(date?'&selected='+date:''));
    };
    const change=(date=day,range=days,first=range==='custom'?dayMove(from,Math.round((Date.parse(date)-Date.parse(day))/86400000)):dayMove(date,1-Number(range)),score=pinnedScore)=>ctx.goto(detailUrl(date,range,first,score));
    const period=(next:HealthPeriodValue)=>change(next.to,next.days,next.from);
    const rangeQuery='&days='+days+'&from='+from+'&to='+day+(params.get('source')?'&source='+encodeURIComponent(params.get('source')!):'');
    const returnTo=params.get('returnTo'),backHref=returnTo&&(returnTo.startsWith('/body/night?')||returnTo.startsWith('/body/recovery?'))?returnTo:undefined;
    const currentDetail=detailUrl(day,days,from)+(pickedDate?'&selected='+readingDay:'');
    const contextQuery=rangeQuery+'&returnTo='+encodeURIComponent(currentDetail);
    const dayContextQuery='&days=custom&from='+readingDay+'&to='+readingDay+'&returnTo='+encodeURIComponent(currentDetail)+(params.get('source')?'&source='+encodeURIComponent(params.get('source')!):'');
    const baseline=metric==='hrv'?hrvTrend?.baseline:metric==='rhr'?rangeView.recovery?.rhr?.baseline:null;
    const source=recovery?(samsungEnergy?'Samsung Health':'Atlas'):morningDetail?(morningReading&&healthSourceName({provider:morningReading.source})):metric==='hrv'?view.night?.hrvSource:view.night?.rhrSource;
    const measuredAt=morningDetail?morningReading?.measuredAt:recovery&&morning?view.morning?.measuredAt:view.night?.endAt;
    const pending=samsungEnergy?c('尚無當日 Samsung 活力分數','No Samsung Energy Score for this date','当日のSamsungエナジースコアなし'):recovery?recoveryPendingText(view):morningDetail?c('尚無當日晨間 HRV','No morning HRV for this date','当日の朝のHRVなし'):metric==='hrv'?nightHrvPendingText(view.rows,view.night):c('這晚尚無靜息心率','No resting heart rate for this night','この夜の安静時心拍なし');
    const readingMetric=metric==='hrv'&&!morningDetail?(view.night?.hrvMetric||'hrv'):metric;
    const readingRecord=morningReading?.id||(metric==='hrv'&&!morningDetail?view.night?.hrvRecordId:metric==='rhr'?view.night?.rhrRecordId:undefined);
    const individualReadings='#/body/vitals?metric='+readingMetric+'&date='+readingDay+dayContextQuery+(readingRecord?'&record='+encodeURIComponent(readingRecord):'');
    return <div className={'wellness daily-health-detail'+(metric==='hrv'?' daily-health-detail--hrv':recovery?' daily-health-detail--recovery':'')}>
        <HealthNavigation title={label} backHref={backHref} active={recovery?'recovery':'night'} day={day} onDevice={()=>ctx.modal(c('裝置與同步','Devices & sync','デバイスと同期'),<HealthDeviceStatus ctx={ctx}/>)} actions={<div className="wellness-date-row"><div className="wellness-date"><button aria-label={c('前一天','Previous day','前日')} onClick={()=>change(dayMove(day,-1))}><Icon name="arrow" size={16}/></button><span className="wellness-date-picker"><span aria-hidden="true">{from.slice(0,4)===day.slice(0,4)?from.slice(5).replace('-','/')+' – '+day.slice(5).replace('-','/'):from.replaceAll('-','/')+' – '+day.replaceAll('-','/')}</span><Icon name="calendar" size={16}/><input aria-label={c('期間結束日期','Range end date','期間の終了日')} type="date" value={day} max={today()} onChange={e=>{if(e.target.value)change(e.target.value);}}/></span><button aria-label={c('後一天','Next day','翌日')} disabled={day>=today()} onClick={()=>change(dayMove(day,1))}><Icon name="arrow" size={16}/></button></div>{day!==today()&&<Button kind="text small" onClick={()=>change(today())}>{c('今天','Today','今日')}</Button>}</div>}/>
        {scoped.failed?<div className="error-box" role="alert">{c('健康資料讀取失敗','Could not load health data','健康データを読み込めません')}<Button onClick={scoped.retry}>{c('重試','Retry','再試行')}</Button></div>:ctx.repo.readScopedView&&!scoped.rows?<progress aria-label={c('讀取健康資料','Loading health data','健康データを読み込み中')}/>:<>
        <section className="daily-detail-chart">
        <div className="daily-detail-chart-heading">
            <div className="daily-detail-summary">
            <section className="daily-detail-reading" data-score-band={scoreBand} aria-label={c('當日數值','Daily reading','当日の値')}><time dateTime={readingDay}>{readingDay.replaceAll('-','/')}</time><strong>{value==null?'—':number(value,metric==='recovery'?0:1)}<small>{value==null?'':unit}</small></strong>{measuredAt&&<p>{dateTime(measuredAt,{dateStyle:undefined,timeStyle:'short'})}</p>}</section>
            {recovery&&<div className="daily-recovery-context"><a href={hrvHref+(morning?dayContextQuery:contextQuery)}><span>{morning?c('晨間 HRV','Morning HRV','朝の HRV'):'HRV'}</span><strong>{view.hrvReading.value==null?'—':number(view.hrvReading.value,1)} ms</strong></a><a href={'#/body/night?metric=rhr&date='+day+'&selected='+readingDay+contextQuery}><span>{c('靜息心率','Resting heart rate','安静時心拍')}</span><strong>{view.night?.rhr==null?'—':number(view.night.rhr,1)} bpm</strong></a><a href={'#/body/sleep?date='+readingDay+dayContextQuery}><span>{view.night?.minutes==null&&sleepMinutes!=null?c('已記錄睡眠','Recorded sleep','記録済みの睡眠'):c('睡眠','Sleep','睡眠')}</span><strong>{sleepMinutes==null?'—':Math.floor(Math.round(sleepMinutes)/60)+'h '+Math.round(sleepMinutes)%60+'m'}</strong></a></div>}
            </div>
            <HealthPeriod days={days} from={from} to={day} onChange={period} collapsible={metric==='hrv'}/>
        </div>
        {recovery&&value==null&&(view.recoveryFreshness.state==='pending'?<RecoveryFreshness freshness={view.recoveryFreshness} previousRecovery={view.previousRecovery} sourceLabel={samsungEnergy?'Atlas':undefined}/>:<RecoveryQuality recovery={view.recovery} sourceLabel={samsungEnergy?'Atlas':undefined}/>)}
        {value==null&&!recovery&&<p className="daily-detail-pending" role="status">{pending}</p>}
        {((metric==='hrv'&&!morningDetail)||recovery&&view.hrvReading.value==null)&&view.night?.hrv==null&&view.sleep&&<NightHrvStatus ctx={ctx} sleep={view.sleep} rows={view.rows}/>}
        <DailyTrend height={220} narrowHeight={metric==='hrv'||recovery?180:undefined} periodLegend={metric==='hrv'||recovery} percentDomain={recovery} points={points} from={from} to={day} unit={recovery?'':metric==='hrv'?'ms':'bpm'} label={label} baseline={baseline} selectedDate={pickedDate} onSelectDate={selectDate}/>
        </section>
        <nav className="daily-detail-links">
            {recovery&&otherScoreAvailable&&<a href={'#'+detailUrl(day,days,from,samsungEnergy?'atlas':'samsung')+(pickedDate?'&selected='+readingDay:'')}>{samsungEnergy?c('查看 Atlas 恢復','View Atlas Recovery','Atlas回復を見る'):c('查看 Samsung 活力分數','View Samsung Energy Score','Samsungエナジースコアを見る')}<Icon name="arrow" size={16}/></a>}
            {metric==='hrv'&&(morningDetail?view.nights.some(n=>n.hrv!=null&&n.date>=from&&n.date<=day):view.morningReadings.some(r=>r.date>=from&&r.date<=day))&&<a href={'#/body/night?metric=hrv&date='+day+rangeQuery+(morningDetail?'':'&point=morning')+(pickedDate?'&selected='+readingDay:'')+(backHref?'&returnTo='+encodeURIComponent(backHref):'')}>{morningDetail?c('查看夜間 HRV','View night HRV','夜間HRVを見る'):c('查看晨間 HRV','View morning HRV','朝のHRVを見る')}<Icon name="arrow" size={16}/></a>}
            <a href={'#/body/sleep?date='+readingDay+dayContextQuery}>{c('查看這晚睡眠','View this night','この夜の睡眠')}<Icon name="arrow" size={16}/></a>
            {recovery?<a href={'#/body/recovery?view=training&date='+readingDay}>{c('訓練恢復分析','Training recovery','トレーニング回復分析')}<Icon name="arrow" size={16}/></a>:<a href={individualReadings}>{c('量測明細','Individual readings','測定の詳細')}<Icon name="arrow" size={16}/></a>}
            <a href={'#/plans?view=schedule&date='+readingDay}>{c('當日課表','Day’s plan','その日のプラン')}<Icon name="arrow" size={16}/></a>
        </nav>
        <details className="daily-detail-history"><summary>{c('歷史紀錄','History','履歴')}</summary><table><thead><tr><th>{c('日期','Date','日付')}</th><th>{label}</th></tr></thead><tbody>{points.slice().reverse().map(p=><tr key={p.date}><td><button onClick={()=>selectDate(p.date)} aria-pressed={readingDay===p.date}>{p.date}</button></td><td>{p.value==null?'—':number(p.value,recovery?0:1)}{p.value!=null?unit:''}</td></tr>)}</tbody></table></details>
        </>}
    </div>;
}
