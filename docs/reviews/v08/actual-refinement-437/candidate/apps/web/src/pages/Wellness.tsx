import {RecentHealthReading,useRecentHealth} from '../components/RecentHealthReading.tsx';
import {t} from '../lib/i18n.ts';
import {healthSourceName} from '../lib/health-provenance.ts';
import {recoveryPendingText,nightHrvPendingText,recoveryScoreBand,recoveryBandText} from '../lib/daily-health-status.ts';
import {useActivityController} from '../components/ActivityController.tsx';
import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import type {RecordRow} from '../../../../packages/domain/types.ts';
import {id} from '../../../../packages/domain/types.ts';
import {latestPreference,localInZone,parseLocalTime,dateInZone} from '../../../../packages/domain/preferences.ts';
import {ACTIVITY_TYPES,ACTIVITY_LABELS,activityIntervals,intervalMs,heartRateZoneBounds,heartRateZone,heartRateZoneRange,transitionActivity,unionIntervals,validateActivity} from '../../../../packages/domain/activity.ts';
import {validatePhysiologyProfile,estimateVo2,type PhysiologyProfile} from '../../../../packages/domain/energy.ts';
import {wellnessSnapshot} from '../lib/wellness.ts';
import {cardiovascularStrain} from '../../../../packages/domain/wellness.ts';
import {nativeBridge,downloadText} from '../lib/api.ts';
import {today,getPreferences,dateTime} from '../lib/preferences.ts';
import {Button,Icon} from '../components/ui.tsx';
import {HealthNavigation} from '../components/HealthNavigation.tsx';
import {HealthScoreRings} from '../components/HealthScoreRings.tsx';
import '../components/TodayPerformance.css';
import {DailyTrend,StressChart} from '../components/WellnessCharts.tsx';
import {JournalImpacts} from '../components/JournalImpacts.tsx';
import {HealthDeviceStatus} from '../components/HealthDeviceStatus.tsx';
import {HealthspanTable} from '../components/HealthspanTable.tsx';
import {ProfileForm,weekOf,saveVo2,openVo2Profile,openHeartRateZones} from '../components/PhysiologyProfileForm.tsx';
import {wellnessRoute,wellnessPath,activityDefaultTimes,type WellnessTab} from '../lib/wellness-navigation.ts';
import {wellnessQueries,scopeWellnessRows,readWellnessRows,type WellnessRead} from '../lib/wellness-scope.ts';
import {readSleepSignals} from '../lib/sleep-signal-queries.ts';
import {GripForm} from '../components/GripStrength.tsx';
import {summarizeGrip} from '../../../../packages/domain/grip-strength.ts';
import {BodyJournalForm} from '../components/BodyJournalForm.tsx';
import {BodyQuestionsButton} from '../components/BodyQuestions.tsx';
import {SleepTimeline} from '../components/SleepTimeline.tsx';
import {SleepForm,MeasurementForm,openSleepEpisode} from './Body.tsx';
import {HealthImport} from '../components/HealthImport.tsx';
import {RecoveryQuality} from '../components/RecoveryQuality.tsx';
import {RecoveryFreshness} from '../components/RecoveryFreshness.tsx';
import {SleepPlanner} from '../components/SleepPlanner.tsx';
import './Wellness.css';
import {watchActivityState,liveWatchHeartRate} from '../lib/watch-activity-state.ts';
import {watchCommandAcknowledged,type WatchActivityCommand} from '../lib/watch-activity-command.ts';
const number=(n:number|null|undefined,digits=0)=>n==null||!Number.isFinite(n)?'—':new Intl.NumberFormat(getPreferences().locale,{maximumFractionDigits:digits}).format(n);
const move=(day:string,n:number)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
const duration=(minutes:number|null|undefined)=>minutes==null?'—':Math.floor(Math.round(minutes)/60)+':'+String(Math.round(minutes)%60).padStart(2,'0');
const elapsed=(ms:number)=>{const seconds=Math.floor(Math.max(0,ms)/1000);return Math.floor(seconds/3600)+':'+String(Math.floor(seconds/60)%60).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');};
function useFormOwner(ctx:UIContext){
    const owner=React.useRef({id:ctx.user.id,repo:ctx.repo,generation:ctx.privacyGeneration||0});
    const latest=React.useRef(ctx);latest.current=ctx;const live=React.useRef(true);
    React.useEffect(()=>{live.current=true;return()=>{live.current=false;};},[]);
    return ()=>live.current&&owner.current.id===latest.current.user.id&&owner.current.repo===latest.current.repo&&owner.current.generation===(latest.current.privacyGeneration||0);
}
function ActivityForm({ctx,row,day,onSaved}:{ctx:UIContext;row?:RecordRow;day:string;onSaved:()=>void}){
    const owns=useFormOwner(ctx);
    const tz=getPreferences().timezone,prefix=React.useId(),stableId=React.useRef(row?.id||id());
    const defaults=activityDefaultTimes(day,tz);
    const [data,set]=React.useState<any>(row?.data||{activityType:'walking',status:'completed',pauses:[],date:day});
    const [start,setStart]=React.useState(row?.data.startAt?localInZone(row.data.startAt,tz):defaults.start);
    const [end,setEnd]=React.useState(row?.data.endAt?localInZone(row.data.endAt,tz):defaults.end);
    const [busy,setBusy]=React.useState(false),[error,setError]=React.useState('');
    return <form className="wellness-form" onSubmit={async e=>{e.preventDefault();if(!owns()||busy)return;setBusy(true);setError('');try{
        const startAt=parseLocalTime(start,tz,'',row?.data.startAt),endAt=parseLocalTime(end,tz,'',row?.data.endAt);
        const pauses=(data.pauses||[]).map((p:any)=>({startAt:new Date(Math.max(Date.parse(startAt),Date.parse(p.startAt))).toISOString(),endAt:new Date(Math.min(Date.parse(endAt),Date.parse(p.endAt||endAt))).toISOString()})).filter((p:any)=>p.startAt<p.endAt);
        const next={...data,startAt,endAt,pauses,date:dateInZone(startAt,tz),status:'completed',timezone:tz,provider:data.provider||'manual',userEdited:true};
        validateActivity(next);await ctx.write('activities',next,stableId.current,false,row?.revision);if(!owns())return;onSaved();ctx.close();
    }catch(e:any){if(owns())setError(e.message);}finally{if(owns())setBusy(false);}}}>
        <div className="form-grid">
            <div className="field"><label htmlFor={prefix+'type'}>{t("活動")}</label><select id={prefix+'type'} value={data.activityType} onChange={e=>set({...data,activityType:e.target.value})}>{ACTIVITY_TYPES.map(k=><option key={k} value={k}>{t(ACTIVITY_LABELS[k])}</option>)}</select></div>
            <div className="field"><label htmlFor={prefix+'rpe'}>{t("整堂 RPE 0–10")}</label><input id={prefix+'rpe'} type="number" min="0" max="10" step=".5" value={data.sessionRpe??''} onChange={e=>set({...data,sessionRpe:e.target.value===''?null:Number(e.target.value)})}/></div>
            <div className="field"><label htmlFor={prefix+'start'}>{t("開始")}</label><input id={prefix+'start'} type="datetime-local" required value={start} onChange={e=>setStart(e.target.value)}/></div>
            <div className="field"><label htmlFor={prefix+'end'}>{t("結束")}</label><input id={prefix+'end'} type="datetime-local" required value={end} onChange={e=>setEnd(e.target.value)}/></div>
            {['walking','running','cycling','other'].includes(data.activityType)&&<div className="field"><label htmlFor={prefix+'distance'}>{t("距離 km")}</label><input id={prefix+'distance'} type="number" min="0" step=".01" value={data.distanceMeters==null?'':data.distanceMeters/1000} onChange={e=>set({...data,distanceMeters:e.target.value===''?null:Number(e.target.value)*1000})}/></div>}

        </div>
        {data.activityType==='strength'&&<div className="field"><label htmlFor={prefix+'session'}>{t("訓練紀錄")}</label><select id={prefix+'session'} value={data.sessionId||''} onChange={e=>set({...data,sessionId:e.target.value||undefined})}><option value="">{t("不連結")}</option>{ctx.rows.filter(r=>r.kind==='sessions').sort((a,b)=>String(b.data.date).localeCompare(String(a.data.date))).slice(0,60).map(r=><option key={r.id} value={r.id}>{r.data.date} · {r.data.name||(t("訓練"))}</option>)}</select></div>}

        {data.pauses?.length>0&&<details><summary>{t("暫停") + " "}{data.pauses.length}{" " + t("次")}</summary>{data.pauses.map((p:any,i:number)=><p key={i}>{dateTime(p.startAt)} — {p.endAt?dateTime(p.endAt):(t("目前"))}</p>)}</details>}
        <div className="field"><label htmlFor={prefix+'note'}>{t("備註")}</label><textarea id={prefix+'note'} value={data.note||''} onChange={e=>set({...data,note:e.target.value})}/></div>
        {error&&<p role="alert" className="error-box">{error}</p>}
        <div className="form-actions">{row&&<Button kind="danger" disabled={busy} onClick={async()=>{if(!owns()||busy||!confirm((t("刪除這筆活動？"))))return;setBusy(true);try{await ctx.write('activities',{},row.id,true,row.revision);if(!owns())return;onSaved();ctx.close();}catch(e:any){if(owns())setError(e.message);}finally{if(owns())setBusy(false);}}}>{t("刪除")}</Button>}<Button onClick={ctx.close} disabled={busy}>{t("取消")}</Button><Button kind="primary" type="submit" disabled={busy}>{t("儲存活動")}</Button></div>
    </form>;
}
function Zones({seconds}:{seconds:number[]}){
    const total=seconds.reduce((s,x)=>s+x,0);
    if(!total)return <p>{t("尚無心率區間觀測")}</p>;
    return <div className="wellness-zones"><div className="zone-track" role="img" aria-label={seconds.map((s,i)=>'Z'+i+' '+Math.round(s/60)+(" " + t("分"))).join('，')}>{seconds.map((s,i)=>s>0&&<span key={i} className={'zone-'+i} style={{flex:s/Math.max(1,total)}}/>)}</div>
        <dl>{seconds.map((s,i)=><div key={i}><dt><i className={'zone-'+i}/>Z{i}</dt><dd>{number(s/60,1)}<small>{" " + t("分")}</small></dd></div>)}</dl></div>;
}

type LoadedWellness={key:string;at:string;rows:RecordRow[];source:WellnessRead;heartHistory:boolean;recordVersion?:string;inputRows?:RecordRow[];revision:number;value:ReturnType<typeof wellnessSnapshot>};
const nativeWellnessCache=new WeakMap<UIContext['repo'],Map<string,LoadedWellness>>();

export function Wellness({ctx,route}:{ctx:UIContext;route:string}){
    const {day,tab}=wellnessRoute(route,today());
    const recentHealth=useRecentHealth(ctx,tab==='today');
    const [stepDate,setStepDate]=React.useState<string|null>(null);
    React.useEffect(()=>setStepDate(null),[day]);
    const activityController=useActivityController();
    const setDay=(value:string)=>ctx.goto(wellnessPath(tab,value));
    const setTab=(value:WellnessTab)=>ctx.goto(wellnessPath(value,day));
    const [loaded,setLoaded]=React.useState<LoadedWellness|null>(null);
    const dailyRead=React.useRef<{key:string;repo:UIContext['repo'];recordVersion?:string;revision:number;value:WellnessRead}|null>(null);
    const [heartHistoryKey,setHeartHistoryKey]=React.useState('');
    const [loading,setLoading]=React.useState(true),[error,setError]=React.useState(''),[revision,reload]=React.useReducer(x=>x+1,0);
    const [localWatch,setWatch]=React.useState<any>(null),[busy,setBusy]=React.useState(false),[selected,setSelected]=React.useState<string[]>([]),[selecting,setSelecting]=React.useState(false);
    const [localWatchCommand,setWatchCommand]=React.useState<WatchActivityCommand|null>(null);
    const watch=activityController?.watch??localWatch,watchCommand=activityController?.pending??localWatchCommand;
    React.useEffect(()=>{setSelected([]);setSelecting(false);},[day]);
    const latest=React.useRef(ctx);latest.current=ctx;
    const owner=ctx.user.id,repo=ctx.repo,generation=ctx.privacyGeneration||0;
    const current=(c:UIContext)=>latest.current.user.id===c.user.id&&latest.current.repo===c.repo&&(latest.current.privacyGeneration||0)===(c.privacyGeneration||0);
    const timezone=getPreferences().timezone;
    const scopeKey=owner+'|'+generation+'|'+timezone+'|'+day+'|'+tab;
    const includeHeartHistory=tab!=='today'||heartHistoryKey===scopeKey;
    const webRows=repo.readScopedView?undefined:ctx.rows;
    const prior=repo.readScopedView&&ctx.recordVersion?nativeWellnessCache.get(repo)?.get(scopeKey):undefined;
    const cached=prior&&prior.recordVersion===ctx.recordVersion&&Date.now()-Date.parse(prior.at)<60_000&&revision===0&&(!includeHeartHistory||prior.heartHistory)?prior:undefined;
    React.useEffect(()=>{
        let live=true;
        if(cached){
            setLoaded(cached);setLoading(false);setError('');
            dailyRead.current=tab==='today'&&!cached.heartHistory?{key:scopeKey,repo,recordVersion:ctx.recordVersion,revision,value:cached.source}:null;
            return;
        }
        setLoading(true);setError('');
        let worker:Worker|undefined;
        const previous=dailyRead.current;
        const initial=previous?.key===scopeKey&&previous.repo===repo&&previous.recordVersion===ctx.recordVersion&&previous.revision===revision?previous.value:undefined;
        const source=repo.readScopedView?readWellnessRows(repo,day,tab,timezone,includeHeartHistory,initial):Promise.resolve({rows:webRows||[],version:''});
        void source.then(result=>{
            if(!live)return;
            dailyRead.current=repo.readScopedView&&tab==='today'&&!includeHeartHistory?{key:scopeKey,repo,recordVersion:ctx.recordVersion,revision,value:result}:null;
            const at=new Date().toISOString();
            worker=new Worker(new URL('../workers/wellness.ts',import.meta.url),{type:'module'});
            worker.onmessage=event=>{
                if(!live)return;
                if(event.data.error)setError(event.data.error);
                else {
                    const next:LoadedWellness={key:scopeKey,at,rows:event.data.rows,source:result,heartHistory:includeHeartHistory,recordVersion:ctx.recordVersion,inputRows:webRows,revision,value:event.data.value};
                    if(repo.readScopedView&&ctx.recordVersion){
                        let entries=nativeWellnessCache.get(repo);
                        if(!entries){entries=new Map();nativeWellnessCache.set(repo,entries);}
                        entries.delete(scopeKey);entries.set(scopeKey,next);
                        if(entries.size>2)entries.delete(entries.keys().next().value!);
                    }
                    setLoaded(next);
                }
                setLoading(false);worker?.terminate();worker=undefined;
            };
            worker.onerror=()=>{if(live){setLoading(false);setError((t("健康分析計算失敗，請重試。")));}worker?.terminate();worker=undefined;};
            worker.postMessage({rows:result.rows,owner,day,timezone,section:tab,at,scope:true,includeHeartHistory});
        }).catch(e=>{if(live){setError(e.message||(t("健康資料讀取失敗")));setLoading(false);}});
        return()=>{live=false;worker?.terminate();};
    },[repo,owner,generation,day,tab,timezone,ctx.recordVersion,webRows,revision,scopeKey,includeHeartHistory]);
    React.useEffect(()=>{
        if(activityController)return;
        const native=nativeBridge();if(!native){setWatch(null);return;}
        let alive=true,working=false;
        const poll=async()=>{if(working||document.hidden)return;working=true;try{const result=await native.getGalaxyWatchStatus({userId:owner});if(alive)setWatch(result.watches?.find((w:any)=>w.watchId===result.watchId&&w.paired)||null);}catch{if(alive)setWatch(null);}finally{working=false;}};
        void poll();const timer=setInterval(poll,5000);return()=>{alive=false;clearInterval(timer);};
    },[owner,repo,generation,revision]);
    const shown=cached||(loaded?.key===scopeKey?loaded:null);
    const rows=React.useMemo(()=>shown?.rows||[],[shown]);
    const empty=React.useMemo(()=>wellnessSnapshot([],day,timezone,tab),[day,timezone,tab]);
    const hasAnalysis=!!shown;
    const ready=!!shown&&(shown===cached||!loading&&shown.revision===revision)&&shown.recordVersion===ctx.recordVersion&&shown.inputRows===webRows&&(!includeHeartHistory||shown.heartHistory);
    const view=shown?.value||empty;
    const historyReady=tab!=='today'||Boolean(shown?.heartHistory);
    const historyAnchor=React.useRef<HTMLElement>(null);
    React.useEffect(()=>{
        if(tab!=='today'||!hasAnalysis||includeHeartHistory||!historyAnchor.current)return;
        const node=historyAnchor.current;
        const observer=new IntersectionObserver(entries=>{
            if(entries.some(entry=>entry.isIntersecting)){setHeartHistoryKey(scopeKey);observer.disconnect();}
        },{rootMargin:'120px'});
        observer.observe(node);
        return()=>observer.disconnect();
    },[tab,hasAnalysis,includeHeartHistory,scopeKey]);

    const savedWeeks=React.useRef(new Set<string>());
    React.useEffect(()=>{
        if(tab!=='healthspan'||!ready||day!==today()||!view.vo2||view.vo2Recorded)return;
        const week=weekOf(day),key=owner+'|'+generation+'|'+week;
        if(savedWeeks.current.has(key)||rows.some(r=>r.kind==='health'&&r.data.metric==='vo2max'&&r.data.provider==='atlas'&&r.data.week===week&&r.data.method===view.vo2?.method))return;
        savedWeeks.current.add(key);const captured=ctx;
        void saveVo2({...ctx,rows},view.profile).then(()=>{if(current(captured))reload();}).catch(e=>{savedWeeks.current.delete(key);if(current(captured))setError(e.message);});
    },[ready,tab,day,owner,generation,view.vo2]);
    const localCtx={...ctx,rows};
    const profile=()=>ctx.modal((t("身體與活動資料")),<ProfileForm ctx={localCtx} profile={view.profile} onSaved={reload} restingReference={view.currentNight?.rhr!=null?{value:view.currentNight.rhr,source:view.currentNight.rhrSource||view.currentNight.source}:undefined} maximumReference={view.maximum.value!==null?{value:view.maximum.value,method:view.maximum.method}:undefined}/>);
    const journal=()=>ctx.modal(day+(" " + t("身體與生活")),<BodyJournalForm ctx={localCtx} defaultDate={day} row={rows.find(r=>r.kind==='body_journal'&&r.data.date===day)}/>);
    const edit=(row?:RecordRow)=>row&&['active','paused'].includes(row.data.status)?setTab('today'):ctx.modal(row?(t("編輯活動")):(t("補登活動")),<ActivityForm ctx={localCtx} row={row} day={day} onSaved={reload}/>);
    const sleep=(selected?:RecordRow)=>{
        const episode=selected||view.sleep;
        if(!episode){ctx.goto('/body/sleep?date='+day);return;}
        const originals=repo.readScopedView?shown?.source.rows||[]:ctx.rows;
        openSleepEpisode(localCtx,episode,originals,row=>ctx.modal((t("睡眠時間")),<SleepForm ctx={localCtx} row={row}/>));
    };
    const localActivity=watchActivityState(rows,watch,owner);
    const active=activityController?activityController.active:localActivity.active;
    const watchActivity=activityController?activityController.activity?.id===watch?.activity?.id?activityController.activity:null:localActivity.watchActivity;
    const command=async(action:string,type?:string)=>{
        if(activityController){await activityController.command(action,type);reload();if(action==='start')ctx.goto(wellnessPath('activity',today()));return;}
        if(busy||watchCommand)return;setBusy(true);setError('');const captured=ctx;
        const sentAt=Date.now();
        try{
            const watchOwned=!!watchActivity||active?.data.provider==='galaxy_watch';
            if(watchOwned&&(!watch?.reachable||!watch?.paired)){if(current(captured))setError((t("請連接 Galaxy Watch，或在錶上操作目前活動。")));return;}
            if(watch?.reachable&&watch?.paired&&(watchOwned||!active)){
                const activityId=watchActivity?.id||active?.data.deviceActivityId||active?.id||'';
                await nativeBridge().controlWatchActivity({userId:owner,action,activityType:type,activityId,restingHeartRate:view.resting,maximumHeartRate:view.maximum.value});
                if(current(captured))setWatchCommand({action,type,activityId,sentAt});reload();
            }else if(action==='start'){
                const at=new Date().toISOString();await ctx.write('activities',{activityType:type,status:'active',startAt:at,date:dateInZone(at,getPreferences().timezone),timezone:getPreferences().timezone,provider:'manual',pauses:[]});
            }else if(active)await ctx.write('activities',transitionActivity(active.data,action as any),active.id,false,active.revision);
            if(current(captured)){reload();if(action==='start')ctx.goto(wellnessPath('activity',today()));}
        }catch(e:any){if(current(captured))setError(e.message);}finally{if(current(captured))setBusy(false);}
    };
    const start=()=>{ctx.modal((t("開始活動")),<div className="wellness-start">{ACTIVITY_TYPES.map(type=><Button key={type} onClick={()=>{ctx.close();void command('start',type);}}>{t(ACTIVITY_LABELS[type])}</Button>)}
        <p>{watch?.reachable&&watch?.paired?(t("在 Galaxy Watch 開始")):(t("在手機記錄活動時間"))}</p></div>);};
    const candidate=async(data:any,status:'completed'|'dismissed')=>{
        if(busy)return;setBusy(true);setError('');const captured=ctx;
        try{await ctx.write('activities',{...data,status,date:dateInZone(data.startAt,getPreferences().timezone),timezone:getPreferences().timezone,provider:'galaxy_watch',userConfirmed:status==='completed'});if(current(captured))reload();}
        catch(e:any){if(current(captured))setError(e.message);}finally{if(current(captured))setBusy(false);}
    };
    const merge=async(activityType?:string)=>{
        const chosen=rows.filter(r=>r.kind==='activities'&&selected.includes(r.id)&&r.data.status==='completed').sort((a,b)=>a.data.startAt.localeCompare(b.data.startAt));if(chosen.length<2)return;
        const ranges=unionIntervals(chosen.flatMap(r=>activityIntervals(r.data)));if(!ranges.length)return;
        const first=ranges[0],last=ranges.at(-1)!;
        const data={...chosen[0].data,activityType:activityType||chosen[0].data.activityType,status:'completed',startAt:new Date(first.start).toISOString(),endAt:new Date(last.end).toISOString(),date:dateInZone(new Date(first.start),getPreferences().timezone),
            distanceMeters:null,sessionRpe:null,deviceActivityId:undefined,deviceRevision:undefined,sessionId:undefined,pauses:ranges.slice(1).map((x,i)=>({startAt:new Date(ranges[i].end).toISOString(),endAt:new Date(x.start).toISOString()})),mergedFrom:chosen.map(r=>r.id),userEdited:true,provider:'manual'};
        if(busy)return;setBusy(true);const captured=ctx;
        try{if(!ctx.writeBatch)throw Error((t("請更新 App 後合併活動")));await ctx.writeBatch([{kind:'activities',data},...chosen.map(r=>({kind:'activities' as const,data:{...r.data,status:'dismissed',userEdited:true},entityId:r.id,expectedRevision:r.revision}))]);if(current(captured)){setSelected([]);setSelecting(false);reload();}}catch(e:any){if(current(captured))setError(e.message);}finally{if(current(captured))setBusy(false);}
    };
    const activityControl=activityController?activityController.activity:watchActivity||active?.data;
    const [clockNow,setClockNow]=React.useState(Date.now());
    React.useEffect(()=>{if(activityController||(!activityControl||activityControl.status!=='active')&&!watchCommand)return;const timer=setInterval(()=>setClockNow(Date.now()),1000);return()=>clearInterval(timer);},[!!activityController,activityControl?.id,activityControl?.startAt,activityControl?.status,watchCommand]);
    React.useEffect(()=>{
        if(watchCommand&&watchCommandAcknowledged(watch,watchCommand))setWatchCommand(null);
    },[watch,watchCommand]);
    const liveHr=liveWatchHeartRate(watch,clockNow);
    const liveBounds=heartRateZoneBounds(view.profile.heartRateZones,view.resting,view.maximum.value),liveZone=liveHr===null?null:heartRateZone(liveHr,liveBounds);
    const [exporting,setExporting]=React.useState(false);
    const exportView=async()=>{
        if(exporting)return;setExporting(true);const captured=ctx;
        try{
            const raw=repo.readScopedView?(await repo.readScopedView(wellnessQueries(day,'all'))).rows:captured.rows;
            if(!current(captured))return;
            const at=new Date().toISOString();
            const data=scopeWellnessRows(raw.filter(r=>r.userId===owner),day,'all',timezone,true,at);
            const full=await new Promise<ReturnType<typeof wellnessSnapshot>>((resolve,reject)=>{
                const worker=new Worker(new URL('../workers/wellness.ts',import.meta.url),{type:'module'});
                worker.onmessage=e=>{worker.terminate();if(e.data.error)reject(Error(e.data.error));else resolve(e.data.value);};
                worker.onerror=()=>{worker.terminate();reject(Error((t("匯出分析失敗"))));};
                worker.postMessage({rows:data,day,timezone,section:'all',at});
            });
            if(current(captured))downloadText(JSON.stringify({date:day,profile:full.profile,strength:full.muscle,loadTrend:full.loadTrend,recovery:full.recovery,recoveryDisplay:full.recoveryDisplay,sleep:full.sleepPlan,steps:full.steps,energy:full.energy,vo2:full.vo2,healthspan:full.span,journal:full.journal},null,2),'TrainingAtlas-health-'+day+'.json','application/json');
        }catch(e:any){if(current(captured))setError(e.message||(t("匯出分析失敗")));}finally{if(current(captured))setExporting(false);}
    };
    const gripSummary=React.useMemo(()=>summarizeGrip(rows,owner,{from:day,to:day}).latest,[rows,owner,day]);
    const gripUnit=getPreferences().weightUnit==='lb'?'lb':'kg';
    const gripValue=(kg:number|undefined)=>kg==null?'—':number(gripUnit==='lb'?kg/0.45359237:kg,1);
    const [gripBusy,setGripBusy]=React.useState(false);
    const openGrip=async()=>{
        if(gripBusy)return;setGripBusy(true);const captured=ctx;
        try{
            const available=shown?rows:repo.readScopedView?(await repo.readScopedView([{kinds:['health'],metric:'grip_strength',from:move(day,-90),to:day}])).rows:captured.rows;
            if(current(captured))captured.modal((t("記錄握力")),<GripForm ctx={{...captured,rows:available.filter(r=>r.userId===owner)}} defaultDate={day} compact onSaved={reload}/>);
        }catch(e:any){if(current(captured))setError(e.message||(t("無法讀取握力紀錄")));}finally{if(current(captured))setGripBusy(false);}
    };
    const loadSleepSignals=React.useCallback(async(row:RecordRow)=>{
        const captured=latest.current;
        const signals=await readSleepSignals(captured,row,timezone);
        return current(captured)?signals:[];
    },[repo,owner,generation,timezone,ctx.recordVersion,ctx.rows]);

    const dateId=React.useId();
    const latestNight=view.nights.filter(n=>n.date<day).at(-1);
    const nightDate=view.currentNight?.date||day;
    const mixedNightDates=nightDate!==day&&(view.recoveryDisplay.date!==nightDate||view.hrvReading.date!==nightDate);
    const readingNote=(date:string,_text:string)=>date!==day?date.slice(5).replace('-','/'):'';
    const sleepMinutes=view.currentNight?.minutes??view.currentNight?.observedMinutes;
    const baselineNights=view.recovery?.nights??0;
    const score=view.recoveryDisplay.score,samsungEnergy=view.recoveryDisplay.kind==='samsung',scoreBand=recoveryScoreBand(score,view.recovery?.mode,view.recoveryDisplay.kind);
    const loadAvailable=!!(view.heartSeconds&&view.maximum.value);
    const emptyHealth=tab==='today'&&ready&&!view.sleep&&sleepMinutes==null&&score==null
        &&!loadAvailable&&!view.latestStress&&!view.passiveHrv&&view.hrvReading.value==null&&view.currentNight?.rhr==null
        &&view.steps.steps==null&&view.energy.totalKcal==null&&view.intake.kcal==null&&!view.activities.length
        &&!view.stepDays.some(point=>point.value!=null)
        &&!rows.some(row=>['sleep','measurements','activities'].includes(row.kind)||row.kind==='health'&&row.data.metric!=='grip_strength');
    const device=()=>ctx.modal((t("資料同步")),<HealthDeviceStatus ctx={ctx}/>);
    const diff=(value:number|null|undefined,base:number|null|undefined,unit:string)=>value==null||base==null?'':(value-base>0?'+':'')+number(value-base,1)+' '+unit;
    const activityDetail=(row:typeof view.activities[number])=>ctx.modal(t(ACTIVITY_LABELS[row.data.activityType as keyof typeof ACTIVITY_LABELS])||(t("活動")),<div className="wellness wellness-detail">
        <p>{dateTime(row.data.startAt)} — {row.data.endAt?dateTime(row.data.endAt,{timeStyle:'short',dateStyle:undefined}):(t("進行中"))}</p>
        <dl className="wellness-mini detail-metrics"><div><dt>{t("活動時間")}</dt><dd>{duration(intervalMs(activityIntervals(row.data))/60000)}</dd></div><div><dt>{t("平均心率")}</dt><dd>{number(row.summary?.meanBpm)} <small>bpm</small></dd></div><div><dt>{t("距離")}</dt><dd>{number(row.data.distanceMeters==null?null:row.data.distanceMeters/1000,2)} <small>km</small></dd></div><div><dt>{t("活動淨消耗")}</dt><dd>{number(row.energy.netKcal)} <small>kcal</small></dd></div></dl>
        <h2>{t("心率區間")}</h2><Zones seconds={row.summary?.zoneSeconds||[0,0,0,0,0,0]}/>
        <dl className="wellness-breakdown"><div><dt>{t("心率負荷")}</dt><dd>{number(cardiovascularStrain(row.summary?.edwardsTrimp),1)} / 21</dd></div><div><dt>{t("整堂 RPE 負荷")}</dt><dd>{number(row.summary?.sessionRpeLoad)}</dd></div><div><dt>{t("1 分鐘心率下降")}</dt><dd>{number(row.summary?.recovery?.oneMinute)} bpm</dd></div><div><dt>{t("2 分鐘心率下降")}</dt><dd>{number(row.summary?.recovery?.twoMinutes)} bpm</dd></div></dl>
        {row.data.sessionId&&<a className="health-inline-link" href={'#/train?session='+row.data.sessionId} onClick={ctx.close}>{t("查看重訓組數") + " "}<Icon name="arrow" size={16}/></a>}
        {row.data.note&&<p>{row.data.note}</p>}
        <div className="form-actions"><Button onClick={ctx.close}>{t("關閉")}</Button><Button kind="primary" onClick={()=>edit(row)}>{t("編輯")}</Button></div>
    </div>);
    const previewMerge=()=>ctx.modal((t("合併活動")),<MergeActivities rows={rows.filter(r=>selected.includes(r.id))} onCancel={ctx.close} onConfirm={type=>{ctx.close();void merge(type);}}/>);
    const activityBar=!activityController&&(activityControl||watchCommand)&&<section className="wellness-live" aria-label={t("進行中的活動")}><div><span>{activityControl?t(ACTIVITY_LABELS[activityControl.activityType as keyof typeof ACTIVITY_LABELS]):(t("開始活動"))}<small> · {watchActivity||watchCommand||active?.data.provider==='galaxy_watch'?'Galaxy Watch':(t("手機"))}</small></span><strong>{activityControl?elapsed(intervalMs(activityIntervals(activityControl,clockNow))):'—'}</strong><span>{number(liveHr)} bpm{liveZone!==null?' · Z'+liveZone+' '+heartRateZoneRange(liveBounds,liveZone):''} · {activityControl?.status==='paused'?(t("已暫停")):activityControl?(t("活動中")):''}</span></div><div>
        {watchCommand?<div className="watch-command-state" role="status"><span>{clockNow-watchCommand.sentAt>15000?(t("手錶尚未回覆")):(t("等待手錶確認…"))}</span><Button kind="text" onClick={device}>{t("查看連線")}</Button></div>:<div className="button-row"><Button disabled={busy} onClick={()=>void command(activityControl.status==='paused'?'resume':'pause')}>{activityControl.status==='paused'?(t("繼續")):(t("暫停"))}</Button><Button disabled={busy} onClick={()=>void command('finish')}>{t("結束")}</Button></div>}
    </div></section>;
    const gripPanel=tab==='today'&&<section className="wellness-grip" data-recorded={!!(gripSummary?.left||gripSummary?.right)||undefined} aria-label={t("每日握力")}>
            <a href={'#/body/grip?date='+day} className="grip-home-link"><strong>{t("握力")}</strong><Icon name="arrow" size={14}/></a>
            <div className="grip-home-value"><span>{t("左手")}</span><strong>{gripValue(gripSummary?.left?.bestKg)}</strong><small>{gripUnit}</small></div>
            <div className="grip-home-value"><span>{t("右手")}</span><strong>{gripValue(gripSummary?.right?.bestKg)}</strong><small>{gripUnit}</small></div>
            <Button kind="primary" disabled={gripBusy} onClick={openGrip} aria-label={t("記錄握力")}><Icon name="plus" size={16}/>{t("記錄")}</Button>
        </section>;
    return <div className="wellness">
        <HealthNavigation active={tab} day={day} onProfile={ready?profile:undefined} onDevice={device} actions={<div className="wellness-date-row">
            <div className="wellness-date"><button type="button" aria-label={t("前一天")} onClick={()=>setDay(move(day,-1))}><Icon name="arrow" size={16}/></button><label htmlFor={dateId} className="sr-only">{t("日期")}</label><span className="wellness-date-picker"><span aria-hidden="true">{new Intl.DateTimeFormat(getPreferences().locale,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'))}</span><Icon name="calendar" size={16}/><input id={dateId} type="date" max={today()} value={day} onChange={e=>{if(e.target.value)setDay(e.target.value);}}/></span><button type="button" aria-label={t("後一天")} disabled={day>=today()} onClick={()=>setDay(move(day,1))}><Icon name="arrow" size={16}/></button></div>
            {day!==today()&&<Button kind="text wellness-today-action" onClick={()=>setDay(today())}>{t("今天")}</Button>}

        </div>}>
            {day!==today()&&<button type="button" className="health-menu-today" onClick={()=>setDay(today())}>{t("今天")}</button>}
            {emptyHealth&&<button type="button" onClick={()=>ctx.modal(t("睡眠規劃"),<SleepPlanner ctx={localCtx} day={day} timezone={timezone} plan={view.sleepPlan} onSaved={reload}/>)}>{t("睡眠規劃")}</button>}
            <button type="button" onClick={()=>void openHeartRateZones(localCtx,reload)}>{t("心率區間 Zone 1–5")}</button>
            <button type="button" onClick={()=>ctx.modal((t("匯入健康資料")),<HealthImport ctx={localCtx}/>)}>{t("匯入 CSV")}</button>
            <button type="button" disabled={!ready||exporting} onClick={exportView}>{exporting?(t("匯出中…")):(t("匯出分析"))}</button>
        </HealthNavigation>
        {error&&<p className="error-box" role="alert">{error} <Button onClick={reload}>{t("重試")}</Button></p>}
        {!error&&!ready&&<progress className="wellness-loading" aria-label={t("讀取健康資料")}/>}
        {activityBar}
        <div id={'wellness-'+tab}>{hasAnalysis&&<>
        {tab==='today'&&<div className={'wellness-dashboard'+(emptyHealth?' wellness-dashboard--empty':'')}>
            <div className="wellness-summary wellness-performance">
                <HealthScoreRings sleep={typeof (view.sleep?.data.sourceSleepScore??view.sleep?.data.score??view.sleep?.data.sleepScore)==='number'?(view.sleep?.data.sourceSleepScore??view.sleep?.data.score??view.sleep?.data.sleepScore):sleepMinutes!=null?Math.min(100,Math.round(sleepMinutes/((view.profile.sleepNeedHours??8)*60)*100)):null} recovery={score} strain={loadAvailable?cardiovascularStrain(view.load,view.strainCalibration?.scale):null} date={day} sleepDate={nightDate} recoveryDate={view.recoveryDisplay.date} recoveryEstimated={score!=null&&view.recoveryDisplay.kind==='atlas'&&view.recovery?.mode==='partial'} recoveryBand={scoreBand}/>
                <div className="today-monitors">
                    <a className="today-monitor" href={'#/body/monitor?date='+day}><span>{t("健康監測")}<Icon name="arrow" size={19}/></span><strong><Icon name="heart" size={23}/>{t("生理指標")}</strong><small>{t("HRV · 心率 · 血氧")}</small></a>
                    <a className="today-monitor today-monitor-stress" data-stress-band={view.latestStress?view.latestStress.score>=2?'high':view.latestStress.score>=1?'moderate':'low':undefined} href={'#/body/stress?date='+day}><span>{t("壓力監測")}<Icon name="arrow" size={19}/></span><strong>{number(view.latestStress?.score,1)}<small>{view.latestStress?view.latestStress.score>=2?(t("高")):view.latestStress.score>=1?(t("中")):(t("低")):''}</small></strong><small>{view.latestStress?dateTime(new Date(view.latestStress.end).toISOString(),{dateStyle:undefined,timeStyle:'short',hourCycle:'h23'}):(t("尚無紀錄"))}</small></a>
                </div>
                <div className="wellness-vitals">
                    <a href={'#/body/vitals?metric=hrv&days=1&from='+day+'&to='+day}><span>HRV</span><strong>{number(view.passiveHrv?.data.value??view.hrvReading.value,1)} <small>ms</small></strong><small>{view.passiveHrv?dateTime(view.passiveHrv.data.measuredAt,{dateStyle:undefined,timeStyle:'short',hourCycle:'h23'}):readingNote(view.hrvReading.date,'')}</small></a>
                    <a href={'#/body/vitals?metric=rhr&days=1&from='+day+'&to='+day}><span>{t("靜息心率")}</span><strong>{number(view.currentNight?.rhr,1)} <small>bpm</small></strong><small>{readingNote(nightDate,'')}</small></a>
                </div>
            </div>

            <section className="wellness-sleep"><header><h2>{t("睡眠分期")}</h2><div className="sleep-header-actions"><Button kind="text small" aria-label={t("睡眠規劃")} onClick={()=>ctx.modal((t("睡眠規劃")),<SleepPlanner ctx={localCtx} day={day} timezone={timezone} plan={view.sleepPlan} onSaved={reload}/>)}>{t("規劃")}</Button>{view.sleep&&<Button kind="text small" onClick={()=>sleep()}>{t("調整時間")}</Button>}<a className="health-inline-link" href={'#/body/sleep?date='+nightDate}>{t("歷史") + " "}<Icon name="arrow" size={14}/></a></div></header>
                {view.sleep?<SleepTimeline compact expanded row={view.sleep} rows={rows} loadSignals={loadSleepSignals} day={nightDate} onDetails={sleep}/>:<div className="wellness-empty"><span>{t("這天尚無睡眠資料")}</span>{latestNight&&<a href={'#'+wellnessPath('today',latestNight.date)}>{t("查看") + " "}{latestNight.date.slice(5).replace('-','/')}{" " + t("紀錄") + " "}<Icon name="arrow" size={14}/></a>}<Button onClick={device}>{t("同步健康資料")}</Button></div>}
            </section>
            <div className="wellness-metrics">
                <section className="wellness-steps"><header><h2>{t("步數")}</h2><a className="health-inline-link step-context-link" href={'#/body/activity?date='+(stepDate||day)}>{stepDate&&stepDate.slice(5).replace('-','/')+' '}{t("活動") + " "}<Icon name="arrow" size={14}/></a></header><div className="wellness-big" aria-live="polite">{number(stepDate?view.stepDays.find(point=>point.date===stepDate)?.value??null:view.steps.steps)}<small>{" " + t("步")}</small></div>
                    <DailyTrend points={view.stepDays} from={move(day,-13)} to={day} unit={t("步")} label={t("每日步數趨勢")} chartType="bar" selectedDate={stepDate} onSelectDate={setStepDate} onOpenDate={date=>ctx.goto('/body/activity?date='+date)} baseline={view.profile.stepsGoal??8000} baselineLabel={t("目標")}/>
                    {(!stepDate||stepDate===day)&&(view.steps.nonExerciseSteps!=null||view.steps.activitySteps!=null)&&<dl className="wellness-mini"><div><dt>{t("非運動")}</dt><dd>{number(view.steps.nonExerciseSteps)}</dd></div><div><dt>{t("運動內")}</dt><dd>{number(view.steps.activitySteps)}</dd></div></dl>}
                    <details><summary>{t("步數紀錄")}</summary><table><thead><tr><th>{t("日期")}</th><th>{t("步數")}</th></tr></thead><tbody>{view.stepDays.slice(-30).reverse().map(x=><tr key={x.date}><td><a href={'#/body/today?date='+x.date}>{x.date}</a></td><td>{number(x.value)}</td></tr>)}</tbody></table></details>
                </section>
                <section className="wellness-energy"><header><h2>{t("能量")}</h2><a className="health-inline-link" href={'#/nutrition?date='+day}>{t("飲食") + " "}<Icon name="arrow" size={14}/></a></header><div className="energy-totals"><div><span>{t("消耗")}</span><strong>{number(view.energy.totalKcal)}</strong></div><div><span>{view.intake.kcal!=null&&!view.intake.kcalComplete?(t("已知攝取")):(t("攝取"))}</span><strong>{number(view.intake.kcal)}</strong></div><div><span>{day===today()?(t("目前差額")):(t("差額"))}</span><strong>{view.energy.balanceKcal!=null&&view.energy.balanceKcal>0?'+':''}{number(view.energy.balanceKcal)}</strong></div></div>
                    <p className="metric-note">{view.energyCycle?(t("週期消耗")):view.energyAt?(t("截至") + " ")+dateTime(view.energyAt,{timeStyle:'short',dateStyle:undefined}):view.energy.totalKcal!=null?(t("每日估計")):(t("尚無消耗資料"))}</p>
                    <details><summary>{t("消耗明細")}</summary><dl className="wellness-breakdown">{[[(t("靜息")),view.energy.rmrKcal],[(t("活動淨消耗")),view.energy.eatKcal],[(t("非運動活動")),view.energy.neatKcal],[(t("食物熱效應")),view.energy.tefKcal],[(t("去脂體重公式")),view.energy.cunninghamKcal]].map(([k,v])=><div key={String(k)}><dt>{k}</dt><dd>{number(v as number)} kcal</dd></div>)}</dl><p>{t("差額 = 攝取 − 消耗")}</p><p>{view.energyCycle?(t("採用 WHOOP 生理週期消耗。")):view.energy.method==='device_total'?(t("採用") + " ")+healthSourceName(view.energySource||{})+(" " + t("每日總消耗。")):(t("依身體資料與已記錄活動估計。"))}</p>{view.calibration?<p>{t("飲食／體重校準") + " "}{number(view.calibration.value)}{" " + t("kcal／日 ·") + " "}{view.calibration.days}{" " + t("天")}</p>:<p>{t("TDEE 校準需要 4–6 週完整飲食與體重紀錄。")}</p>}</details>
                </section>
                <section id="load-details" ref={historyAnchor}><header><h2><a href={'#/body/strain?date='+day}>Strain</a></h2><span className="metric-note">{loadAvailable?number(cardiovascularStrain(view.load,view.strainCalibration?.scale),1)+' / 21 · '+number(view.heartSeconds/3600,1)+(" " + t("h 已觀測")):(t("缺測"))}</span></header> {historyReady?<DailyTrend points={view.loadTrend.map(point=>({...point,value:point.strain}))} from={move(day,-13)} to={day} unit="/ 21" label={t("每日已觀測心率負荷")} chartType="bar"/>:<div className="trend-empty"><Button kind="text" disabled={includeHeartHistory} onClick={()=>setHeartHistoryKey(scopeKey)}>{includeHeartHistory?(t("讀取趨勢…")):(t("顯示趨勢"))}</Button></div>}
                    <Zones seconds={view.zoneSeconds}/>
                </section>
            </div>
            <section className="wellness-stress"><header><h2>{t("壓力分布")}</h2><a className="health-inline-link" href={'#/body/stress?date='+day}>{t("查看") + " "}<Icon name="arrow" size={14}/></a></header> {historyReady?<StressChart points={view.stress} start={view.dayBounds.start} end={view.dayBounds.end} excluded={view.stressExcluded} observedUntil={view.stressObservedUntil}/>:<Button kind="text" disabled={includeHeartHistory} onClick={()=>setHeartHistoryKey(scopeKey)}>{includeHeartHistory?(t("讀取中…")):(t("顯示圖表"))}</Button>}</section>
            {emptyHealth && !gripSummary?.left && !gripSummary?.right && recentHealth.row ? <RecentHealthReading reading={recentHealth} action={<Button kind="text" disabled={gripBusy} onClick={openGrip} aria-label={t("記錄握力")}><Icon name="plus" size={16}/>{t("記錄握力")}</Button>}/> : gripPanel}
            <nav className="health-destinations" aria-label={t("健康分類")}>{[...(emptyHealth?[['monitor',t("健康監測")],['stress',t("壓力監測")],['strain','Strain']]:[]),['sleep',(t("睡眠"))],['vitals',(t("生理指標"))],['activity',(t("活動"))],['measurements',(t("身體量測"))],['journal-impact',(t("生活影響"))],['healthspan',(t("長期健康"))]].map(([key,label])=><a key={key} href={'#/body/'+key+'?date='+(key==='sleep'?nightDate:day)}><span>{label}</span><Icon name="arrow" size={16}/></a>)}</nav>

        </div>}
        {tab==='activity'&&<>
            <div className="wellness-actions"><Button kind="primary" disabled={!ready||busy||!!activityControl||!!watchCommand} onClick={start}>{t("開始活動")}</Button><Button disabled={!ready} onClick={()=>edit()}>{t("補登")}</Button>{view.activities.some(r=>r.data.status==='completed')&&<Button kind="text" onClick={()=>{setSelecting(!selecting);setSelected([]);}}>{selecting?(t("取消選取")):(t("選取"))}</Button>}</div>
            {selecting&&<div className="selection-toolbar"><span>{t("已選") + " "}{selected.length}{" " + t("筆")}</span><Button disabled={busy||selected.length<2} onClick={previewMerge}>{t("合併")}</Button></div>}
            {view.candidates.length>0&&<section className="activity-candidates"><h2>{t("可能的活動")}</h2>{view.candidates.map(a=><div className="wellness-activity" key={a.startAt}><div><strong>{dateTime(a.startAt,{timeStyle:'short',dateStyle:undefined})}–{dateTime(a.endAt,{timeStyle:'short',dateStyle:undefined})}</strong><span>{number((Date.parse(a.endAt)-Date.parse(a.startAt))/60000)}{" " + t("分鐘")}</span></div><div className="button-row"><Button disabled={busy} onClick={()=>void candidate(a,'completed')}>{t("確認")}</Button><Button kind="text" disabled={busy} onClick={()=>void candidate(a,'dismissed')}>{t("略過")}</Button></div></div>)}</section>}
            <section className="activity-list">{view.activities.filter(r=>r.data.status!=='dismissed').length===0?<div className="wellness-empty"><h2>{t("這天沒有活動紀錄")}</h2><Button disabled={!ready} onClick={()=>edit()}>{t("補登活動")}</Button></div>:view.activities.filter(r=>r.data.status!=='dismissed').map(r=><article key={r.id} className="wellness-activity">
                {selecting&&<label className="activity-select"><input type="checkbox" aria-label={(t("選取") + " ")+t(ACTIVITY_LABELS[r.data.activityType as keyof typeof ACTIVITY_LABELS])+' '+dateTime(r.data.startAt,{timeStyle:'short',dateStyle:undefined})} disabled={r.data.status!=='completed'} checked={selected.includes(r.id)} onChange={e=>setSelected(e.target.checked?[...selected,r.id]:selected.filter(x=>x!==r.id))}/></label>}
                <button className="activity-open" onClick={()=>['active','paused'].includes(r.data.status)?document.querySelector('.activity-dock,.wellness-live')?.scrollIntoView({behavior:'smooth'}):activityDetail(r)}><span className="activity-type-icon"><Icon name={({walking:'walk',running:'run',cycling:'bike',strength:'train'} as Record<string,string>)[r.data.activityType]||'body'} size={22}/></span><span className="activity-title"><strong>{t(ACTIVITY_LABELS[r.data.activityType as keyof typeof ACTIVITY_LABELS])}</strong><small>{dateTime(r.data.startAt,{timeStyle:'short',dateStyle:undefined})} · {number(intervalMs(activityIntervals(r.data))/60000)}{" " + t("分")}</small></span><span className="activity-value"><strong>{number(r.summary?.meanBpm)}<small> bpm</small></strong><small>{r.data.distanceMeters!=null?number(r.data.distanceMeters/1000,2)+' km':number(r.energy.netKcal)+' kcal'}</small></span><Icon name="arrow" size={15}/></button>
            </article>)}</section>
            {view.muscle.length>0&&<section className="wellness-strength"><h2>{t("肌力負荷")}</h2>{view.muscle.map(g=><details key={g.exerciseId+g.comparisonKey}><summary><strong>{g.label}</strong><span>{g.week.sets}{" " + t("組 ·") + " "}{number(g.days.at(-1)?.estimateKg,1)} kg e1RM</span></summary><p>{t("近 7 天") + " "}{g.week.hardSets}{" " + t("組 RIR ≤3 · 總訓練量") + " "}{number(g.week.tonnageKg)} kg</p><DailyTrend points={g.days.map(d=>({date:d.date,value:d.estimateKg}))} from={move(day,-27)} to={day} unit="kg" label={g.label+(" " + t("e1RM 趨勢"))}/><details><summary>{t("生理資料與肌力預測")}</summary>{g.validation.candidates.length?<div className="adaptive-table-scroll"><table><thead><tr><th>{t("加入資料")}</th><th>{t("配對／回測")}</th><th>{t("原 MAE")}</th><th>{t("加入後 MAE")}</th><th>{t("偏差")}</th></tr></thead><tbody>{g.validation.candidates.map((c:any)=><tr key={c.features.map((f:any)=>f.metric+f.sourceKey).join('+')}><th>{c.features.map((f:any)=>({sleep_hours:(t("睡眠")),hrv:'HRV',rhr:(t("靜息心率")),fatigue:(t("疲勞")),energy:(t("精神")),grip_left:(t("左握力")),grip_right:(t("右握力")),protein_g:(t("前日蛋白質")),carbohydrate_g:(t("前日碳水")),energy_kcal:(t("前日熱量"))} as Record<string,string>)[f.metric]||f.metric).join(' + ')}<small>{[...new Set(c.features.map((f:any)=>f.source))].join(' · ')}</small></th><td>{c.pairedCount} / {c.testCount}</td><td>{number(c.baseline.maeKg,1)} kg</td><td>{number(c.physiology.maeKg,1)} kg</td><td>{number(c.physiology.biasKg,1)} kg</td></tr>)}</tbody></table></div>:<p>{t("尚無訓練前可用的配對資料。")}</p>}<p className="small">{t("已有") + " "}{g.validation.trainingOnlyCount}{" " + t("次訓練歷史預測；每種資料累積 24 次較早的配對訓練後開始比較。")}</p></details></details>)}</section>}
        </>}
        {tab==='journal-impact'&&<>
            <div className="wellness-actions"><Button kind="primary" disabled={!ready} onClick={journal}>{t("記日誌")}</Button><BodyQuestionsButton ctx={localCtx}/></div>
            {view.journal.length===0?<section className="wellness-empty"><h2>{t("習慣比較累積中")}</h2><p>{t("每個習慣有／沒有各 5 天，開始比較後續 HRV、心率與睡眠。")}</p></section>:<><div className="journal-period"><span>{t("近 90 天")}</span><span>{t("差異與 95% 信賴區間")}</span></div><JournalImpacts impacts={view.journal}/></>}
        </>}
        {tab==='healthspan'&&<>
            <HealthspanTable view={view} day={day} loading={!ready} onProfile={profile} onVo2={()=>openVo2Profile(localCtx,view.profile,reload)} onMeasurement={()=>ctx.modal((t("VO₂max 量測")),<MeasurementForm ctx={localCtx} defaultMetric="vo2max"/>)}/>
        </>}
        </>}</div>
    </div>;
}

function MergeActivities({rows,onCancel,onConfirm}:{rows:RecordRow[];onCancel:()=>void;onConfirm:(type:string)=>void}){
    const ordered=rows.slice().sort((a,b)=>a.data.startAt.localeCompare(b.data.startAt));
    const [type,setType]=React.useState(ordered[0]?.data.activityType||'other');
    const ranges=unionIntervals(ordered.flatMap(r=>activityIntervals(r.data))),gap=ranges.slice(1).reduce((sum,r,i)=>sum+r.start-ranges[i].end,0);
    return <div className="wellness wellness-detail"><label className="field"><span>{t("活動類型")}</span><select aria-label={t("活動類型")} value={type} onChange={e=>setType(e.target.value)}>{ACTIVITY_TYPES.map(k=><option key={k} value={k}>{t(ACTIVITY_LABELS[k])}</option>)}</select></label><div className="merge-preview">{ordered.map(r=><div key={r.id}><strong>{t(ACTIVITY_LABELS[r.data.activityType as keyof typeof ACTIVITY_LABELS])}</strong><span>{dateTime(r.data.startAt)} — {dateTime(r.data.endAt,{timeStyle:'short',dateStyle:undefined})}</span></div>)}</div><dl className="wellness-mini"><div><dt>{t("活動時間")}</dt><dd>{duration(intervalMs(ranges)/60000)}</dd></div><div><dt>{t("中間空檔")}</dt><dd>{duration(gap/60000)}</dd></div></dl><p>{t("原紀錄會由合併活動取代。距離與整堂 RPE 需重新填寫，空檔列為暫停。")}</p><div className="form-actions"><Button onClick={onCancel}>{t("取消")}</Button><Button kind="primary" onClick={()=>onConfirm(type)}>{t("合併") + " "}{rows.length}{" " + t("筆")}</Button></div></div>;
}
