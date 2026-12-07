import * as React from 'react';
import {vo2EstimateSource,type wellnessSnapshot} from '../lib/wellness.ts';
import {healthSourceName} from '../lib/health-provenance.ts';
import { DailyTrend } from './WellnessCharts.tsx';
import { chartDomain,chartTrace } from '../lib/chart-options.ts';
import {trendRelativeChange} from '../lib/health-trends.ts';
import {healthspanPeriodValue,type Night} from '../../../../packages/domain/wellness.ts';
import { Button,Icon } from './ui.tsx';
const fmt=(value:number|null|undefined,digits=1)=>value==null?'—':new Intl.NumberFormat('zh-TW',{maximumFractionDigits:digits}).format(value);
const unit=(value:string)=>({steps:'步','min/week':'分／週',min:'分',h:'小時'}[value]||value);
function SpanTrend({points,day,bars=false}:{points:{date:string;value:number|null}[];day:string;bars?:boolean}){
    const end=Date.parse(day),start=end-29*86400000,byDay=new Map(points.map(p=>[p.date,p.value]));
    const values=Array.from({length:30},(_,i)=>byDay.get(new Date(start+i*86400000).toISOString().slice(0,10))??null);
    const observed=values.filter((v):v is number=>v!=null);
    if(!observed.length)return null;
    const {min,max}=chartDomain(bars?[0,...observed]:observed,false,2,Math.abs(observed[0])*.03);
    const x=(i:number)=>2+i/29*96,y=(v:number)=>19-(v-min)/(max-min)*16;
    const trace=chartTrace(values,(v,i)=>v==null?null:{x:x(i),y:y(v)},i=>i>0,19);
    const last=values.reduce<number>((index,v,i)=>v!=null?i:index,-1);
    if(bars)return <svg className="span-trend" viewBox="0 0 100 22" aria-hidden="true">{values.map((v,i)=>v!=null&&<rect key={i} x={i*100/30+.3} y={y(v)} width={100/30-.6} height={Math.max(0,y(0)-y(v))} rx=".4" fill="currentColor"/>)}</svg>;
    return <svg className="span-trend" viewBox="0 0 100 22" aria-hidden="true"><path d={trace.path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>{trace.isolated.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="1.5" fill="currentColor"/>)}<circle cx={x(last)} cy={y(values[last]!)} r="2" fill="currentColor"/></svg>;
}
function SpanDetailTrend({metric,day,nights}:{metric:ReturnType<typeof wellnessSnapshot>['span'][number];day:string;nights:Night[]}){
    const [days,setDays]=React.useState(180);
    const from=new Date(Date.parse(day)-(days-1)*86400000).toISOString().slice(0,10);
    const priorFrom=new Date(Date.parse(from)-days*86400000).toISOString().slice(0,10);
    const weekly=metric.unit==='min/week',history=metric.history||[];
    const average=healthspanPeriodValue(metric,from,day,nights),previous=healthspanPeriodValue(metric,priorFrom,new Date(Date.parse(from)-86400000).toISOString().slice(0,10),nights);
    const change=trendRelativeChange(average,previous),clock=(n:number)=>Math.floor(Math.round(n)/60)+':'+String(Math.round(n)%60).padStart(2,'0');
    return <div className="span-detail-trend">
        <div className="span-detail-head"><div><span>{weekly?'每週平均':'期間平均'}</span><strong>{average==null?'—':weekly?clock(average):fmt(average,metric.key==='steps'?0:1)} <small>{weekly?'h':unit(metric.unit)}</small></strong>
        {change!=null&&<span className="trend-comparison" data-direction={change>0?'up':change<0?'down':'flat'}>{change>0?'▲ +':change<0?'▼ −':'• '}{Math.abs(change)}% · 較前期</span>}</div>
        <div className="daily-detail-range" role="group" aria-label="趨勢期間">{[[7,'週'],[30,'月'],[180,'半年']].map(([n,label])=><button key={n} type="button" aria-pressed={days===n} onClick={()=>setDays(Number(n))}>{label}</button>)}</div></div>
        <DailyTrend points={history} from={from} to={day} label={metric.label+' 趨勢'} unit={weekly?'小時／週':metric.key==='regularity'?'7日作息變動 · 分':unit(metric.unit)} height={260} weeklyTotal={weekly} periodMarks={metric.key!=='regularity'} seriesColor={metric.key==='zone45'?'#e6a04d':metric.key==='zone13'?'#67b4c9':'#358db4'}/>
    </div>;
}
export function HealthspanTable({view,day,loading=false,onProfile,onVo2,onMeasurement}:{loading?:boolean;view:ReturnType<typeof wellnessSnapshot>;day:string;onProfile:()=>void;onVo2?:()=>void;onMeasurement:()=>void}){
    const gap=(key:string,value:number|null)=>{
        if(value==null)return '尚無紀錄';
        if(key==='sleep')return value<7?'距 7 小時差 '+fmt(7-value)+' h':value>9?'超過 9 小時 '+fmt(value-9)+' h':'7–9 小時';
        if(key==='regularity')return value<=60?'變動 ≤60 分':'超出 '+fmt(value-60)+' 分';
        if(key==='steps'){const goal=view.profile.stepsGoal??8000;return value>=goal?'已達 '+fmt(goal,0)+' 步':'距目標差 '+fmt(goal-value,0)+' 步';}
        if(key==='strength')return value>=40?'已達 40 分／週':'距目標差 '+fmt(40-value)+' 分／週';
        return '';
    };
    return <section className="healthspan-table">
        <div className="span-heading"><span>指標／最新</span><span>近 30 天</span><span>近 180 天</span><span className="span-heading-trend">30 天走勢</span></div>
        {view.span.map(x=>{
            const digits=x.key==='steps'?0:1;
            const latest=x.key==='vo2'?(view.vo2Recorded?.data.value??view.vo2?.value??x.latest):x.latest;
            const target=gap(x.key,x.recent),latestDate=x.key==='vo2'?(view.vo2Recorded?.data.date??view.vo2?.date??x.latestDate):x.latestDate;
            return <details key={x.key} className="span-metric"><summary>
            <span className="span-label"><strong>{x.label}</strong><small>{latest!=null?fmt(latest,digits)+' '+unit(x.unit)+(x.key==='vo2'&&!view.vo2Recorded&&view.vo2?' · 估計':''):x.key==='vo2'?'資料不足':'—'}</small></span>
            <span className="span-value"><strong>{fmt(x.recent,digits)}</strong></span>
            <span className="span-value"><strong>{fmt(x.long,digits)}</strong></span>
            <span className="span-trend-cell">{x.history&&<SpanTrend points={x.history} day={day} bars={x.key==='steps'}/>}</span><Icon name="arrow" size={16}/>
            {target&&x.recent!=null&&<span className="span-goal">{target}</span>}
        </summary><div className="span-expanded"><div className="span-target"><strong>{gap(x.key,x.recent)||x.target}</strong><span>{latestDate||'尚無紀錄'}</span></div>
            {x.history&&x.history.length>0&&<SpanDetailTrend metric={x} day={day} nights={view.nights}/>}
            {x.key==='vo2'&&<div className="button-row"><span className="small">{view.vo2Recorded?healthSourceName(view.vo2Recorded.data):view.vo2?vo2EstimateSource(view.vo2.method):'補齊個人資料後自動估算'}</span><Button kind="text small" disabled={loading} onClick={onProfile}>個人資料</Button></div>}
        </div></details>})}
        <div className="healthspan-actions"><Button kind="text" disabled={loading} onClick={onProfile}>個人資料與目標</Button></div>
    </section>;
}
