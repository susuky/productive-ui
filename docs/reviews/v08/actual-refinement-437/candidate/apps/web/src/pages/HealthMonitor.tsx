import {RecentHealthReading,useRecentHealth} from '../components/RecentHealthReading.tsx';
import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import type {RecordRow} from '../../../../packages/domain/types.ts';
import type {RecordQuery} from '../../../../packages/storage/repository.ts';
import {validDate} from '../../../../packages/domain/validate.ts';
import {healthSourceKey} from '../../../../packages/domain/health-source.ts';
import {healthSamples,observedHealthSample} from '../../../../packages/domain/health-samples.ts';
import {historicalDisplayHealthRows} from '../../../../packages/domain/health-view.ts';
import {healthRowsByPhysiologicalDay} from '../../../../packages/domain/physiological-day.ts';
import {cardiovascularStrain} from '../../../../packages/domain/wellness.ts';
import {useScopedRows} from '../lib/scoped-records.ts';
import {wellnessQueries} from '../lib/wellness-scope.ts';
import type {wellnessSnapshot} from '../lib/wellness.ts';
import {dayMove} from '../lib/api.ts';
import {today,getPreferences,number,dateTime} from '../lib/preferences.ts';
import {HealthNavigation} from '../components/HealthNavigation.tsx';
import {HealthDeviceStatus} from '../components/HealthDeviceStatus.tsx';
import {HealthScoreRing} from '../components/HealthScoreRings.tsx';
import {HealthPeriod} from '../components/HealthPeriod.tsx';
import {DailyTrend,StressChart} from '../components/WellnessCharts.tsx';
import {MiniChart} from '../components/MiniChart.tsx';
import {Button,Icon} from '../components/ui.tsx';
import {coachText as c} from '../lib/coach-copy.ts';
import './HealthMonitor.css';

type View=ReturnType<typeof wellnessSnapshot>;
type Reading={value:number;date:string;time?:string;row?:RecordRow};
const fmt=(value:number|null|undefined,digits=0)=>value==null||!Number.isFinite(value)?'—':number(value,digits);
const clock=(time:number|string)=>dateTime(typeof time==='number'?new Date(time).toISOString():time,{dateStyle:undefined,timeStyle:'short',hourCycle:'h23'});
const quantile=(values:number[],fraction:number)=>{const sorted=values.slice().sort((a,b)=>a-b),index=(sorted.length-1)*fraction,lo=Math.floor(index);return sorted[lo]+(sorted[Math.ceil(index)]-sorted[lo])*(index-lo);};

