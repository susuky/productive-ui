import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { today, getPreferences } from '../lib/preferences.ts';
import { Button, Icon } from './ui.tsx';
import './FirstDaySetup.css';
export function FirstDaySetup({ctx}: {ctx:UIContext;children?:React.ReactNode}) {
 const day=today(),at=new Date(day+'T12:00:00Z'),locale=getPreferences().locale;
 return <section className="first-day first-day-ledger" aria-label={c('開始使用','Get started','始める')}>
  <time className="ledger-date" dateTime={day}><span>{new Intl.DateTimeFormat(locale,{month:'long',timeZone:'UTC'}).format(at)}</span><strong>{day.slice(8)}</strong><span>{new Intl.DateTimeFormat(locale,{weekday:'long',timeZone:'UTC'}).format(at)}</span></time>
  <div className="first-day-workout"><h2>{c('第一堂訓練','Your first workout','最初のトレーニング')}</h2>
   <div className="first-day-actions"><Button kind="primary" onClick={()=>ctx.goto('/train?new=1')}>{c('開始訓練','Start workout','トレーニングを開始')}<Icon name="arrow" size={20}/></Button><a href="#/settings/data">{c('匯入既有紀錄','Bring your history','過去の記録を取り込む')}<Icon name="arrow" size={18}/></a></div>
  </div>
 </section>;
}
