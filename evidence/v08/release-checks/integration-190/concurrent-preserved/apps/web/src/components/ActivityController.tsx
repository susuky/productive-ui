import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import type {RecordRow} from '../../../../packages/domain/types.ts';
import {id} from '../../../../packages/domain/types.ts';
import {dateInZone,latestPreference} from '../../../../packages/domain/preferences.ts';
import {transitionActivity,ACTIVITY_LABELS,activityIntervals,intervalMs,heartRateZoneBounds,heartRateZone,heartRateZoneRange} from '../../../../packages/domain/activity.ts';
import {nativeBridge} from '../lib/api.ts';
import {getPreferences,today} from '../lib/preferences.ts';
import {t} from '../lib/i18n.ts';
import {watchCommandAcknowledged,type WatchActivityCommand} from '../lib/watch-activity-command.ts';
import {recordRowsByKind,recordRowsForKinds} from '../lib/record-view.ts';
import {watchActivityState,terminalActivityRecord,liveWatchHeartRate,WATCH_HEART_RATE_MAX_AGE_MS} from '../lib/watch-activity-state.ts';
import {watchTrainingSelection} from '../lib/watch-training-selection.ts';
import {watchHealthProfile,readDailyHealthRows} from '../lib/daily-health.ts';
import {Button,Icon} from './ui.tsx';
import {coachText as c} from '../lib/coach-copy.ts';
import './ActivityController.css';

export type ActivityCommandResult={status:'applied'|'pending'}|{status:'failed';error:string};
type Controller={watch:any;zoneBounds:number[]|null;zoneEstimated:boolean;active?:RecordRow;activity:any;pending:WatchActivityCommand|null;busy:boolean;error:string;command:(action:string,type?:string,sessionId?:string)=>Promise<ActivityCommandResult>;retry:()=>Promise<void>;reconcile:()=>Promise<void>;dismissPending:()=>Promise<void>;refresh:()=>Promise<void>};
export const ActivityContext=React.createContext<Controller|null>(null);
export const useActivityController=()=>React.useContext(ActivityContext);

