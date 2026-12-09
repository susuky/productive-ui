import * as React from 'react';
import {number} from '../lib/preferences.ts';
import {coachText as c} from '../lib/coach-copy.ts';
import './HealthScoreRings.css';

type Score = {value:number|null|undefined;label:string;kind:'sleep'|'recovery'|'strain';max?:number;href?:string;note?:string;band?:'high'|'middle'|'low'};
export function HealthScoreRing({value,label,kind,max=100,href,note,band}:Score){
    const available=typeof value==='number'&&Number.isFinite(value);
    const progress=available?Math.max(0,Math.min(1,value/max)):0;
    const color=kind==='recovery'?(band||'neutral'):kind;
    const content=<><span className="health-ring-dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle className="health-ring-track" cx="60" cy="60" r="52"/><circle className="health-ring-progress" cx="60" cy="60" r="52" pathLength="100" strokeDasharray={(progress*100)+' 100'} transform="rotate(-90 60 60)"/></svg><strong>{available?number(value,kind==='strain'?1:0):'—'}{available&&max===100&&<small>%</small>}</strong></span><span className="health-ring-label">{label}</span>{note&&<small className="health-ring-note">{note}</small>}</>;
    const props={className:'health-score-ring', 'data-health-ring':kind,'data-ring-color':color,'aria-label':label+' '+(available?number(value,kind==='strain'?1:0)+(max===100?'%':' / '+max):c('尚無資料','No data','データなし'))};
    return href?<a {...props} href={href}>{content}</a>:<div {...props}>{content}</div>;
}
export function HealthScoreRings({sleep,recovery,strain,date,sleepDate=date,recoveryDate=date,recoveryEstimated=false,recoveryBand,availableOnly=false}:{sleep:number|null|undefined;recovery:number|null|undefined;strain:number|null|undefined;date:string;sleepDate?:string;recoveryDate?:string;recoveryEstimated?:boolean;recoveryBand?:'high'|'middle'|'low';availableOnly?:boolean}){
    return <section className="health-score-rings" aria-label={c('每日評分','Daily scores','毎日のスコア')}>
        {(!availableOnly||sleep!=null)&&<HealthScoreRing kind="sleep" label={c('睡眠','Sleep','睡眠')} value={sleep} href={'#/body/sleep?date='+sleepDate} note={sleepDate!==date?sleepDate.slice(5).replace('-','/'):undefined}/>}
        {(!availableOnly||recovery!=null)&&<HealthScoreRing kind="recovery" label={recoveryEstimated?c('恢復估計','Est. recovery','回復の推定'):c('恢復','Recovery','回復')} value={recovery} band={recoveryBand} href={'#/body/recovery?date='+recoveryDate+'&days=7'} note={recoveryDate!==date?recoveryDate.slice(5).replace('-','/'):undefined}/>}
        {(!availableOnly||strain!=null)&&<HealthScoreRing kind="strain" label="Strain" value={strain} max={21} href={'#/body/strain?date='+date}/>}
    </section>;
}
