import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import {useScopedRows} from '../lib/scoped-records.ts';
import {dayMove} from '../lib/api.ts';
import {today} from '../lib/preferences.ts';
import {Button} from './ui.tsx';
import {coachText as c} from '../lib/coach-copy.ts';
const RecentExerciseProgress=React.lazy(()=>import('./AthleteProgress.tsx').then(m=>({default:m.RecentExerciseProgress})));

function StrengthHistory({ctx}:{ctx:UIContext}){
    const day=today(),from=dayMove(day,-366);
    const scoped=useScopedRows(ctx.repo.readScopedView?ctx:undefined,[
        {kinds:['preferences','exercises','goals','competitions']},
        {kinds:['sessions'],from,to:day,includeSessionChildren:true},
        {kinds:['health'],metric:'weight',from,to:day,healthSummary:true}
    ]);
    if(scoped.failed)return <Button kind="text" onClick={scoped.retry}>{c('重新讀取力量進度','Reload strength progress','筋力の進捗を再読み込み')}</Button>;
    if(ctx.repo.readScopedView&&!scoped.rows)return <p className="small" role="status">{c('讀取力量進度…','Loading strength progress…','筋力の進捗を読み込み中…')}</p>;
    return <React.Suspense fallback={null}><RecentExerciseProgress ctx={{...ctx,rows:scoped.rows||ctx.rows}}/></React.Suspense>;
}
export function OverviewStrength({ctx}:{ctx:UIContext}){
    const ref=React.useRef<HTMLDivElement>(null),[visible,setVisible]=React.useState(!ctx.repo.readScopedView);
    React.useEffect(()=>{
        if(visible)return;
        if(typeof IntersectionObserver==='undefined'){setVisible(true);return;}
        const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setVisible(true);observer.disconnect();}},{rootMargin:'80px'});
        if(ref.current)observer.observe(ref.current);return()=>observer.disconnect();
    },[visible]);
    return <div ref={ref} className="today-strength">{visible&&<StrengthHistory ctx={ctx}/>}</div>;
}