export function ActivityProvider({ctx,children}:{ctx:UIContext;children:React.ReactNode}){
    const [watch,setWatch]=React.useState<any>(null),[activeRows,setRows]=React.useState<RecordRow[]>([]),[pending,setPending]=React.useState<WatchActivityCommand|null>(null),[busy,setBusy]=React.useState(false),[error,setError]=React.useState('');
    const latest=React.useRef(ctx);latest.current=ctx;
    const live=React.useRef(false),working=React.useRef<Promise<void>|null>(null),sending=React.useRef(false),pendingRef=React.useRef(pending);pendingRef.current=pending;
    const [restored,setRestored]=React.useState(false);
    const [remoteTerminal,setRemoteTerminal]=React.useState<string>();
    const healthRows=React.useRef<RecordRow[]>([]);
    const [zones,setZones]=React.useState<{bounds:number[]|null;estimated:boolean}>({bounds:null,estimated:false});
    const profileRevision=React.useRef('');
    const lastProfile=React.useRef(0),handled=React.useRef(''),processing=React.useRef(false);
    const owner=ctx.user.id,repo=ctx.repo,generation=ctx.privacyGeneration||0;
    const current=()=>live.current&&latest.current.user.id===owner&&latest.current.repo===repo&&(latest.current.privacyGeneration||0)===generation;
    const webActive=React.useMemo(()=>recordRowsByKind(ctx.rows,'activities') as RecordRow[],[ctx.rows]);
    const webActiveRef=React.useRef(webActive);webActiveRef.current=webActive;
    const readActive=async(history=true)=>repo.readScopedView?(await repo.readScopedView([{kinds:['preferences']},...(history?[{kinds:['activities'] as const}]:[{kinds:['activities'] as const,status:'active'},{kinds:['activities'] as const,status:'paused'}]),{kinds:['sessions'],active:true,includeSessionChildren:true}])).rows:nativeBridge()?recordRowsForKinds(latest.current.rows,['preferences','activities','sessions','blocks','sets','exercises']) as RecordRow[]:webActiveRef.current;
    const completeTrainingSession=async(sessionId:string)=>{
        const session=await repo.get('sessions',sessionId);
        if(!current())return;
        if(!session||session.deletedAt)throw Error(c('找不到這次訓練紀錄。','Workout not found.','トレーニングが見つかりません。'));
        if(session.data.status!=='completed')await latest.current.write('sessions',{...session.data,status:'completed',recordedAt:new Date().toISOString()},sessionId,false,session.revision);
    };
    const poll=React.useCallback((force=false):Promise<void>=>{
        if(!current()||document.hidden&&!force)return Promise.resolve();
        if(working.current)return working.current;
        const task=(async()=>{
        try{
            const bridge=nativeBridge();
            const [activeOnly,status]=await Promise.all([readActive(false),bridge?bridge.getGalaxyWatchStatus({userId:owner,activityOnly:true}):Promise.resolve(null)]);
            if(!current())return;
            const next=status?.watches?.find((w:any)=>w.watchId===status.watchId&&w.paired)||null;
            const rows=repo.readScopedView&&(pendingRef.current||next?.activity?.id||activeOnly.some(row=>row.kind==='activities'))?await readActive():activeOnly;
            if(!current())return;
            setRows(rows);
            setWatch((previous:any)=>JSON.stringify(previous)===JSON.stringify(next)?previous:next);
            if(!pendingRef.current&&!watchActivityState(rows,next,owner).activity)setError('');
            const acknowledged=pendingRef.current;
            const savedTerminal=acknowledged&&terminalActivityRecord(rows,owner,acknowledged.activityId);
            const terminalAck=savedTerminal&&(['finish','cancel'].includes(acknowledged!.action))&&(!acknowledged!.localResolved||savedTerminal.data.userEdited!==true||next?.reachable&&(next?.activity?.id!==acknowledged!.activityId||['completed','dismissed'].includes(next?.activity?.status)));
            if(acknowledged&&(watchCommandAcknowledged(next,acknowledged)||terminalAck)){
                try{
                    if(acknowledged.action==='finish'&&acknowledged.sessionId&&(!savedTerminal||savedTerminal.data.status==='completed'))await completeTrainingSession(acknowledged.sessionId);
                    if(!current())return;
                    await repo.meta('watchActivityPending',null);
                    if(!current())return;
                    pendingRef.current=null;setPending(null);setError('');
                }catch(e:any){if(current())setError(e.message||c('訓練尚未完成，請重試。','Workout could not be completed. Try again.','トレーニングを完了できません。再試行してください。'));}
            }
            const queued=pendingRef.current;
            if(queued?.localResolved&&next?.reachable&&next.paired&&next.activity?.id===queued.activityId&&['active','paused'].includes(next.activity.status)&&Date.now()-queued.sentAt>5000){
                queued.sentAt=Date.now();await repo.meta('watchActivityPending',queued);
                try{await bridge.controlWatchActivity({userId:owner,action:queued.action,activityId:queued.activityId,commandId:queued.id,sessionId:queued.sessionId});}catch{}
            }
            let trainingRows=rows,ackId='',ackError='';
            const request=next?.trainingCommand;
            if(request?.id&&!status?.trainingHandledNatively&&!processing.current){
                processing.current=true;ackId=request.id;
                try{if(handled.current!==request.id){const {applyWatchSet}=await import('../lib/watch-training.ts');if(!current())return;await applyWatchSet(latest.current,request,current);if(current()){handled.current=request.id;trainingRows=await readActive();setRows(trainingRows);}}}
                catch(e:any){ackError=e.message||'記錄失敗，請在手機重試';}
                finally{processing.current=false;}
            }
            const preference=latestPreference(rows,'physiology_profile'),profileKey=(preference?.id||'')+':'+(preference?.revision||0);
            if(bridge&&next?.paired&&current()&&(ackId||profileRevision.current!==profileKey||Date.now()-lastProfile.current>30000)){
                const day=today(),preferences=getPreferences();
                const [health,{watchTraining}]=await Promise.all([readDailyHealthRows(repo,day,preferences.timezone),import('../lib/watch-training.ts')]);
                if(!current())return;
                healthRows.current=health;
                const training:any={...watchTraining(trainingRows,owner,next?.activity?.sessionId||''),...(ackId?{ackId,error:ackError}:{})};
                const rest=training.sessionId?await latest.current.restTimers.load(training.sessionId):null;
                if(!current())return;
                training.restUntil=rest?.status==='running'?Date.parse(rest.deadlineAt):0;
                const healthProfile=watchHealthProfile(healthRows.current,owner,day,preferences.timezone);
                const bounds=healthProfile.heartRateZones.bounds,estimated=healthProfile.zoneEstimated;
                setZones(previous=>JSON.stringify(previous.bounds)===JSON.stringify(bounds)&&previous.estimated===estimated?previous:{bounds,estimated});
                const payload:any={...healthProfile,userId:owner,action:'profile',locale:preferences.locale,trainingLabels:training.labels,training};
                try{await bridge.controlWatchActivity(payload);lastProfile.current=Date.now();profileRevision.current=profileKey;}catch{/* The next poll retries the profile; the last observed device state remains visible. */}
            }
        }catch(e:any){if(current())setWatch((old:any)=>old?{...old,reachable:false}:null);}
        })();
        const final=task.finally(()=>{if(working.current===final)working.current=null;});
        working.current=final;return final;
    },[owner,repo,generation]);
    React.useEffect(()=>{live.current=true;setRestored(false);setZones({bounds:null,estimated:false});profileRevision.current='';lastProfile.current=0;void repo.meta<WatchActivityCommand|null>('watchActivityPending').then(value=>{if(current()){pendingRef.current=value||null;setPending(value||null);setRestored(true);void poll();}}).catch(e=>{if(current())setError(e.message);});const timer=setInterval(()=>{if(nativeBridge())void poll();},5000);const wake=()=>{if(!document.hidden)void poll();};document.addEventListener('visibilitychange',wake);return()=>{live.current=false;clearInterval(timer);document.removeEventListener('visibilitychange',wake);};},[poll]);
    React.useEffect(()=>{if(!repo.readScopedView)setRows(webActive);if(repo.readScopedView||nativeBridge()||pendingRef.current||error)void poll();},[webActive,ctx.recordVersion,poll]);
    const trainingSession=React.useMemo(()=>watch?.paired&&watch?.activity?.sessionId?watchTrainingSelection(activeRows,owner,watch.activity.sessionId).session?.id:undefined,[activeRows,owner,watch?.paired,watch?.activity?.sessionId]);
    React.useEffect(()=>{
        if(!trainingSession)return;
        let deadline:string|undefined,status:string|undefined;
        return ctx.restTimers.subscribe(trainingSession,timer=>{
            if(timer?.deadlineAt===deadline&&timer?.status===status)return;
            deadline=timer?.deadlineAt;status=timer?.status;lastProfile.current=0;void poll();
        });
    },[ctx.restTimers,trainingSession,poll]);
    const {watchActivity,active,activity}=React.useMemo(()=>watchActivityState(repo.readScopedView?activeRows:webActive,watch,owner,pending?.localResolved?pending.activityId:remoteTerminal),[repo,activeRows,webActive,watch,owner,pending,remoteTerminal]);
    // A browser has no Wear OS bridge. Observe just its active imported
    // record, rather than repeatedly running a full account sync.
    React.useEffect(()=>{
        if(!active||active.data.provider!=='galaxy_watch'||watch?.reachable)return;
        const rowId=active.id,deviceActivityId=active.data.deviceActivityId||rowId;
        let alive=true,working=false;
        const check=async()=>{
            if(!alive||working||document.hidden||!navigator.onLine)return;working=true;
            try{
                const row:RecordRow=await latest.current.api.request('/v1/records/activities/'+encodeURIComponent(rowId));
                if(!alive||!current()||row.userId!==owner||row.id!==rowId)return;
                if(['completed','dismissed'].includes(row.data.status)){
                    setRemoteTerminal(deviceActivityId);setError('');
                    void latest.current.sync().catch(()=>{});
                }
            }catch{}finally{working=false;}
        };
        void check();const timer=setInterval(check,5000);
        return()=>{alive=false;clearInterval(timer);};
    },[active?.id,active?.revision,active?.data.provider,watch?.reachable,repo,owner,generation]);
    const send=async(command:WatchActivityCommand,sessionId?:string)=>{
        const bridge=nativeBridge();if(!bridge)throw Error(c('請在手機連接手錶','Connect your watch on your phone','スマートフォンで時計を接続してください'));
        await bridge.controlWatchActivity({userId:owner,action:command.action,commandId:command.id,activityType:command.type,activityId:command.activityId,sessionId});
    };
    const command=async(action:string,type?:string,sessionId?:string):Promise<ActivityCommandResult>=>{
        const unavailable=c('活動操作進行中，請稍後重試。','An activity action is in progress. Try again shortly.','活動の操作中です。少し待ってから再試行してください。');
        if(!restored||sending.current||pendingRef.current&&!pendingRef.current.localResolved||!current())return {status:'failed',error:unavailable};
        sending.current=true;setBusy(true);setError('');
        try{
            let target=active,targetWatch=watchActivity;
            const finishingSession=action==='finish'&&sessionId;
            if(finishingSession){
                const rows=await readActive();
                if(!current())return {status:'failed',error:unavailable};
                target=watchActivityState(rows,watch,owner,pendingRef.current?.localResolved?pendingRef.current.activityId:undefined).active;
                if(target?.data.sessionId!==sessionId)target=undefined;
                targetWatch=watchActivity?.sessionId===sessionId?watchActivity:null;
                if(!target&&!targetWatch){
                    await completeTrainingSession(sessionId);
                    if(current())await poll(true);
                    return {status:'applied'};
                }
            }
            const targetActivity=targetWatch||(target?{...target.data,id:target.id}:null);
            if(action==='start'&&targetActivity)throw Error(c('已有活動進行中','An activity is already in progress','活動はすでに実行中です'));
            if(action==='link'&&(!targetActivity||targetActivity.activityType!=='strength'||targetActivity.sessionId&&targetActivity.sessionId!==sessionId))throw Error(c('請先結束目前的活動','Finish the current activity first','現在の活動を終了してください'));
            const watchOwned=!!targetWatch||target?.data.provider==='galaxy_watch';
            if(watchOwned&&(!watch?.reachable||!watch?.paired)){
                if(!['finish','cancel'].includes(action))throw Error(c('手錶離線','Watch offline','時計がオフラインです'));
                const deviceActivityId=targetWatch?.id||target?.data.deviceActivityId||target?.id;
                if(target)await latest.current.write('activities',{...transitionActivity(target.data,action as 'finish'|'cancel'),userEdited:true},target.id,false,target.revision);
                if(nativeBridge()&&deviceActivityId){
                    const cmd:WatchActivityCommand={id:id(),action,activityId:deviceActivityId,sentAt:Date.now(),sessionId,localResolved:true};
                    await repo.meta('watchActivityPending',cmd);pendingRef.current=cmd;setPending(cmd);
                }
                if(finishingSession&&current())await completeTrainingSession(sessionId!);
                if(current())await poll(true);
                return {status:'applied'};
            }
            if(watch?.reachable&&watch?.paired&&(watchOwned||!target)){
                const cmd:WatchActivityCommand={id:id(),action,type,activityId:action==='start'?id():targetWatch?.id||target?.data.deviceActivityId||target?.id,sentAt:Date.now(),sessionId};
                await repo.meta('watchActivityPending',cmd);
                if(!current())return {status:'failed',error:unavailable};
                pendingRef.current=cmd;setPending(cmd);
                try{await send(cmd,sessionId);}catch(e){if(current())setError(c('指令尚未確認，可查詢狀態或重送','Command unconfirmed. Check status or retry.','操作を確認できません。状態を確認するか再送してください'));throw e;}
            }else if(action==='start'){
                const at=new Date().toISOString();await latest.current.write('activities',{activityType:type,status:'active',startAt:at,date:dateInZone(at,getPreferences().timezone),timezone:getPreferences().timezone,provider:'manual',pauses:[],...(sessionId?{sessionId}:{})});
            }else if(target){
                await latest.current.write('activities',action==='link'?{...target.data,sessionId}:transitionActivity(target.data,action as any),target.id,false,target.revision);
                if(finishingSession&&current())await completeTrainingSession(sessionId);
            }
            if(current())await poll(true);
            return {status:pendingRef.current?'pending':'applied'};
        }catch(e:any){
            const message=e.message||c('活動操作失敗','Activity action failed','活動の操作に失敗しました');
            if(current())setError(message);
            return {status:'failed',error:message};
        }finally{sending.current=false;if(current())setBusy(false);}
    };
    const dismissPending=async()=>{
        const cmd=pendingRef.current;if(!cmd||sending.current||!current())return;
        if(cmd.action==='start'&&watch?.reachable)return;
        const rows=await readActive(),matched=rows.find(row=>row.kind==='activities'&&row.userId===owner&&!row.deletedAt&&(row.data.deviceActivityId||row.id)===cmd.activityId&&['active','paused'].includes(row.data.status));
        if(matched&&['finish','cancel'].includes(cmd.action))await latest.current.write('activities',{...transitionActivity(matched.data,cmd.action as 'finish'|'cancel'),userEdited:true},matched.id,false,matched.revision);
        if(!current())return;
        if(['finish','cancel'].includes(cmd.action)&&nativeBridge()){const resolved={...cmd,localResolved:true};await repo.meta('watchActivityPending',resolved);pendingRef.current=resolved;setPending(resolved);}
        else{await repo.meta('watchActivityPending',null);pendingRef.current=null;setPending(null);}
        setError('');await poll(true);
    };
    const retry=async()=>{
        const cmd=pendingRef.current;if(!cmd||sending.current||!current())return;sending.current=true;setBusy(true);
        try{await poll(true);if(!current()||!pendingRef.current)return;await send(cmd,cmd.sessionId);setError('');await poll();}
        catch(e:any){if(current())setError(e.message||c('手錶尚未回覆','Waiting for watch','時計の応答待ち'));}finally{sending.current=false;if(current())setBusy(false);}
    };
    const reconcile=async()=>{
        if(sending.current)return;setBusy(true);
        try{await poll(true);if(current()&&pendingRef.current)setError(c('尚未收到手錶確認，可重送原指令','Watch has not confirmed yet. Retry the original command.','時計の確認待ちです。同じ操作を再送できます。'));}
        finally{if(current())setBusy(false);}
    };
    return <ActivityContext.Provider value={{watch,zoneBounds:zones.bounds,zoneEstimated:zones.estimated,active,activity,pending:pending?.localResolved?null:pending,busy:busy||!restored,error,command,retry,reconcile,dismissPending,refresh:poll}}>{children}</ActivityContext.Provider>;
}

