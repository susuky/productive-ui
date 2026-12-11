import {HealthScoreRings} from './HealthScoreRings.tsx';
import {overviewCardReading,type overviewDetailReadings} from '../lib/overview-reading.ts';
import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import type {ScheduledWorkout} from '../../../../packages/domain/plan-schedule.ts';
import {scheduledWorkouts} from '../../../../packages/domain/plan-schedule.ts';
import {overviewHealthSummary} from '../lib/daily-health.ts';
import {healthSourceName} from '../lib/health-provenance.ts';
import {dailyHrvTrend} from '../lib/daily-recovery.ts';
import {nightHrvPendingText,recoveryScoreBand,recoveryBandText} from '../lib/daily-health-status.ts';
import {exerciseUnits,exerciseDisplay} from '../../../../packages/domain/exercise-settings.ts';
import {today,getPreferences,number,measurement,dateTime,readingStamp} from '../lib/preferences.ts';
import {sessionDisplayName,displayValue} from '../lib/presentation.ts';
import {exerciseName} from '../lib/exercise-names.ts';
import {overviewMetrics} from '../lib/overview-reading.ts';
import {summarizeGrip} from '../../../../packages/domain/grip-strength.ts';
import {GripForm} from './GripStrength.tsx';
import {BodyJournalForm} from './BodyJournalForm.tsx';
import {Button,Icon} from './ui.tsx';
import {coachText as c} from '../lib/coach-copy.ts';
import {HealthDeviceStatus} from './HealthDeviceStatus.tsx';
import {DailyTrend} from './WellnessCharts.tsx';
import {dayMove} from '../lib/api.ts';
import {OverviewStrength} from './OverviewStrength.tsx';
import {SleepRibbon} from './SleepRibbon.tsx';
import {FirstDaySetup} from './FirstDaySetup.tsx';
import {latestDailyJournal} from '../../../../packages/domain/daily-journal.ts';
import {RecoveryQuality} from './RecoveryQuality.tsx';
import {RecoveryFreshness} from './RecoveryFreshness.tsx';
import {workoutRecoveryAdvice,recoveryChoiceLabel,recoveryReasonText} from '../lib/workout-recovery.ts';
import './WorkoutRecovery.css';
import './TodayOverview.css';
import './TodayPerformance.css';
import './TodayWorkspace.css';
import { TrainingDate } from './TrainingDate.tsx';
import {ExerciseThumbnail} from './ExerciseThumbnail.tsx';
import {exerciseCatalog,blockExerciseMedia} from '../lib/exercises.ts';
import './TodayWorkoutPreview.css';
import {OverviewBlocks,OverviewBlock} from './OverviewBlocks.tsx';
const StartScheduledForm=React.lazy(()=>import('./PlanSchedule.tsx').then(m=>({default:m.StartScheduledForm})));
const eventTime=(row:UIContext['rows'][number])=>String(row.kind==='sessions'?(row.data.recordedAt||row.data.startAt||row.createdAt):(row.data.occurredAt||row.data.startAt||row.createdAt));
const value=(v:number|null|undefined)=>v==null?'—':number(v,0);
const sleep=(minutes:number|null|undefined)=>minutes==null?'—':Math.floor(Math.round(minutes)/60)+'h '+Math.round(minutes)%60+'m';

function TodayExercisePreview({count,children}:{count:number;children:React.ReactNode}){
    const ref=React.useRef<HTMLDetailsElement>(null);
    React.useEffect(()=>{
        const desktop=window.matchMedia('(min-width: 1100px)');
        const update=()=>{if(ref.current)ref.current.open=desktop.matches;};
        update();desktop.addEventListener('change',update);
        return()=>desktop.removeEventListener('change',update);
    },[]);
    return <details ref={ref} className="today-recorded-sets today-exercise-preview"><summary><span>{count} {c('個動作',count===1?'exercise':'exercises','種目')}</span></summary>{children}</details>;
}