export function HealthMonitor({ctx,route}:{ctx:UIContext;route:string}){
    const params=new URLSearchParams(route.split('?')[1]||''),kind=route.split('?')[0].endsWith('/stress')?'stress':route.split('?')[0].endsWith('/strain')?'strain':'monitor';
    const day=validDate(params.get('date'))?params.get('date')!:today(),{timezone}=getPreferences();
    const days=['1','7','28','90','365','custom'].includes(params.get('days')||'')?params.get('days')!:'28';
    const from=days==='custom'&&validDate(params.get('from'))?params.get('from')!:dayMove(day,1-(Number(days)||28));
    const queries:RecordQuery[]=[...wellnessQueries(day,'today',true,true),{kinds:['health'],metric:'heart_rate',from:dayMove(day,-1),to:dayMove(day,1)},...['hrv','rhr','spo2','respiratory_rate','skin_temperature'].map(metric=>({kinds:['health'] as RecordQuery['kinds'],metric,from:dayMove(day,-29),to:dayMove(day,1),healthSummary:true as const})),...(kind==='strain'?[{kinds:['health'],metric:'heart_rate',from:dayMove(from,-29),to:day,healthSummary:true},{kinds:['sleep'],from:dayMove(from,-31),to:dayMove(day,1)}] as RecordQuery[]:[])];
    const scoped=useScopedRows(ctx,queries),input=ctx.repo.readScopedView?scoped.rows:ctx.rows;
    const recentHealth=useRecentHealth(ctx,kind==='monitor');
    const [revision,retry]=React.useReducer(n=>n+1,0);
    const [loaded,setLoaded]=React.useState<{input:RecordRow[];day:string;view:View}|null>(null),[error,setError]=React.useState('');
    React.useEffect(()=>{
        if(!input)return;
        setError('');let active=true;
        const worker=new Worker(new URL('../workers/wellness.ts',import.meta.url),{type:'module'});
        worker.onmessage=event=>{if(!active)return;if(event.data.error)setError(event.data.error);else setLoaded({input,day,view:event.data.value});worker.terminate();};
        worker.onerror=()=>{if(active)setError(c('健康資料讀取失敗','Could not load health data','健康データを読み込めません'));worker.terminate();};
        worker.postMessage({rows:input.filter(row=>row.userId===ctx.user.id),owner:ctx.user.id,day,timezone,section:'today',at:new Date().toISOString(),scope:false,includeHeartHistory:true});
        return()=>{active=false;worker.terminate();};
    },[input,day,timezone,ctx.user.id,ctx.privacyGeneration,revision]);
    const view=loaded&&loaded.input===input&&loaded.day===day?loaded.view:null;
    const rows=React.useMemo(()=>input?healthRowsByPhysiologicalDay(historicalDisplayHealthRows(input.filter(row=>row.userId===ctx.user.id),timezone),timezone):[],[input,ctx.user.id,timezone]);
    const heart=React.useMemo(()=>{
        if(!view)return [];
        const points=new Map<number,{id:string;date:string;value:number}>();
        for(const row of rows)if(row.kind==='health'&&row.data.metric==='heart_rate'){
            const samples=healthSamples(row.data);
            for(let index=0;index<samples.length;index++){const p=observedHealthSample(samples[index],'heart_rate');if(p&&p.time>=view.dayBounds.start&&p.time<Math.min(view.dayBounds.end,Date.now()))points.set(p.time,{id:row.id+':'+index,date:new Date(p.time).toISOString(),value:p.value});}
            if(!samples.length&&Number.isFinite(row.data.value)&&!['off_body','invalid','insufficient'].includes(row.data.status)){const time=Date.parse(row.data.measuredAt||'');if(time>=view.dayBounds.start&&time<Math.min(view.dayBounds.end,Date.now()))points.set(time,{id:row.id,date:new Date(time).toISOString(),value:row.data.value});}
        }
        return [...points].sort(([a],[b])=>a-b).map(([,point])=>point);
    },[rows,view]);
    const [inspected,setInspected]=React.useState<{id:string;date:string;value:number}|null>(null);
    React.useEffect(()=>setInspected(null),[day,kind]);
    const currentHeart=inspected&&heart.find(p=>p.id===inspected.id)||heart.at(-1);
    const latest=(metric:string):Reading|undefined=>{
        const row=rows.filter(row=>row.kind==='health'&&row.data.metric===metric&&row.data.date===day&&Number.isFinite(row.data.value)&&!['off_body','invalid','insufficient'].includes(row.data.status)).sort((a,b)=>String(a.data.measuredAt||a.data.endAt||a.updatedAt).localeCompare(String(b.data.measuredAt||b.data.endAt||b.updatedAt))).at(-1);
        return row?{value:row.data.value,date:row.data.date,time:row.data.measuredAt||row.data.endAt,row}:undefined;
    };
    const metrics=[{metric:'respiratory_rate',label:c('呼吸率','Respiratory rate','呼吸数'),unit:'rpm',icon:'body',digits:1},{metric:'spo2',label:c('血氧','Blood oxygen','血中酸素'),unit:'%',icon:'drop',digits:0},{metric:'rhr',label:c('靜息心率','Resting HR','安静時心拍'),unit:'bpm',icon:'heart',digits:0},{metric:'hrv',label:'HRV',unit:'ms',icon:'body',digits:1},{metric:'skin_temperature',label:c('皮膚溫度','Skin temperature','皮膚温度'),unit:'°C',icon:'body',digits:1}];
    const setDay=(date:string)=>ctx.goto('/body/'+kind+'?'+new URLSearchParams({date,...(kind==='strain'?{days,from:dayMove(date,1-(Number(days)||28))}:{})}));
    const title=kind==='stress'?c('壓力監測','Stress monitor','ストレスモニター'):kind==='strain'?'Strain':c('健康監測','Health monitor','健康モニター');
    const strain=view&&view.heartSeconds>0?cardiovascularStrain(view.load,view.strainCalibration?.scale):null;
    return <div className={'health-monitor-page health-monitor-'+kind}>
        <HealthNavigation active={kind} title={title} day={day} backHref="/overview" onDevice={()=>ctx.modal(c('裝置與同步','Devices & sync','デバイスと同期'),<HealthDeviceStatus ctx={ctx}/>)} actions={<div className="monitor-day-picker"><button type="button" aria-label={c('前一天','Previous day','前日')} onClick={()=>setDay(dayMove(day,-1))}><Icon name="arrow" size={18}/></button><label><span>{day===today()?c('今天','Today','今日'):day.replaceAll('-','/')}</span><input type="date" aria-label={c('日期','Date','日付')} value={day} max={today()} onChange={e=>e.target.value&&setDay(e.target.value)}/></label><button type="button" aria-label={c('後一天','Next day','翌日')} disabled={day>=today()} onClick={()=>setDay(dayMove(day,1))}><Icon name="arrow" size={18}/></button></div>}/>
        {(scoped.failed||error)?<div className="error-box" role="alert">{c('健康資料讀取失敗','Could not load health data','健康データを読み込めません')}<Button onClick={()=>{scoped.retry();retry();}}>{c('重試','Retry','再試行')}</Button></div>:!view?<progress aria-label={c('讀取健康資料','Loading health data','健康データを読み込み中')}/>:kind==='monitor'?<>
            {!heart.length && !metrics.some(item=>latest(item.metric)) && view.currentNight?.rhr==null && view.hrvReading.value==null
                ? <section className="monitor-empty"><p>{c('這天沒有監測紀錄','No monitor readings for this day','この日のモニター記録はありません')}</p>{recentHealth.row ? <RecentHealthReading reading={recentHealth}/> : <Button kind="text" onClick={()=>ctx.goto('/settings/connections')}>{c('連接健康資料','Connect health data','健康データを連携')}</Button>}</section>
                : <section className="monitor-heart"><div className="monitor-heart-reading"><span>{c('心率','Heart rate','心拍数')}</span><Icon name="heart" size={28}/><strong>{fmt(currentHeart?.value)}</strong><small>bpm</small>{currentHeart&&<time>{clock(currentHeart.date)}</time>}</div><div className="monitor-heart-chart">{heart.length?<MiniChart title={c('心率','Heart rate','心拍数')} unit="bpm" height={220} points={heart} initialFrom={heart[0].date} initialTo={heart.at(-1)!.date} onInspect={setInspected} onPoint={setInspected} maxGapMs={5*60000} showPoints={false} readoutOnInspect/>:<div className="monitor-no-reading">{c('尚無心率紀錄','No heart rate readings','心拍数の記録なし')}</div>}</div></section>}

            <div className="monitor-vitals">{metrics.map(item=>{
                let reading=latest(item.metric);
                if(item.metric==='rhr'&&view.currentNight?.rhr!=null)reading={value:view.currentNight.rhr,date:view.currentNight.date,time:view.currentNight.endAt};
                if(item.metric==='hrv'&&!reading&&view.hrvReading.value!=null)reading={value:view.hrvReading.value,date:view.hrvReading.date};
                const historyByDay=new Map<string,number[]>();
                for(const row of rows)if(row.kind==='health'&&row.data.metric===item.metric&&row.data.date<day&&row.data.date>=dayMove(day,-28)&&Number.isFinite(row.data.value)&&!['off_body','invalid','insufficient'].includes(row.data.status)&&(!reading?.row||healthSourceKey(row.data)===healthSourceKey(reading.row.data))){
                    const values=historyByDay.get(row.data.date)||[];values.push(row.data.value);historyByDay.set(row.data.date,values);
                }
                const history=[...historyByDay.values()].map(values=>values.reduce((sum,value)=>sum+value,0)/values.length);
                const baseline=history.length>=7?{low:quantile(history,.25),high:quantile(history,.75),median:quantile(history,.5)}:null;
                const temperature=item.metric==='skin_temperature'&&reading&&reading.value>10&&baseline;
                const shown=reading?temperature?reading.value-baseline!.median:reading.value:null;
                const within=reading&&baseline&&reading.value>=baseline.low&&reading.value<=baseline.high;
                return <a className="monitor-vital" key={item.metric} data-monitor-metric={item.metric} href={'#/body/vitals?metric='+item.metric+'&days=1&from='+day+'&to='+day}><span><Icon name={item.icon} size={20}/>{temperature?c('皮溫變化','Skin temp. change','皮膚温度の変化'):item.label}</span><strong>{temperature&&shown!=null&&shown>0?'+':''}{fmt(shown,item.digits)}<small>{item.unit}</small></strong>{baseline&&reading?<small className={'monitor-baseline'+(within?' is-within':'')}>{temperature?c('較平常','vs. usual','通常比'):c('平常 ','Usual ','通常 ')+fmt(baseline.low,item.digits)+'–'+fmt(baseline.high,item.digits)}</small>:<small className="monitor-stamp">{reading?reading.date!==day?reading.date.slice(5).replace('-','/'):reading.time?clock(reading.time):c('今日','Today','今日'):c('尚無紀錄','No reading','記録なし')}</small>}</a>;
            })}</div>
        </>:kind==='stress'?<StressChart points={view.stress} start={view.dayBounds.start} end={view.dayBounds.end} excluded={view.stressExcluded} observedUntil={view.stressObservedUntil} gauge/>:<>
            <div className="monitor-strain-ring"><HealthScoreRing value={strain} max={21} kind="strain" label="Strain"/><span>{c('累積負荷','Accumulated strain','累積負荷')}</span></div>
            <HealthPeriod days={days} from={from} to={day} collapsible onChange={next=>ctx.goto('/body/strain?'+new URLSearchParams({date:next.to,days:next.days,from:next.from}))}/>
            <DailyTrend height={250} points={view.loadTrend.map(point=>({date:point.date,value:point.strain}))} from={from} to={day} unit="/21" label="Strain" chartType="bar" onSelectDate={date=>date&&setDay(date)}/>
            <section className="monitor-zones"><h2>{c('心率區間','Heart rate zones','心拍ゾーン')}</h2><div>{view.zoneSeconds.map((seconds,index)=><div key={index}><span><i className={'zone-'+index}/>Z{index}</span><strong>{Math.floor(seconds/3600)}:{String(Math.floor(seconds/60)%60).padStart(2,'0')}</strong></div>)}</div></section>
            <a className="monitor-activity-link" href={'#/body/activity?date='+day}>{c('當日活動','Day’s activities','当日の活動')}<Icon name="arrow" size={18}/></a>
        </>}
    </div>;
}
