import {WatchResearch} from './WatchResearch.tsx';
import './HealthConnections.css';
import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import { dateTime,getPreferences,today } from '../lib/preferences.ts';
import { galaxyExportRange,exportGalaxyRaw } from '../lib/galaxy-watch-export.ts';
import {chartDomain,chartAxisNumber,chartTrace} from '../lib/chart-options.ts';
import { Button } from './ui.tsx';
import { t } from '../lib/i18n.ts';

const names:Record<string,string>={HEART_RATE_CONTINUOUS:'心率與 IBI',PPG_CONTINUOUS:'PPG',PPG_ON_DEMAND:'PPG 波形',
    ECG_ON_DEMAND:'心電圖',EDA_CONTINUOUS:'皮膚電活動',SKIN_TEMPERATURE_CONTINUOUS:'皮膚溫度',SPO2_ON_DEMAND:'血氧',
    BIA_ON_DEMAND:'身體組成',MF_BIA_ON_DEMAND:'多頻阻抗',SWEAT_LOSS:'汗液流失',
    'android.sensor.accelerometer':'加速度','android.sensor.heart_rate':'Android 心率'};
type Point={time:number;value:number};
type Tracker={key:string;source:string;tracker:string;count:number;validCount:number;ibiCount:number;validIbiCount:number;firstAt:number;lastAt:number;fields:string[];latestValues:Record<string,any>;channelCounts?:Record<string,{count:number;validCount:number}>};
type Data={diagnostics?:Record<string,any>;research?:Record<string,any>;battery?:Array<{watchId:string;mode:string;observedHours:number;longestRunHours:number;percentUsed:number;percentPerHour:number|null;recorded8Hours:boolean;recorded24Hours:boolean}>;tracker:string;field:string;trackers:Tracker[];points:Point[];storedBytes:number;samplesBytes:number};

