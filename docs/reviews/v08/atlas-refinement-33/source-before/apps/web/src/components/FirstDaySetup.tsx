import * as React from 'react';
import type { UIContext } from '../lib/context.ts';
import { coachText as c } from '../lib/coach-copy.ts';
import { Button, Icon } from './ui.tsx';
import './FirstDaySetup.css';

export function FirstDaySetup({ ctx }: { ctx: UIContext }) {
    return <section className="first-day" aria-label={c('開始使用', 'Get started', '始める')}>
        <div className="first-day-health">
            <Icon name="moon" size={28}/>
            <h2>{c('睡眠與恢復', 'Sleep & recovery', '睡眠と回復')}</h2>
            <a className="btn primary" href="#/settings/connections">{c('連接手機與手錶', 'Connect phone & watch', 'スマホと時計を連携')}<Icon name="arrow" size={18}/></a>
        </div>
        <div className="first-day-workout">
            <Icon name="train" size={28}/>
            <h2>{c('開始你的第一堂訓練', 'Your first workout starts here', '最初のトレーニングを始めよう')}</h2>
            <Button kind="primary" onClick={() => ctx.goto('/train?new=1')}>
                {c('開始訓練', 'Start workout', 'トレーニングを開始')}<Icon name="arrow" size={18}/>
            </Button>
        </div>
        <nav className="first-day-options">
            <a href="#/settings/data"><Icon name="download" size={23}/><strong>{c('匯入既有紀錄', 'Bring your history', '過去の記録を取り込む')}</strong><Icon name="arrow" size={17}/></a>
            <a href="#/nutrition"><Icon name="nutrition" size={23}/><strong>{c('記錄第一餐', 'Log your first meal', '最初の食事を記録')}</strong><Icon name="arrow" size={17}/></a>
        </nav>
    </section>;
}
