import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { Button, Icon } from './ui.tsx';
import './FirstDaySetup.css';
export function FirstDaySetup({ctx}: {ctx:UIContext;children?:React.ReactNode}) {
    return <section className="first-day first-day-atlas" aria-label={c('開始使用','Get started','始める')}>
        <div className="first-day-workout">
            <div className="first-day-content"><h2>{c('第一堂訓練','Your first workout','最初のトレーニング')}</h2>
                <div className="first-day-actions">
                    <Button kind="primary" onClick={()=>ctx.goto('/train?new=1')}>{c('開始訓練','Start workout','トレーニングを開始')}<Icon name="arrow" size={20}/></Button>
                    <a href="#/settings/data">{c('匯入既有紀錄','Bring your history','過去の記録を取り込む')}<Icon name="arrow" size={18}/></a>
                </div>
            </div>
            <div className="first-day-mark" aria-hidden="true">
                <svg viewBox="0 0 640 640" fill="none">
                    <g className="atlas-disc" transform="rotate(-18 320 320)">
                        <circle className="disc-shadow" cx="334" cy="338" r="260"/>
                        <circle className="disc-rim" cx="320" cy="320" r="260"/>
                        <circle className="disc-groove" cx="320" cy="320" r="237"/>
                        <circle className="disc-groove" cx="320" cy="320" r="214"/>
                        <path className="disc-letter" d="M191 442 302 184h38l111 258h-58l-25-64h-96l-24 64Zm103-117h53l-26-71Z"/>
                        <path className="disc-grip" d="M210 118A224 224 0 0 1 430 118M118 430A224 224 0 0 1 118 210M430 522A224 224 0 0 1 210 522"/>
                    </g>
                </svg>
            </div>
        </div>
    </section>;
}