export function GalaxyWatchSignals({ctx,watchId}:{ctx:UIContext;watchId:string}) {
    const [day,setDay]=React.useState(today),[tracker,setTracker]=React.useState(''),[field,setField]=React.useState('');
    const [data,setData]=React.useState<Data|null>(null),[error,setError]=React.useState(''),[busy,setBusy]=React.useState(false),[reload,setReload]=React.useState(0);
    const [twoDays,setTwoDays]=React.useState(false);
    const [research,setResearch]=React.useState<Record<string,any>|null>(null),[analysing,setAnalysing]=React.useState(false);
    const analysisAbort=React.useRef<AbortController|null>(null);
    const [cursor,setCursor]=React.useState(0),[downloading,setDownloading]=React.useState(false);
    const downloadAbort=React.useRef<AbortController|null>(null);
    React.useEffect(()=>{
        setDownloading(false);
        return()=>{downloadAbort.current?.abort();downloadAbort.current=null;};
    },[ctx.user.id,ctx.privacyGeneration,watchId]);
    const timezone=getPreferences().timezone;
    React.useEffect(()=>{
        analysisAbort.current?.abort();analysisAbort.current=null;setResearch(null);setAnalysing(false);
        const abort=new AbortController();setBusy(true);setError('');setData(null);setCursor(0);
        const query=new URLSearchParams({...galaxyExportRange(twoDays?new Date(Date.parse(day)-86400000).toISOString().slice(0,10):day,day,timezone),watchId,...(tracker?{tracker}:{}),...(field?{field}:{})});
        void ctx.api.request('/v1/health/galaxy-watch/signals?'+query,'GET',undefined,{signal:abort.signal})
            .then(value=>{if(!abort.signal.aborted)setData(value);}).catch(e=>{if(!abort.signal.aborted)setError(e.message);})
            .finally(()=>{if(!abort.signal.aborted)setBusy(false);});
        return()=>{abort.abort();analysisAbort.current?.abort();};
    },[ctx.api,ctx.user.id,ctx.privacyGeneration,watchId,day,twoDays,tracker,field,timezone,reload]);
    const selected=data?.trackers.find(x=>x.key===data.tracker),points=data?.points||[];
    const chosen=points[Math.min(cursor,Math.max(0,points.length-1))];
    const waveRef=React.useRef<SVGSVGElement>(null),[waveWidth,setWaveWidth]=React.useState(340);
    React.useEffect(()=>{
        const node=waveRef.current;if(!node)return;
        const measure=()=>{const w=Math.round(node.getBoundingClientRect().width);if(w>0)setWaveWidth(w);};measure();
        const observer=new ResizeObserver(measure);observer.observe(node);return()=>observer.disconnect();
    },[!!points.length]);
    const {min,max,ticks,step}=chartDomain(points.map(p=>p.value),false,3);
    const begin=points[0]?.time||0,span=Math.max(1,(points.at(-1)?.time||0)-begin);
    const left=Math.max(40,...ticks.map(v=>chartAxisNumber(v,step).length*7+10)),right=waveWidth-10,height=waveWidth<420?168:196,bottom=height-14;
    const x=(p:Point)=>left+(p.time-begin)/span*Math.max(1,right-left),y=(p:Point)=>bottom-(p.value-min)/(max-min)*(bottom-14);
    const trace=React.useMemo(()=>chartTrace(points,p=>Number.isFinite(p.value)?{x:x(p),y:y(p)}:null,i=>i>0&&points[i].time-points[i-1].time<=Math.max(5000,span/120),bottom),[data,waveWidth]);
    async function analyse() {
        if(analysisAbort.current)return;
        const abort=new AbortController();analysisAbort.current=abort;setAnalysing(true);setError('');
        const query=new URLSearchParams({...galaxyExportRange(twoDays?new Date(Date.parse(day)-86400000).toISOString().slice(0,10):day,day,timezone),watchId,research:'1',...(data?.tracker?{tracker:data.tracker}:{})});
        try{const result=await ctx.api.request('/v1/health/galaxy-watch/signals?'+query,'GET',undefined,{signal:abort.signal});if(!abort.signal.aborted)setResearch(result.research);}
        catch(e){if(!abort.signal.aborted)setError((e as Error).message);}
        finally{if(analysisAbort.current===abort){analysisAbort.current=null;setAnalysing(false);}}
    }
    async function download() {
        if(downloadAbort.current)return;
        const abort=new AbortController();downloadAbort.current=abort;setDownloading(true);setError('');
        try{await exportGalaxyRaw(ctx,day,day,timezone,'ndjson',false,abort.signal,watchId);}
        catch(e){if(!abort.signal.aborted)setError((e as Error).message);}
        finally{if(downloadAbort.current===abort){downloadAbort.current=null;setDownloading(false);}}
    }
    return <section className="galaxy-signals" aria-label={t('原始訊號')}>
        <div className="galaxy-signal-controls">
            <label className="field">{t('日期')}<input type="date" value={day} onChange={e=>{if(e.target.value)setDay(e.target.value);}}/></label>
            <label><input type="checkbox" checked={twoDays} onChange={e=>setTwoDays(e.target.checked)}/>包含前一天</label>
            <Button disabled={busy} onClick={()=>setReload(n=>n+1)}>{t('重新整理')}</Button>
        </div>
        {error&&<p className="error-box" role="alert">{error}</p>}
        {busy?<p role="status">{t('讀取訊號…')}</p>:!data?.trackers.length?<p>{t('這天尚無手錶紀錄')}</p>:<>
            {data.battery?.map(b=><div key={b.watchId+b.mode} className="galaxy-signal-stats">耗電 {b.percentUsed}% · 觀測 {b.observedHours.toFixed(1)} h{b.percentPerHour!==null&&<> · {b.percentPerHour.toFixed(1)}%／h</>} · {b.mode==='low_power'?'省電':'研究'}模式<br/>連續記錄 {b.longestRunHours.toFixed(1)} h · 8h {b.recorded8Hours?'✓':'累積中'} · 24h {b.recorded24Hours?'✓':'累積中'}</div>)}
            {data.diagnostics&&<details><summary>採集狀態{data.diagnostics.appVersionCode?' · v'+data.diagnostics.appVersionCode:''}</summary>
                <p className="small">{data.diagnostics.appVersion||'這批資料未附版本'} · SDK {data.diagnostics.sdkVersion||'—'} · Service {data.diagnostics.serviceVersion||'—'}</p>
                {!!data.diagnostics.supported?.length&&<p>{data.diagnostics.supported.map((key:string)=>names[key]||key).join('、')}</p>}
                {data.diagnostics.passive&&<p>每日活動：{({registered:'已訂閱',callback:'收到資料',registering:'訂閱中',permission_lost:'活動權限已關閉',registration_failed:'訂閱失敗',capability_failed:'讀取能力失敗',closed:'已停止'} as Record<string,string>)[data.diagnostics.passive.state]||data.diagnostics.passive.state}{data.diagnostics.passive.error?' · '+data.diagnostics.passive.error:''}</p>}
                {!!data.diagnostics.ignoredDailySamples&&<p>每日活動有 {data.diagnostics.ignoredDailySamples} 筆超出帳號的記錄期間。</p>}
                {!!data.diagnostics.trackers?.length&&<div className="watch-research-table"><table><thead><tr><th>訊號</th><th>回呼</th><th>最後資料</th></tr></thead><tbody>{data.diagnostics.trackers.map((r:any,i:number)=><tr key={i}><th>{names[r.name||r.tracker]||r.name||r.tracker}</th><td>{r.callbackCount||0}</td><td>{r.lastCallbackAtMs?dateTime(new Date(r.lastCallbackAtMs)):'—'}</td></tr>)}</tbody></table></div>}
            </details>}
            <p className="small">後端儲存 {(data.storedBytes/1048576).toFixed(1)} MB · 解壓後 {(data.samplesBytes/1048576).toFixed(1)} MB</p>
            <div className="galaxy-inputs">
                <label className="field">{t('訊號')}<select aria-label={t('訊號')} value={data.tracker} onChange={e=>{setTracker(e.target.value);setField('');}}>
                    {data.trackers.filter(v=>v.source!=='system').map(v=><option key={v.key} value={v.key}>{names[v.tracker]||v.tracker}</option>)}</select></label>
                {!!selected?.fields.length&&<label className="field">{t('欄位')}<select aria-label={t('欄位')} value={data.field} onChange={e=>setField(e.target.value)}>
                    {selected.fields.map(v=><option key={v} value={v}>{v}</option>)}</select></label>}
            </div>
            {selected&&<p className="galaxy-signal-stats">{selected.count.toLocaleString()} {t('筆')} · {selected.validCount.toLocaleString()} {t('筆狀態有效')}
                {selected.ibiCount>0&&<> · IBI {selected.validIbiCount.toLocaleString()} / {selected.ibiCount.toLocaleString()}</>}</p>}
            {!!selected?.channelCounts&&Object.keys(selected.channelCounts).length>0&&<p className="small">{Object.entries(selected.channelCounts).map(([key,v])=>({GREEN:'綠光',RED:'紅光',IR:'紅外光'}[key as 'GREEN']||key)+' '+v.validCount.toLocaleString()+' / '+v.count.toLocaleString()).join(' · ')}</p>}
            {points.length>0&&<><div className="galaxy-signal-readout"><strong>{chosen?.value.toLocaleString(undefined,{maximumFractionDigits:4})}</strong><span>{chosen&&dateTime(new Date(chosen.time))}</span></div>
                <svg ref={waveRef} viewBox={'0 0 '+waveWidth+' '+height} style={{height}} role="img" aria-label={(names[selected?.tracker||'']||selected?.tracker||'')+' '+data.field} className="galaxy-wave"
                    onClick={e=>{const box=e.currentTarget.getBoundingClientRect(),at=(e.clientX-box.left)/Math.max(1,box.width)*waveWidth;const time=begin+(at-left)/Math.max(1,right-left)*span;setCursor(points.reduce((best,p,i)=>Math.abs(p.time-time)<Math.abs(points[best].time-time)?i:best,0));}}>
                    {ticks.map(v=><g key={v}><line x1={left} x2={right} y1={y({time:begin,value:v})} y2={y({time:begin,value:v})} stroke="var(--line)"/><text x={left-8} y={y({time:begin,value:v})+4} textAnchor="end">{chartAxisNumber(v,step)}</text></g>)}
                    <path d={trace.path} fill="none" stroke="var(--vital)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
                    {trace.isolated.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r="2.3" fill="var(--vital)"/>)}
                    {chosen&&<g><line x1={x(chosen)} x2={x(chosen)} y1="14" y2={bottom} stroke="var(--muted)" strokeDasharray="3 4"/><circle cx={x(chosen)} cy={y(chosen)} r="4.5" fill="var(--vital)" stroke="var(--surface)" strokeWidth="2"/></g>}
                </svg>
                <input className="galaxy-wave-cursor" type="range" min="0" max={points.length-1} value={Math.min(cursor,points.length-1)} onChange={e=>setCursor(Number(e.target.value))} aria-label={t('檢視取樣時間')}/>
                <div className="galaxy-signal-axis"><span>{dateTime(new Date(begin))}</span><span>{dateTime(new Date(begin+span))}</span></div>
            </>}
            {selected&&<details><summary>{t('最新原始欄位')}</summary><dl className="galaxy-raw-fields">{Object.entries(selected.latestValues).map(([key,value])=><div key={key}><dt>{key}</dt><dd>{typeof value==='object'?JSON.stringify(value):String(value)}</dd></div>)}</dl></details>}
            <div className="button-row"><Button disabled={analysing||busy} onClick={()=>void analyse()}>{analysing?'分析中…':'分析最近 10 分鐘'}</Button><Button disabled={downloading} onClick={()=>void download()}>{t(downloading?'下載中…':'下載當日原始資料')}</Button></div>
            {research&&<WatchResearch report={research}/>}
        </>}
    </section>;
}