export function ActivityDock({ctx}:{ctx:UIContext}){
    const control=useActivityController();
    const [now,setNow]=React.useState(Date.now());
    const dockRef=React.useRef<HTMLElement>(null);
    const running=!!control?.activity||!!control?.pending,heartAt=control?.watch?.lastHeartRateAtMs;
    React.useEffect(()=>{
        if(!running)return;
        let timer:ReturnType<typeof setTimeout>;
        const tick=()=>{
            const time=Date.now();setNow(time);
            const remaining=typeof heartAt==='number'&&Number.isFinite(heartAt)?heartAt+WATCH_HEART_RATE_MAX_AGE_MS-time:0;
            timer=setTimeout(tick,remaining>0?Math.min(1000,remaining):1000);
        };
        const visible=()=>{if(!document.hidden){clearTimeout(timer);tick();}};
        tick();document.addEventListener('visibilitychange',visible);
        return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',visible);};
    },[running,heartAt]);
    React.useLayoutEffect(()=>{
        if(!running||!dockRef.current)return;
        const dock=dockRef.current,shell=dock.closest<HTMLElement>('.main-shell');
        if(!shell)return;
        const measure=()=>shell.style.setProperty('--atlas-activity-dock-height',dock.getBoundingClientRect().height+'px');
        measure();const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null;
        observer?.observe(dock);return()=>{observer?.disconnect();shell.style.removeProperty('--atlas-activity-dock-height');};
    },[running]);
    if(!control||!control.activity&&!control.pending)return null;
    const {activity,pending,watch,busy,error}=control,isWatch=!!pending||activity?.provider==='galaxy_watch'||activity?.id===watch?.activity?.id,seconds=activity?Math.floor(intervalMs(activityIntervals(activity,now))/1000):0;
    const duration=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    const timedOut=pending&&now-pending.sentAt>=15000,hr=isWatch?liveWatchHeartRate(watch,now):null;
    const zone=hr===null?null:heartRateZone(hr,control.zoneBounds),range=zone===null?'':heartRateZoneRange(control.zoneBounds,zone);
    return <section ref={dockRef} className="activity-dock" aria-label={c('進行中的活動','Current activity','実行中のアクティビティ')}>
        <button className="activity-dock-title" onClick={()=>ctx.goto('/body/activity?date='+today())}><Icon name="heart"/><span><strong>{activity?t(ACTIVITY_LABELS[activity.activityType as keyof typeof ACTIVITY_LABELS]):c('開始活動','Start activity','開始')}</strong><small>{isWatch?(watch?.reachable===false?c('手錶離線','Watch offline','時計がオフライン'):'Galaxy Watch'):c('手機','Phone','スマートフォン')}{activity?.status==='paused'?' · '+c('已暫停','Paused','一時停止'):''} </small></span><b>{activity?duration:'—'}</b></button>
        {isWatch&&activity&&<div className="activity-live-heart" aria-label={c('即時心率區間','Live heart rate zone','現在の心拍ゾーン')}>
            <div className="activity-heart-value"><strong>{hr??'—'}</strong><small>bpm</small>{zone!==null&&<span className="activity-current-zone" data-zone={zone} title={range+' bpm'+(control.zoneEstimated?' · '+c('估算','Estimated','推定'):'')}>Zone {zone} <small>{range}</small></span>}</div>
            <div className="activity-zone-track" role="group" aria-label={c('心率區間','Heart rate zones','心拍ゾーン')}>{[0,1,2,3,4,5].map(index=><span key={index} data-zone={index} data-active={zone===index} title={'Zone '+index+' · '+heartRateZoneRange(control.zoneBounds,index)+' bpm'} aria-label={'Zone '+index+(zone===index?' · '+c('目前','Current','現在'):'')}><i/> <small>Z{index}</small></span>)}</div>
        </div>}
        {pending?<div className="activity-dock-actions"><span role="status">{timedOut?c('手錶尚未回覆','Waiting for watch','時計の応答待ち'):c('等待確認…','Confirming…','確認中…')}</span>{timedOut&&<><Button kind="small" disabled={busy} onClick={()=>void control.retry()}>{c('重送','Retry','再送')}</Button><Button kind="text small" disabled={busy} onClick={()=>void control.reconcile()}>{c('查詢狀態','Check status','状態を確認')}</Button>{(!watch?.reachable||['finish','cancel'].includes(pending.action))&&<Button kind="text small" disabled={busy} onClick={()=>void control.dismissPending()}>{c('關閉活動','Close activity','活動を閉じる')}</Button>}</>}</div>:activity&&<div className="activity-dock-actions"><Button kind="small" disabled={busy||isWatch&&!watch?.reachable} onClick={()=>void control.command(activity.status==='paused'?'resume':'pause')}>{activity.status==='paused'?c('繼續','Resume','再開'):c('暫停','Pause','一時停止')}</Button><Button kind="text small" disabled={busy} onClick={()=>{if(confirm(c('結束這次活動並儲存？','Finish and save this activity?','このアクティビティを終了して保存しますか？')))void control.command('finish');}}>{c('結束','Finish','終了')}</Button><Button kind="text small" disabled={busy} onClick={()=>{if(confirm(c('取消這次活動？已記錄的訓練組數會保留。','Discard this activity? Logged sets are kept.','この活動を破棄しますか？記録したセットは保持されます。')))void control.command('cancel');}}>{c('取消活動','Discard','活動を破棄')}</Button></div>}
        {error&&<p role="alert">{error}<Button kind="text small" onClick={()=>ctx.goto('/settings/galaxy-watch')}>{c('裝置','Devices','デバイス')}</Button></p>}
    </section>;
}
