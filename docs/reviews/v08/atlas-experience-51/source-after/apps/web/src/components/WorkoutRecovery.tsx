import * as React from 'react';
import type {RecordRow} from '../../../../packages/domain/types.ts';
import type {RecoveryChoice,WorkoutRecoveryDecision} from '../../../../packages/domain/workout-recovery.ts';
import {prepareRecoveryChoice} from '../../../../packages/domain/workout-recovery.ts';
import type {UIContext} from '../lib/context.ts';
import {dailyHealthQueries} from '../lib/daily-health.ts';
import {useScopedRows,readScopedRows,sameRecordScope} from '../lib/scoped-records.ts';
import {getPreferences} from '../lib/preferences.ts';
import {recoveryAdviceFromRows,recoveryChoiceLabel,recoveryReasonText,workoutAdviceTitle,workoutRecoveryPrompt} from '../lib/workout-recovery.ts';
import {RecoveryFreshness} from './RecoveryFreshness.tsx';
import {HealthDeviceStatus} from './HealthDeviceStatus.tsx';
import {Button} from './ui.tsx';
import {coachText as c} from '../lib/coach-copy.ts';
import './WorkoutRecovery.css';

export function WorkoutRecovery({ctx,session,disabled,onBusy,prepareInputs}:{ctx:UIContext;session:RecordRow;disabled:boolean;
    onBusy:(busy:boolean)=>void;prepareInputs:()=>Promise<ReadonlySet<string>>}){
    const scoped=useScopedRows(ctx,dailyHealthQueries(session.data.date)),rows=ctx.repo.readScopedView?scoped.rows:ctx.rows;
    const {timezone}=getPreferences();
    const view=React.useMemo(()=>rows?recoveryAdviceFromRows(rows,ctx.user.id,session.data.date,timezone):null,[rows,ctx.user.id,session.data.date,timezone]);
    const [busy,setBusy]=React.useState(false),[error,setError]=React.useState('');
    const mounted=React.useRef(true),latest=React.useRef(ctx),locked=React.useRef(false);latest.current=ctx;
    React.useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
    const current=()=>mounted.current&&sameRecordScope(ctx,latest.current)&&(!ctx.api?.accountId||ctx.api.accountId===ctx.user.id);
    const decision=session.data.recoveryDecision as WorkoutRecoveryDecision|undefined;
    const selected=decision&&decision.date===session.data.date?decision.choice:undefined;
    async function choose(choice:RecoveryChoice){
        if(!view||locked.current||disabled||!current())return;
        locked.current=true;setBusy(true);onBusy(true);setError('');
        try{
            const protectedSetIds=await prepareInputs();
            if(!current())return;
            const sessionRows=ctx.repo.readScopedView?await readScopedRows(ctx,[{kinds:['sessions'],ids:[session.id],includeSessionChildren:true}]):await ctx.repo.list();
            if(!current())return;
            const fresh=sessionRows.find(row=>row.kind==='sessions'&&row.id===session.id&&row.userId===ctx.user.id);
            if(!fresh)throw Error(c('請重新開啟這次訓練。','Reopen this workout.','このトレーニングを開き直してください。'));
            const prepared=prepareRecoveryChoice({session:fresh,sets:sessionRows,choice,advice:view.advice,at:new Date().toISOString(),protectedSetIds});
            if(!ctx.writeBatch)throw Error(c('請重新開啟訓練後再試。','Reopen the workout and try again.','トレーニングを開き直して再試行してください。'));
            await ctx.writeBatch(prepared.writes);
        }catch(reason:any){if(current())setError(reason.message||c('選擇尚未儲存，請重試。','Choice was not saved. Try again.','選択を保存できません。再試行してください。'));}
        finally{locked.current=false;if(current()){setBusy(false);onBusy(false);}}
    }
    if(scoped.failed)return <section className="workout-recovery"><Button kind="text small" onClick={scoped.retry}>{c('重新讀取恢復','Reload recovery','回復を再読み込み')}</Button></section>;
    if(!view)return <p className="workout-recovery" role="status">{c('讀取恢復資料…','Loading recovery…','回復データを読み込み中…')}</p>;
    const {summary,advice}=view;
    const active=session.data.status==='active';
    return <details className="workout-recovery" data-workout-recovery data-recovery-state={advice.mode} data-recovery-freshness={advice.freshness} aria-label={c('恢復與訓練選擇','Recovery and workout choice','回復とトレーニングの選択')}>
        <summary aria-label={c('恢復','Recovery','回復')+': '+workoutAdviceTitle(advice)+(selected?' · '+recoveryChoiceLabel(selected):'')}><strong className="workout-recovery-title">{workoutAdviceTitle(advice)}</strong><strong className="workout-recovery-short" aria-hidden="true">{c('恢復','Recovery','回復')}</strong>{selected&&<span className="workout-recovery-current"> · {recoveryChoiceLabel(selected)}</span>}</summary>
        <header><a href={'#/body/recovery?date='+session.data.date+'&score=atlas'}>{advice.freshness==='pending'?<RecoveryFreshness freshness={summary.recoveryFreshness} previousRecovery={summary.previousRecovery}/>:<strong>{workoutAdviceTitle(advice)}</strong>}</a><span>{session.data.date.slice(5).replace('-','/')}</span></header>
        <ul className="workout-recovery-reasons">{advice.reasons.filter(reason=>reason.kind!=='pending').map((reason,index)=><li key={index}>{recoveryReasonText(reason)}</li>)}</ul>
        {active&&<><p className="workout-recovery-suggestion">{c('建議：','Suggested: ','提案：')}{recoveryChoiceLabel(advice.suggestedChoice)}</p>
        <div className="workout-recovery-choices" aria-label={c('這次怎麼練','Choose this workout','今回の進め方')}>{(['plan','warmup','reduce_volume'] as const).map(choice=><Button key={choice} kind="small" data-recovery-choice={choice} aria-pressed={selected===choice} disabled={disabled||busy} onClick={()=>void choose(choice)}>{recoveryChoiceLabel(choice)}</Button>)}</div></>}
        {decision&&<p className="workout-recovery-saved" role="status">{decision.date===session.data.date?c('已儲存：','Saved: ','保存済み：'):decision.date+' · '+c('先前選擇：','Earlier choice: ','以前の選択：')}{recoveryChoiceLabel(decision.choice)}{decision.choice==='reduce_volume'&&c(' · '+decision.adjustedSetIds.length+' 個待做組已調整',' · '+decision.adjustedSetIds.length+' planned sets adjusted','・予定'+decision.adjustedSetIds.length+'セットを調整')}</p>}
        <footer>{advice.freshness==='pending'&&<Button kind="text small" onClick={()=>ctx.modal(c('裝置與同步','Devices & sync','デバイスと同期'),<HealthDeviceStatus ctx={ctx}/>)}>{c('查看同步','View sync','同期を確認')}</Button>}
            <Button kind="text small" disabled={disabled||busy} onClick={()=>ctx.ask({sessionId:session.id,date:session.data.date},workoutRecoveryPrompt(advice,session,ctx.rows))}>{c('帶給教練','Ask coach about this','コーチに相談')}</Button></footer>
        {error&&<p className="error-box" role="alert">{error}</p>}
    </details>;
}
