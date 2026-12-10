import * as React from 'react';
import {today} from '../lib/preferences.ts';
import {dayMove} from '../lib/api.ts';
import {validDate} from '../../../../packages/domain/validate.ts';
import {coachText as c} from '../lib/coach-copy.ts';
import './HealthPeriod.css';

export type HealthPeriodValue={days:string;from:string;to:string};
export function HealthPeriod({days,from,to,onChange,extended=false,allowAll=true,collapsible=false,selectOnNarrow=false}:{days:string;from:string;to:string;onChange:(value:HealthPeriodValue)=>void;extended?:boolean;allowAll?:boolean;collapsible?:boolean;selectOnNarrow?:boolean}){
    const [draft,setDraft]=React.useState({from,to}),[editing,setEditing]=React.useState(false);
    const custom=React.useRef<HTMLButtonElement>(null),start=React.useRef<HTMLInputElement>(null),formId=React.useId();
    React.useEffect(()=>setDraft({from,to}),[from,to]);
    React.useEffect(()=>{if(collapsible&&editing)start.current?.focus();},[collapsible,editing]);
    const close=()=>{setEditing(false);setDraft({from,to});custom.current?.focus();};
    const select=(value:string)=>{setEditing(false);onChange(value==='custom'?{days:value,from:from||to||today(),to:to||today()}:value==='all'?{days:value,from:'',to:''}:{days:value,from:dayMove(to||today(),1-Number(value)),to:to||today()});};
    const valid=validDate(draft.from)&&validDate(draft.to)&&draft.from<=draft.to&&draft.to<=today();
    const open=collapsible?editing:days==='custom';
    return <div className={'health-period'+(collapsible?' health-period--collapsible':'')+(selectOnNarrow?' health-period--narrow-select':'')}>
        {selectOnNarrow&&<select className="health-period-picker" aria-label={c('趨勢期間','Trend range','推移期間')} value={days} onChange={event=>select(event.target.value)}>
            {['1','7','28','90',...(extended?['180']:[]),'365',...(extended&&allowAll?['all']:[]),'custom'].map(value=><option key={value} value={value}>{value==='1'?c('今日','Today','今日'):value==='365'?c('1 年','1 year','1年'):value==='all'?c('全部','All','すべて'):value==='custom'?c('自訂','Custom','期間指定'):value+' '+c('天','days','日')}</option>)}
        </select>}
        <div className="daily-detail-range" role="group" aria-label={c('趨勢期間','Trend range','推移期間')}>
            {['1','7','28','90','365'].map(value=><button type="button" key={value} aria-pressed={days===value} onClick={()=>select(value)}>{value==='1'?c('今日','Today','今日'):value==='365'?c('1 年','1 year','1年'):value+' '+c('天','days','日')}</button>)}
            <button type="button" ref={custom} aria-pressed={days==='custom'} aria-expanded={collapsible?open:undefined} aria-controls={collapsible?formId:undefined} onClick={()=>{if(!collapsible)select('custom');else if(editing)close();else{setDraft({from,to});setEditing(true);}}}>{c('自訂','Custom','期間指定')}</button>
            {extended&&<select aria-label={c('更多期間','More periods','その他の期間')} value={['180','all'].includes(days)?days:''} onChange={e=>select(e.target.value)}><option value="" disabled>{c('更多','More','その他')}</option><option value="180">180 {c('天','days','日')}</option>{allowAll&&<option value="all">{c('全部','All','すべて')}</option>}</select>}
        </div>
        {open&&<form id={formId} className="health-period-custom" onKeyDown={e=>{if(collapsible&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}}} onSubmit={e=>{e.preventDefault();if(valid){if(collapsible)close();onChange({days:'custom',...draft});}}}>
            <label><span>{c('開始','From','開始')}</span><input ref={start} type="date" required max={draft.to||today()} value={draft.from} onChange={e=>setDraft({...draft,from:e.target.value})}/></label>
            <label><span>{c('結束','To','終了')}</span><input type="date" required min={draft.from} max={today()} value={draft.to} onChange={e=>setDraft({...draft,to:e.target.value})}/></label>
            <button type="submit" disabled={!valid}>{c('套用','Apply','適用')}</button>
        </form>}
    </div>;
}