function TodayActiveSession({name,date,href,logged,planned,count,action,children}:{name:string;date?:string;href:string;logged:number;planned:number;count:number;action:React.ReactNode;children:React.ReactNode}){
    const [wide,setWide]=React.useState(()=>window.matchMedia('(min-width: 1100px)').matches);
    const [choice,setChoice]=React.useState<boolean|null>(null),previewId=React.useId();
    React.useEffect(()=>{
        const desktop=window.matchMedia('(min-width: 1100px)');
        const update=()=>setWide(desktop.matches);
        desktop.addEventListener('change',update);
        return()=>desktop.removeEventListener('change',update);
    },[]);
    const readyToReview=planned>0&&logged>=planned;
    const expanded=choice??wide;
    return <>
        <div className="active-session-masthead" data-ready-review={readyToReview||undefined}>
            <h2 className="active-session-title"><a href={href}>{name}</a></h2>
            <div className="active-session-heading">
                <span className="active-session-count"><strong>{logged}<span className="active-session-fraction">{planned>0?' / '+planned:''}</span></strong><span className="active-session-count-label">{c('組已記錄',(planned>0?planned:logged)===1?'set recorded':'sets recorded','セット記録済み')}{date&&<> <time dateTime={date}>{new Intl.DateTimeFormat(getPreferences().locale,{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'UTC'}).format(new Date(date+'T12:00Z'))}</time></>}</span></span>
            </div>
        </div>
        {count>0&&<ul id={previewId} className="active-session-preview" data-expanded={expanded} data-ready-review={readyToReview||undefined}>{children}</ul>}
        <div className="active-session-actions">{action}{count>0&&<button type="button" className="active-session-disclosure" aria-label={count+' '+c('個動作',count===1?'exercise':'exercises','種目')} aria-expanded={expanded} aria-controls={previewId} onClick={()=>setChoice(!expanded)}><span><span className="active-session-disclosure-count">{count}</span> <span className="active-session-disclosure-word">{c('個動作',count===1?'exercise':'exercises','種目')}</span></span><Icon name="arrow" size={14}/></button>}</div>
    </>;
}

