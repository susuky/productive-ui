import type {RecordRow} from '../../../../packages/domain/types.ts';
import type {RecoveryChoice,RecoveryReason,WorkoutRecoveryAdvice,WorkoutRecoveryDecision} from '../../../../packages/domain/workout-recovery.ts';
import {workoutRecoveryAdvice} from '../../../../packages/domain/workout-recovery.ts';
import {todayHealthSummary} from './daily-health.ts';
import {coachText as c} from './coach-copy.ts';
import {sessionDisplayName} from './presentation.ts';

export {workoutRecoveryAdvice};
export const recoveryChoiceLabel=(choice:RecoveryChoice)=>choice==='plan'?c('依原課表','Follow plan','元のプラン通り'):
    choice==='warmup'?c('暖身後決定','Decide after warm-up','ウォームアップ後に判断'):c('每組少 1 次','One fewer rep per set','各セット1回減らす');
const metricLabel=(key:string)=>key==='hrv'?'HRV':key==='rhr'?c('靜息心率','resting HR','安静時心拍'):c('睡眠','sleep','睡眠');
export function recoveryReasonText(reason:RecoveryReason):string{
    if(reason.kind==='pending')return c('等待今早睡眠與生理資料','Waiting for this morning’s sleep and physiology','今朝の睡眠・生理データ待ち');
    if(reason.kind==='missing')return c('缺少 ','Missing ','不足：')+reason.metrics.map(metricLabel).join('、');
    if(reason.kind==='unusable')return reason.metrics.map(metricLabel).join('、')+c(' 無法計分',' cannot be scored',' はスコア対象外');
    if(reason.kind==='baseline')return reason.metrics.map(metricLabel).join('、')+c(' 基準累積中',' baseline developing',' の基準を作成中');
    if(reason.kind==='sleep')return c('睡眠達需求 ','Sleep need met: ','必要睡眠時間の ')+reason.percent+'%';
    if(reason.kind==='hrv'||reason.kind==='rhr'){
        const label=reason.kind==='hrv'?'HRV':c('靜息心率','Resting HR','安静時心拍'),unit=reason.kind==='hrv'?'ms':'bpm';
        return label+' '+Number(reason.value.toFixed(1))+' '+unit+' · '+c('基準 ','baseline ','基準 ')+Number(reason.baseline.toFixed(1));
    }
    return '';
}
export function workoutAdviceTitle(advice:WorkoutRecoveryAdvice){
    return advice.freshness==='pending'?c('今早尚未同步','This morning is waiting for sync','今朝のデータは同期待ち'):
        advice.score!=null?c('恢復 ','Recovery ','回復 ')+advice.score+'/100':
        advice.mode==='partial'?c('恢復資料不完整','Recovery data is partial','回復データは一部のみ'):c('恢復基準累積中','Recovery baseline developing','回復基準を作成中');
}
export function workoutRecoveryPrompt(advice:WorkoutRecoveryAdvice,session?:RecordRow,sets:RecordRow[]=[]){
    const decision=session?.data.recoveryDecision as WorkoutRecoveryDecision|undefined;
    const own=session?sets.filter(row=>row.kind==='sets'&&row.userId===session.userId&&row.data.sessionId===session.id&&!row.deletedAt):[];
    const completed=own.filter(row=>row.data.status!=='planned').length,planned=own.filter(row=>row.data.status==='planned').length;
    const adjusted=own.filter(row=>row.data.recoveryAdjustment).length;
    return [
        c('請根據這次訓練與當日恢復，幫我決定接下來怎麼練。','Help me choose the next step for this workout using recovery from the same date.','このトレーニングと同日の回復状態から、次にどう進めるかを提案してください。'),
        advice.date+' · '+workoutAdviceTitle(advice),
        advice.reasons.map(recoveryReasonText).join('；'),
        session?c('訓練：','Workout: ','トレーニング：')+(sessionDisplayName(session.data)||session.data.date)+' · '+session.id:'',
        session?c('已記錄 '+completed+' 組，待做 '+planned+' 組；其中 '+adjusted+' 組已選每組少 1 次。',completed+' logged, '+planned+' planned; '+adjusted+' sets selected for one fewer rep.',completed+'セット記録済み、'+planned+'セット予定。'+adjusted+'セットは1回減らす選択。'):'',
        decision?(decision.date===advice.date?c('我的選擇：','My choice: ','選択：'):decision.date+' · '+c('先前選擇：','Earlier choice: ','以前の選択：'))+recoveryChoiceLabel(decision.choice):c('尚未選擇；目前建議：','No choice saved; suggested: ','未選択・現在の提案：')+recoveryChoiceLabel(advice.suggestedChoice),
        c('請讀取這次訓練與同日 query_recovery，對照原課表、我的選擇、已記錄組數與 RPE，提出下一組的具體建議，並說明完成後要比較什麼。','Read this session and query_recovery for the same date. Compare the original plan, my choice, logged sets and RPE; suggest the next set and what to compare afterwards.','このセッションと同日のquery_recoveryを読み、元の計画・選択・実績・RPEから次のセットと終了後の比較点を提案してください。'),
    ].filter(Boolean).join('\n');
}
export function recoveryAdviceFromRows(rows:RecordRow[],userId:string,date:string,timezone:string,at=new Date().toISOString()){
    const summary=todayHealthSummary(rows,userId,date,timezone,at);
    return {summary,advice:workoutRecoveryAdvice(summary.recovery,summary.recoveryFreshness)};
}

/** Replace only the exact generated prompt; keep text appended or edited by the user. */
export function recoveryTaskDraft(draft:string,previous:string|undefined,prompt:string,templates:string[]){
    let personal=draft;
    if(previous&&(personal===previous||personal.startsWith(previous+'\n')))personal=personal.slice(previous.length);
    personal=personal.split('\n\n').filter(part=>!templates.includes(part.trim())).join('\n\n').trim();
    return personal?personal+'\n\n'+prompt:prompt;
}
