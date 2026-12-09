import * as React from 'react';
import type {UIContext} from '../lib/context.ts';
import {coachText as c} from '../lib/coach-copy.ts';
import {Button,Icon} from './ui.tsx';
import './FirstDaySetup.css';
import './AtlasEntry.css';
export function FirstDaySetup({ctx}:{ctx:UIContext;children?:React.ReactNode}){
 return <section className="first-day first-day-atlas" aria-label={c('開始使用','Get started','始める')}>
  <div className="first-day-workout atlas-entry-photo">
   <img className="first-day-photograph" src="/atlas-training-equipment.png" alt="" width={1536} height={1024} fetchPriority="high" decoding="async"/>
   <div className="first-day-content"><h2>{c('第一堂訓練','Your first workout','最初のトレーニング')}</h2>
    <div className="first-day-actions">
     <Button kind="primary" onClick={()=>ctx.goto('/train?new=1')}>{c('開始訓練','Start workout','トレーニングを開始')}<Icon name="arrow" size={20}/></Button>
     <a href="#/settings/data"><span className="first-day-import-full">{c('匯入既有紀錄','Bring your history','過去の記録を取り込む')}</span><span className="first-day-import-compact">{c('匯入紀錄','Import history','記録を取り込む')}</span><Icon name="arrow" size={18}/></a>
    </div>
   </div>
  </div>
 </section>;
}