export function TodayOverview({ctx,healthSummary,healthView,children,settings,logActionsInTrends=false}:{ctx:UIContext;healthSummary?:ReturnType<typeof overviewHealthSummary>;healthView?:ReturnType<typeof overviewDetailReadings>;children?:React.ReactNode|((emptyLogAction:React.ReactNode)=>React.ReactElement<{children:React.ReactNode}>);settings?:React.ReactNode;logActionsInTrends?:boolean}){
    const date=today(),{timezone,locale,weightUnit}=getPreferences(),owned=React.useMemo(()=>ctx.rows.filter(r=>r.userId===ctx.user.id&&!r.deletedAt&&!r.data.privacyErased&&!r.data.contextPurged),[ctx.rows,ctx.user.id]);
    const summary=React.useMemo(()=>healthSummary??overviewHealthSummary(owned,ctx.user.id,date,timezone),[healthSummary,owned,ctx.user.id,date,timezone]);
    const nightDate=summary.nightDate||date;
    const workoutAdvice=workoutRecoveryAdvice(summary.recovery,summary.recoveryFreshness);
    const weekStart=dayMove(date,-6);
    const trend=React.useMemo(()=>dailyHrvTrend(summary.nights,summary.morningReadings,weekStart,date),[summary.nights,summary.morningReadings,weekStart,date]);
    const trendTitle=trend.morning?c('近 7 天晨間 HRV','Morning HRV this week','過去7日間の朝のHRV'):c('近 7 天夜間 HRV','Night HRV this week','過去7日間の夜間HRV');
    const active=owned.filter(r=>r.kind==='sessions'&&r.data.status==='active').sort((a,b)=>String(b.data.date).localeCompare(String(a.data.date))||b.createdAt.localeCompare(a.createdAt))[0],plans=React.useMemo(()=>scheduledWorkouts(owned,ctx.user.id).filter(p=>p.entry.date===date&&p.entry.status==='planned'),[owned,ctx.user.id,date]);
    const recorded=owned.filter(r=>r.kind==='sessions'&&r.data.date===date&&r.data.status==='completed').sort((a,b)=>eventTime(b).localeCompare(eventTime(a)))[0];
    const workout=active||recorded,completed=Boolean(!active&&recorded);
    const selected=overviewMetrics(owned,ctx.user.id),plan=plans[0],remainingPlans=workout?plans:plans.slice(1);
    const workoutSets=React.useMemo(()=>workout?owned.filter(r=>r.kind==='sets'&&r.data.sessionId===workout.id):[],[owned,workout?.id]);
    const loggedSets=workoutSets.filter(r=>r.data.status!=='planned').length;
    const plannedSets=workoutSets.length;
    const previewCatalog=React.useMemo(()=>exerciseCatalog(owned,ctx.user.id),[owned,ctx.user.id]);
    const workoutPreview=React.useMemo(()=>{
        if(!workout)return [];
        const items=owned.filter(r=>r.kind==='blocks'&&r.data.sessionId===workout.id).sort((a,b)=>(a.data.position??0)-(b.data.position??0)).map(block=>{
        const sets=workoutSets.filter(r=>r.data.blockId===block.id).sort((a,b)=>(a.data.position??0)-(b.data.position??0));
        const pending=sets.find(r=>r.data.status==='planned');
        const next=pending||sets[sets.length-1];
        const exercise=owned.find(r=>r.kind==='exercises'&&r.id===block.data.exerciseId);
        const units=exerciseUnits(exercise,weightUnit);
        const weight=next&&typeof next.data.weight==='number'?{value:exerciseDisplay(next.data.weight,'weight',units),unit:units.weightUnit}:null;
        const mode=next?.data.weightMode||block.data.weightMode||exercise?.data.weightMode;
        const weightContext=weight&&['per_hand','per_side','added','assistance'].includes(mode)?displayValue(mode,'weightMode'):'';
        return {id:block.id,exercise,mediaId:blockExerciseMedia(previewCatalog,exercise,block).mediaId,name:exerciseName(block.data.nameSnapshot||exercise?.data.name)||c('動作','Exercise','種目'),sets:sets.length,recorded:sets.filter(r=>r.data.status!=='planned').length,weight,weightContext,reps:next?.data.reps,pending:!!pending,nextIndex:pending?sets.indexOf(pending)+1:null};
        });
        return items;
    },[owned,workout?.id,workoutSets,weightUnit,previewCatalog]);

    const mounted=React.useRef(true),latest=React.useRef(ctx);latest.current=ctx;
    React.useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
    const current=()=>mounted.current&&latest.current.repo===ctx.repo&&latest.current.user.id===ctx.user.id&&latest.current.privacyGeneration===ctx.privacyGeneration;
    const start=async(item?:ScheduledWorkout)=>{
        if(active){const next=workoutPreview.find(item=>item.pending);ctx.goto('/train?session='+encodeURIComponent(active.id)+'&returnTo=%2Foverview'+(next?'&block='+encodeURIComponent(next.id):''));return;}
        if(!item?.version||!item.sourcePlan){ctx.goto('/train?new=1');return;}
        try{
            const ids=[...new Set<string>((item.version.data.targets||[]).map((x:any)=>x.exerciseId).filter(Boolean))];
            const rows=ctx.repo.readScopedView&&ids.length?(await ctx.repo.readScopedView([{kinds:['exercises'],ids}])).rows:ctx.rows;
            if(current())ctx.modal(item.sourcePlan.data.name||item.plan.data.name,<React.Suspense fallback={<p role="status">{c('載入中…','Loading…','読み込み中…')}</p>}><StartScheduledForm ctx={{...ctx,rows}} item={item} active={current}/></React.Suspense>);
        }catch(e:any){if(current())ctx.toast(e.message);}
    };
    const grip=React.useMemo(()=>summarizeGrip(summary.rows,ctx.user.id,{from:date,to:date}),[summary.rows,ctx.user.id,date]);
    const dailyGrip=grip.daily.find(day=>day.protocol===grip.latest?.protocol);
    const gripValue=(v:number|null|undefined)=>v==null?'—':number(measurement(v,'kg').value,1);
    const gripUnit=measurement(0,'kg').unit;
    const [gripBusy,setGripBusy]=React.useState(false);
    const openGrip=async()=>{
        if(gripBusy)return;
        setGripBusy(true);
        try{
            // Native overview loads only today's grip. Read recent tests when opening the form
            // so its existing measurement-condition defaults also work on Android.
            const rows=ctx.repo?.readScopedView?(await ctx.repo.readScopedView([{kinds:['health'],metric:'grip_strength',from:dayMove(date,-90),to:date}])).rows:ctx.rows;
            if(current())ctx.modal(c('記錄握力','Record grip','握力を記録'),<GripForm ctx={{...ctx,rows}} defaultDate={date} compact focusReading/>);
        }catch(e:any){if(current())ctx.toast(e.message||c('無法讀取握力紀錄','Could not read grip records','握力記録を読み込めません'));}
        finally{if(current())setGripBusy(false);}
    };
    const events=owned.filter(r=>r.data.date===date&&(['sessions','body_journal'].includes(r.kind)||r.kind==='nutrition_records'&&r.data.status==='consumed'||r.kind==='activities'&&r.data.status==='completed')).sort((a,b)=>eventTime(b).localeCompare(eventTime(a))).slice(0,6);
    const recentEvents=owned.filter(r=>r.kind==='sessions'&&r.data.date<date).sort((a,b)=>b.data.date.localeCompare(a.data.date)||eventTime(b).localeCompare(eventTime(a))).slice(0,3);
    const [logChoice,setLogChoice]=React.useState<'today'|'recent'|null>(()=>{const saved=sessionStorage.getItem('atlas:home-log:'+ctx.user.id);return saved==='today'||saved==='recent'?saved:null;});
    const logScope=logChoice??(recentEvents.length?'recent':'today');
    const chooseLogScope=(scope:'today'|'recent')=>{setLogChoice(scope);sessionStorage.setItem('atlas:home-log:'+ctx.user.id,scope);};
    const logEvents=logScope==='recent'?recentEvents:events;
    const logFrom=owned.filter(r=>r.kind==='sessions'&&r.data.date<=date).map(r=>String(r.data.date)).sort()[0]||date;

    const previousRecovery=summary.recoveryDisplay.score==null&&summary.recoveryFreshness.state==='pending'&&summary.previousRecovery?.score!=null?summary.previousRecovery:null;
    const recoveryScore=summary.recoveryDisplay.score??previousRecovery?.score??null;
    const recoveryDate=previousRecovery?.date??summary.recoveryDisplay.date;
    const rhrReading=healthView?overviewCardReading(healthView,'rhr',date):undefined;
    const rhrRow=summary.rows.filter(row=>row.kind==='health'&&row.data.metric==='rhr'&&row.data.date===date&&Number.isFinite(row.data.value)).sort((a,b)=>String(a.data.measuredAt||a.updatedAt).localeCompare(String(b.data.measuredAt||b.updatedAt))).at(-1);
    const rhrValue=summary.night?.rhr??rhrReading?.value??rhrRow?.data.value;
    const rhrDate=summary.night?.rhr!=null?nightDate:rhrReading?.date||date;
    const core=[
        ...(selected.includes('hrv')&&(summary.passiveHrv?.data.value??summary.hrvReading.value)!=null?[{label:'HRV',value:summary.passiveHrv?number(summary.passiveHrv.data.value,1):summary.hrvReading.value==null?'—':number(summary.hrvReading.value,1),unit:'ms',route:'/body/vitals?metric=hrv&days=1&from='+date+'&to='+date,key:'hrv',date}]:[]),
        ...(selected.includes('rhr')&&rhrValue!=null?[{label:c('靜息心率','Resting HR','安静時心拍'),value:rhrValue==null?'—':number(rhrValue,1),unit:'bpm',route:'/body/vitals?metric=rhr&days=1&from='+date+'&to='+date,key:'rhr',date:rhrDate}]:[])
    ];
    const sleepMinutes=summary.night?.minutes??summary.night?.observedMinutes;
    const nativeSleepScore=summary.sleep?.data.sourceSleepScore??summary.sleep?.data.score??summary.sleep?.data.sleepScore;
    const sleepScore=typeof nativeSleepScore==='number'?nativeSleepScore:sleepMinutes!=null?Math.min(100,Math.round(sleepMinutes/((summary.profile.sleepNeedHours??8)*60)*100)):null;
    const strain=healthView?overviewCardReading(healthView,'edwards_trimp',date)?.value:null;
    const monitorMetrics=[summary.passiveHrv?.data.value??summary.hrvReading.value,rhrValue,...['respiratory_rate','spo2','skin_temperature'].map(metric=>healthView?overviewCardReading(healthView,metric,date)?.value:undefined)];
    const monitorCount=monitorMetrics.filter(value=>value!=null&&Number.isFinite(value)).length;
    const latestStress=(summary as typeof summary & {latestStress?:{score:number;start:number;end:number}}).latestStress;
    const stressBand=latestStress?latestStress.score>=2?'high':latestStress.score>=1?'moderate':'low':undefined;
    const hasDailyScores=sleepScore!=null||recoveryScore!=null||strain!=null;
    const healthHero=(hasDailyScores||Boolean(latestStress))&&<div className="today-health-hero">{hasDailyScores&&<HealthScoreRings availableOnly sleep={sleepScore} recovery={recoveryScore} strain={strain} date={date} sleepDate={nightDate} recoveryDate={recoveryDate} recoveryEstimated={recoveryScore!=null&&summary.recoveryDisplay.kind==='atlas'&&summary.recovery?.mode==='partial'} recoveryBand={recoveryScoreBand(recoveryScore,summary.recovery?.mode,summary.recoveryDisplay.kind)}/>}
        {(monitorCount>0||latestStress)&&<div className="today-monitors">
            {monitorCount>0&&<a className="today-monitor" href={'#/body/monitor?date='+date}><span>{c('健康監測','Health monitor','健康モニター')}<Icon name="arrow" size={19}/></span><strong><Icon name="heart" size={23}/>{monitorCount}<small>/ 5</small></strong></a>}
            {latestStress&&<a className="today-monitor today-monitor-stress" data-stress-band={stressBand} href={'#/body/stress?date='+date}><span>{c('壓力監測','Stress monitor','ストレスモニター')}<Icon name="arrow" size={19}/></span><strong>{latestStress?number(latestStress.score,1):'—'}<small>{stressBand==='high'?c('高','High','高'):stressBand==='moderate'?c('中','Moderate','中'):stressBand==='low'?c('低','Low','低'):''}</small></strong><small>{latestStress?dateTime(new Date(latestStress.end).toISOString(),{dateStyle:undefined,timeStyle:'short',hourCycle:'h23'}):c('尚無紀錄','No reading','記録なし')}</small></a>}
        </div>}</div>;
    const mixedDates=nightDate!==date&&core.some(m=>m.date!==nightDate);
    const journal=latestDailyJournal(owned,date,ctx.user.id);
    const initialRecordsReady=ctx.syncStatus==='已同步'||ctx.syncStatus.startsWith('紀錄已同步');
    const firstDay=initialRecordsReady&&!plan&&!owned.some(row=>['sessions','nutrition_records','sleep','health','activities','body_journal'].includes(row.kind)&&!(row.kind==='health'&&row.data.metric==='grip_strength'));
    const workoutName=sessionDisplayName(workout?.data)||plan?.sourcePlan?.data.name||plan?.plan.data.name||c('開始今天的訓練','Start today’s workout','今日のトレーニング');
    const featuredExercise=workoutPreview.find(item=>item.pending)?.id??workoutPreview[0]?.id;
    const activePreview=workoutPreview.map((item,index)=><li key={item.id} data-session-current={item.id===featuredExercise} data-exercise-position={index+1}><span className="active-session-image"><ExerciseThumbnail ctx={ctx} exercise={item.exercise} mediaId={item.mediaId} playing={false}/></span><div className="active-session-exercise">{item.id===featuredExercise&&item.pending&&<small className="active-session-next">{c('下一組','Next','次のセット')}<span>{c('第 '+item.nextIndex+'／'+item.sets+' 組','Set '+item.nextIndex+' of '+item.sets,item.nextIndex+'／'+item.sets+' セット目')}</span></small>}<strong>{item.name}</strong><small className="active-session-recorded"><span className="active-session-recorded-full">{c(item.recorded+'／'+item.sets+' 組已記錄',item.recorded+'/'+item.sets+' recorded',item.sets+' セット中 '+item.recorded+' セット記録済み')}</span><span className="active-session-recorded-compact" aria-hidden="true">{item.recorded}/{item.sets}</span></small></div><span className="active-session-load">{item.weight&&item.reps!=null?<><span className="active-session-prescription"><b>{number(item.weight.value)}</b><small>{item.weight.unit}</small><span className="active-session-multiply">×</span><b>{item.reps}</b></span>{item.weightContext&&<small>{item.weightContext}</small>}</>:<span>{item.sets} {c('組',item.sets===1?'set':'sets','セット')}</span>}</span></li>);
    const inlinePlan=Boolean(active&&active.data.date===date&&workoutAdvice.suggestedChoice==='plan'&&!active.data.recoveryDecision);
    const scoreBand=recoveryScoreBand(summary.recoveryDisplay.score,summary.recovery?.mode,summary.recoveryDisplay.kind);
    const heading=(action:React.ReactNode)=><header className="page-heading today-heading"><div className="today-heading-identity"><h1>{c('今日','Today','今日')}</h1><TrainingDate date={date}/></div><div className="today-heading-actions"><Button kind="text icon" className="today-device-action" aria-label={c('裝置與同步','Devices & sync','デバイスと同期')} title={c('裝置與同步','Devices & sync','デバイスと同期')+' · '+ctx.syncStatus} onClick={()=>ctx.modal(c('裝置與同步','Devices & sync','デバイスと同期'),<HealthDeviceStatus ctx={ctx}/>)}><Icon name="watch" size={20}/><span className="today-tool-label">{c('裝置', 'Devices', 'デバイス')}</span>{(ctx.pending>0||ctx.syncStatus!=='已同步')&&<span className="today-sync-pending" aria-hidden="true"/>}</Button>{action}<span className="page-coach-anchor" id="page-coach-anchor"/></div></header>;
    const quickActions=<nav className="today-quick" aria-label={c('快速記錄','Quick actions','クイック操作')}>
            <a href={'#/nutrition?date='+date}><Icon name="nutrition" size={20}/><strong>{c('飲食','Food','食事')}</strong></a>
            <button type="button" onClick={()=>ctx.modal(c('身體狀態','Check-in','体調'),<BodyJournalForm ctx={ctx} row={journal||undefined} defaultDate={date}/>)}><Icon name="journal" size={20}/><strong>{c('體感','Check-in','体調')}</strong></button>
            <div className="today-quick-grip"><a href={'#/body/grip?date='+date} aria-label={c('握力趨勢與紀錄','Grip history and trends','握力の推移と記録')}><strong title={selected.includes('grip_strength')&&dailyGrip?gripValue(dailyGrip.leftKg)+' / '+gripValue(dailyGrip.rightKg)+' '+gripUnit:undefined}>{c('握力','Grip','握力')}</strong></a><Button kind="text" icon disabled={gripBusy} aria-label={c('記錄握力','Record grip','握力を記録')} onClick={()=>void openGrip()}><Icon name="plus" size={18}/></Button></div>
        </nav>;
    const addEntry = <Button kind="text icon" aria-label={c('新增紀錄','Add entry','記録を追加')} onClick={()=>ctx.modal(c('新增紀錄','Add entry','記録を追加'),quickActions)}><Icon name="plus" size={20}/></Button>;
    const emptyLogInTrends = logActionsInTrends && events.length === 0 && recentEvents.length === 0;
    if (firstDay) return <div className="today-overview atlas-today is-first-day" data-atlas-view="workbench" data-atlas-route="sheet">{heading(null)}<FirstDaySetup ctx={ctx}/></div>;
    return <div id="atlas463-today" className="today-overview atlas-today" data-atlas-composition="cue-sheet" data-atlas-view="workbench" data-atlas-route="sheet"><OverviewBlocks ctx={ctx} heading={heading} settings={settings} hero={healthHero} dayLogFirst composition="workbench">
        <OverviewBlock blockId="workout" title={c("今日課表","Today’s plan","今日のプラン")} width={completed?12:6}>{!workout&&!plan?<Button kind="primary" className="today-start-training" onClick={()=>void start(plan)}><Icon name="train" size={20}/>{c('開始訓練','Start workout','トレーニングを開始')}<Icon name="plus" size={18}/></Button>:<section className={'today-workout'+(completed?' is-recorded':!active&&!plan?' is-unplanned':'')} data-overview-workout data-session-layout={active?'paper':undefined} data-ready-review={active&&plannedSets>0&&loggedSets>=plannedSets||undefined} data-compact={workoutName.length<=48&&!workoutPreview.length||undefined}>
            {active?<TodayActiveSession key={active.id} name={workoutName} date={active.data.date===date?undefined:active.data.date} href={'#/train?session='+encodeURIComponent(active.id)+'&returnTo=%2Foverview'} logged={loggedSets} planned={plannedSets} count={workoutPreview.length} action={<Button kind="primary" onClick={()=>void start(plan)}><Icon name="train" size={16}/>{plannedSets>0&&loggedSets>=plannedSets?c('結束訓練','Finish workout','トレーニングを終了'):c('繼續訓練','Continue workout','トレーニングを続ける')}</Button>}>{activePreview}</TodayActiveSession>:<><div className="today-workout-heading"><div className="today-workout-identity"><Icon name="train"/><span className={active?'today-workout-status active':'today-workout-status'}>{active?c('進行中','In progress','実行中'):completed?c('已完成','Completed','完了'):c('今日課表','Today’s plan','今日のプラン')}</span></div>{!completed&&active&&<div className="today-workout-progress"><span className="today-recorded-count" aria-label={c(loggedSets+'／'+plannedSets+' 組已記錄',loggedSets+' of '+plannedSets+' sets recorded',plannedSets+' セット中 '+loggedSets+' セット記録済み')}><strong>{loggedSets}</strong><span>{plannedSets>0?'/ '+plannedSets+' '+c('組',plannedSets===1?'set':'sets','セット'):c('組已記錄',loggedSets===1?'set recorded':'sets recorded','セット記録済み')}</span></span></div>}</div>
            <div className="today-workout-main"><div className="today-workout-content">{completed||workoutName.length>48?<details className="today-workout-name"><summary aria-label={c('完整訓練名稱','Full workout name','トレーニング名の全文')+': '+workoutName}><h2>{workoutName}</h2></summary></details>:<h2><a href={workout?'#/train?session='+encodeURIComponent(workout.id)+'&returnTo=%2Foverview':'#/plans?view=schedule&date='+date}>{workoutName}</a></h2>}</div><div className="today-workout-actions">{completed?<><Button kind="primary" onClick={()=>void start(plan)}><Icon name="plus" size={18}/>{c('新增訓練','New workout','新しい記録')}</Button><Button kind="text" aria-label={c('查看訓練','View workout','トレーニングを見る')} onClick={()=>ctx.goto('/train?session='+encodeURIComponent(recorded.id)+'&returnTo=%2Foverview')}>{c('查看','View','表示')}</Button></>:<Button kind="primary" onClick={()=>void start(plan)}><Icon name="train" size={19}/>{active?plannedSets>0&&loggedSets>=plannedSets?c('結束訓練','Finish workout','トレーニングを終了'):c('繼續訓練','Continue workout','トレーニングを続ける'):c('開始訓練','Start workout','トレーニングを開始')}</Button>}</div>{workoutPreview.length>0&&<TodayExercisePreview count={workoutPreview.length}><ul className="today-workout-preview">{workoutPreview.map(item=><li key={item.id}><ExerciseThumbnail ctx={ctx} exercise={item.exercise} mediaId={item.mediaId} playing={false}/><div className="today-preview-exercise"><strong>{item.name}</strong><small className="today-exercise-count">{c(item.recorded+'／'+item.sets+' 組已記錄',item.recorded+'/'+item.sets+' recorded',item.sets+' セット中 '+item.recorded+' セット記録済み')}</small></div><span className="today-preview-load">{item.weight&&item.reps!=null?<>{number(item.weight.value)} <small>{item.weight.unit}{item.weightContext?' · '+item.weightContext:''}</small> × {item.reps}</>:<>{item.sets} {c('組',item.sets===1?'set':'sets','セット')}</>}</span></li>)}</ul></TodayExercisePreview>}</div></>}
            <div className="today-workout-footer">{inlinePlan&&<a className="today-workout-context" href={'#/train?session='+encodeURIComponent(active!.id)+'&returnTo=%2Foverview'}>{recoveryChoiceLabel(workoutAdvice.suggestedChoice)}</a>}{!completed&&(!active||plannedSets===0||loggedSets<plannedSets)&&!inlinePlan&&(!active||active.data.date===date)&&<div className="today-workout-advice" data-overview-recovery-choice={workoutAdvice.suggestedChoice}><a href={active?'#/train?session='+encodeURIComponent(active.id)+'&returnTo=%2Foverview':'#/body/recovery?date='+date}>{!active&&!plan&&workoutAdvice.suggestedChoice==='plan'?c('依原定強度訓練','Train at intended intensity','予定の強度でトレーニング'):recoveryChoiceLabel(workoutAdvice.suggestedChoice)}</a>{active?.data.recoveryDecision&&<p>{c('已選擇：','Selected: ','選択：')}{recoveryChoiceLabel(active.data.recoveryDecision.choice)}</p>}</div>}</div>
            {remainingPlans.length>0&&<nav className="today-plan-list">{remainingPlans.map(item=><button key={item.entry.id} onClick={()=>active?ctx.goto('/plans?view=schedule&date='+date):void start(item)}>{item.sourcePlan?.data.name||item.plan.data.name}<Icon name="arrow" size={16}/></button>)}</nav>}
        </section>}</OverviewBlock>
        {core.map(m=><OverviewBlock key={m.key} blockId={m.key} title={m.label} width={3}><section className="today-health"><div className="today-health-values"><a data-overview-metric={m.key} href={'#'+m.route}>
            <span className="today-metric-label"><Icon name={m.key==='rhr'?'heart':'body'} size={17}/>{m.label}</span><strong>{m.value}<small>{m.unit}</small></strong>
            {m.key==='hrv'&&summary.passiveHrv?.data.measuredAt?<time className="reading-date" dateTime={summary.passiveHrv.data.measuredAt}>{dateTime(summary.passiveHrv.data.measuredAt,{dateStyle:undefined,timeStyle:'short',hourCycle:'h23'})}</time>:readingStamp(m.date,date)&&<time className="reading-date" dateTime={m.date}>{readingStamp(m.date,date)}</time>}
        </a></div></section></OverviewBlock>)}
        {(summary.steps.steps!=null||summary.intake.kcal!=null||events.some(row=>row.kind==='nutrition_records')||(summary.energy??summary.energyKnown)!=null)&&<OverviewBlock blockId="energy" title={c("活動與飲食","Activity and food","活動と食事")} width={6}><section className="today-energy" aria-label={c('每日活動與飲食','Daily activity & food','毎日の活動と食事')}>
            {summary.steps.steps!=null&&<a href={'#/body/today?date='+date}><Icon name="walk" size={20}/><span>{c('步數','Steps','歩数')}{''}<strong>{value(summary.steps.steps)}<small>{c('步','steps','歩')}</small></strong></span></a>}
            <a href={'#/nutrition?date='+date}><Icon name="nutrition" size={20}/><span>{summary.intake.kcal!=null&&!summary.intake.kcalComplete?c('已知攝取','Known intake','記録済み摂取量'):c('攝取','Intake','摂取')}<strong>{value(summary.intake.kcal)}<small>kcal</small></strong></span></a>
            {(summary.energy??summary.energyKnown)!=null&&<a className="today-energy-balance" href={'#/body/today?date='+date}>{summary.energyCycle?c('週期消耗','Cycle expenditure','サイクル消費量'):summary.energy==null?c('部分消耗估計','Partial expenditure estimate','一部の消費量の推定'):c('消耗','Expenditure','消費量')} {value(summary.energy??summary.energyKnown)} kcal{!summary.energyCycle&&summary.energy!=null&&summary.intake.kcal!=null&&summary.intake.kcalComplete&&<span>{c('差額','Balance','差分')} {value(summary.intake.kcal-summary.energy)}</span>}</a>}
        </section></OverviewBlock>}
        {trend.points.some(point=>point.value!=null)&&<OverviewBlock blockId="hrv-trend" title={trendTitle} width={6}><section className="today-week">
            <header><h2>{trendTitle}</h2><a href={'#/body/night?metric=hrv&days=7&date='+date+(trend.morning?'&point=morning':'')}>{c('詳情','Details','詳細')}</a></header>
            <DailyTrend height={112} points={trend.points} from={weekStart} to={date} unit="ms" label={trendTitle} baseline={trend.baseline}/>
        </section></OverviewBlock>}
        {!emptyLogInTrends && <OverviewBlock blockId="timeline" title={c("今日紀錄","Today’s log","今日の記録")} width={6}><section className="today-timeline"><header><h2 className="today-log-heading">{c('訓練紀錄','Training log','トレーニング記録')}</h2><div className="today-log-scope"><div className="today-log-tabs" role="group" aria-label={c('紀錄期間','Training log period','記録期間')}><button type="button" aria-pressed={logScope==='today'} onClick={()=>chooseLogScope('today')}>{c('今日','Today','今日')}</button><button type="button" aria-pressed={logScope==='recent'} onClick={()=>chooseLogScope('recent')}>{c('近期','Recent','最近')}</button></div><select className="today-log-select" aria-label={c('紀錄期間','Training log period','記録期間')} value={logScope} onChange={event=>chooseLogScope(event.target.value as 'today'|'recent')}><option value="today">{c('今日','Today','今日')}</option><option value="recent">{c('近期','Recent','最近')}</option></select></div><a className="today-journal-action" aria-label={c('查看全部訓練紀錄','View all training records','記録をすべて表示')} href={logScope==='recent'?'#/journal?view=range&from='+logFrom+'&to='+date:'#/journal?view=day&anchor='+date}><span className="today-journal-action-label">{c('全部','View all','すべて')}</span><Icon name="arrow" size={14}/></a>{logScope==='today'&&addEntry}</header>
            {logEvents.map(row=>{
                const type=row.kind,icon=type==='sessions'?'train':type==='nutrition_records'?'nutrition':type==='activities'?'walk':'journal';
                const label=type==='sessions'?sessionDisplayName(row.data)||c('訓練','Workout','トレーニング'):type==='nutrition_records'?row.data.name||c('飲食','Food','食事'):type==='activities'?({walking:c('步行','Walking','ウォーキング'),running:c('跑步','Running','ランニング'),cycling:c('騎車','Cycling','サイクリング'),strength:c('重訓','Strength','筋力トレーニング')} as Record<string,string>)[row.data.activityType]||c('活動','Activity','活動'):c('身體與生活','Daily journal','体調と生活');
                const route=type==='sessions'?(logScope==='recent'&&row.data.status!=='active'?'/journal?session='+row.id:'/train?session='+row.id+'&returnTo=%2Foverview'):type==='nutrition_records'?'/nutrition?date='+date:type==='activities'?'/body/activity?date='+date:'/body/journal?date='+date;
                return <a key={row.id} href={'#'+route}><Icon name={icon} size={19}/><strong>{label}</strong>{logScope==='recent'?<span className="today-log-meta"><time dateTime={row.data.date}>{row.data.date.slice(0,4)===date.slice(0,4)?row.data.date.slice(5):row.data.date}</time><small>{row.data.status==='active'?c('進行中','In progress','進行中'):c(owned.filter(item=>item.kind==='sets'&&item.data.sessionId===row.id&&item.data.status!=='planned').length+' 組',owned.filter(item=>item.kind==='sets'&&item.data.sessionId===row.id&&item.data.status!=='planned').length+' sets',owned.filter(item=>item.kind==='sets'&&item.data.sessionId===row.id&&item.data.status!=='planned').length+' セット')}</small></span>:<time dateTime={eventTime(row)}>{dateTime(eventTime(row),{dateStyle:undefined,timeStyle:'short',hourCycle:'h23'})}</time>}<Icon name="arrow" size={14}/></a>;
            })}
        {logEvents.length===0&&<p className="today-log-empty">{logScope==='recent'?c('還沒有較早的訓練紀錄','No earlier workouts','以前のトレーニングはありません'):c('今日還沒有紀錄','Nothing logged today','今日の記録はありません')}</p>}
        </section></OverviewBlock>}
        <OverviewBlock blockId="strength" title={c("動作進展","Exercise progress","種目の進捗")} width={6}><OverviewStrength ctx={ctx}/></OverviewBlock>
        {typeof children === 'function' ? children(emptyLogInTrends ? addEntry : null).props.children : children}</OverviewBlocks>
    </div>;
}

import './Atlas369.css';
import './Atlas414.css';

import './DailyDesk.css';

import './EverydayState.css';
import './Atlas463.css';
