import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { Button, Icon } from './ui.tsx';
import './FirstDaySetup.css';
export function FirstDaySetup({ctx}: {ctx:UIContext;children?:React.ReactNode}) {
    return <section className="first-day first-day-track" aria-label={c('開始使用','Get started','始める')}>
        <div className="first-day-start"><div className="first-day-workout">
            <h2>{c('第一堂訓練','Your first workout','最初のトレーニング')}</h2>
            <div className="first-day-actions">
                <Button kind="primary" onClick={()=>ctx.goto('/train?new=1')}>{c('開始訓練','Start workout','トレーニングを開始')}<Icon name="arrow" size={20}/></Button>
                <a href="#/settings/data">{c('匯入既有紀錄','Bring your history','過去の記録を取り込む')}<Icon name="arrow" size={18}/></a>
            </div>
            <figure className="first-day-visual"><img src="/exercise-media/generated/20261114-imagegen/squat.jpg" width="384" height="384" alt=""/></figure>
        </div></div>
    </section>;
}
