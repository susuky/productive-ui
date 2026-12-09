from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
W=R/'.artifacts/actual-refinement-349/working'
S=W/'atlas-source/apps/web/src'
appearance=S/'lib/appearance.ts'
s=appearance.read_text().replace("export const PRESET_THEMES = [","export const PRESET_THEMES = [\n    { id: 'track', name: 'Track', background: '#f1f3ef', accent: '#315845' },")
s=s.replace("raw.selected : 'graphite'","raw.selected : 'track'").replace("selected: 'graphite', custom: []","selected: 'track', custom: []")
appearance.write_text(s)
first=S/'components/FirstDaySetup.tsx'
first.write_text("""import * as React from 'react';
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
        </div></div>
    </section>;
}
""")
p=S/'components/TodayOverview.tsx';s=p.read_text().replace('<FirstDaySetup ctx={ctx}>{quickActions}</FirstDaySetup>','<FirstDaySetup ctx={ctx}/>')
p.write_text(s)
p=S/'components/WorkoutForm.tsx';s=p.read_text()
old="{t(noteFocused ? '設定' : '筆記')}</Button>"
new="<span className=\"session-note-toggle-label\">{t(noteFocused ? '設定' : '筆記')}</span></Button>"
assert old in s;s=s.replace(old,new);p.write_text(s)
p=S/'components/BackupBundles.tsx';s=p.read_text()
old="onClick={create}>{t('建立備份')}</Button>"
new="onClick={create}>{nativeBridge() ? t('建立備份') : c('下載目前完整備份','Download current backup','現在のバックアップをダウンロード')}</Button>"
assert old in s;s=s.replace(old,new)
old="<div className=\"backup-bundles-list\">{backups.slice(0, 20).map"
new="<details className=\"backup-history\"><summary>{c('已保存的備份','Saved backups','保存済みバックアップ')}<span>{backups.length}</span></summary><div className=\"backup-bundles-list\">{backups.slice(0, 20).map"
assert old in s;s=s.replace(old,new)
old="{t('下載')}</Button>}{['queued', 'running']"
new="{c('下載這份','Download this copy','このコピーをダウンロード')}</Button>}{['queued', 'running']"
assert old in s;s=s.replace(old,new)
old="</div></article>)}</div>\n        {policy"
new="</div></article>)}</div></details>\n        {policy"
assert old in s;s=s.replace(old,new);p.write_text(s)
p=S/'main.tsx';s=p.read_text();assert "import './components/TrainingBench.css';" in s
s=s.replace("import './components/TrainingBench.css';","import './components/TrainingBench.css';\nimport './components/TrainingIdentity.css';");p.write_text(s)
css="""@font-face{font-family:Atlas Display;src:url('/fonts/SairaCondensed-SemiBold.ttf') format('truetype');font-weight:600;font-display:swap}
@font-face{font-family:Atlas Sans;src:url('/fonts/AlbertSans.ttf') format('truetype');font-weight:100 900;font-display:swap}
html body .app-shell{font-family:'Atlas Sans','PingFang TC','Noto Sans TC',system-ui,sans-serif;--atlas-display:'Atlas Display','Noto Sans TC',sans-serif;--radius:8px}
html body .app-shell .sidebar{background:var(--sidebar)}
html body .app-shell .sidebar .brand{letter-spacing:-.025em}
html body .app-shell .sidebar nav a.active{border-radius:3px;box-shadow:inset 3px 0 var(--accent);font-weight:650}
html body .app-shell .main-content .today-overview.atlas-today:not(.is-first-day) .today-heading h1{font-family:var(--atlas-display);font-size:2.25rem;line-height:1;font-weight:600;letter-spacing:-.025em}
html body .app-shell .main-content .today-overview.atlas-today .today-workout[data-session-layout=paper]{
 background:#d8eb91;color:#172b27;border:0;border-radius:4px;box-shadow:none;
 --workout-ink:#172b27;--workout-muted:#425d47;--muted:#425d47;--line:#a9be75;--appearance-muted:#425d47;--appearance-line:#a9be75;
 padding:1.5rem 1.75rem;gap:.55rem 1.5rem;
}
html body .app-shell .main-content .today-overview.atlas-today .today-workout[data-session-layout=paper] h2.active-session-title{font-family:var(--atlas-display);font-size:2.65rem;line-height:1.08;font-weight:600;letter-spacing:-.015em;color:#172b27;max-inline-size:32ch;text-wrap:pretty;overflow-wrap:break-word}
html body .today-workout[data-session-layout=paper] .active-session-heading{color:#425d47;font-size:.8125rem}
html body .today-workout[data-session-layout=paper] .active-session-status>span{background:#274b37}
html body .today-workout[data-session-layout=paper] .active-session-count strong{font-family:var(--atlas-display);font-size:1.65rem;color:#172b27}
html body .today-workout[data-session-layout=paper] .active-session-actions>.btn.primary{background:#172b27;color:#fff;border-radius:3px;min-block-size:48px;padding:.65rem 1rem;font-weight:650}
html body .today-workout[data-session-layout=paper] .active-session-actions>.btn.primary:hover{background:#29473d}
html body .today-workout[data-session-layout=paper] .active-session-disclosure,html body .today-workout[data-session-layout=paper] .active-session-disclosure svg{color:#425d47}
html body .today-workout[data-session-layout=paper] .active-session-preview{border-color:#a9be75;padding-top:1.1rem;margin-top:.6rem}
html body .today-workout[data-session-layout=paper] .active-session-preview>li{grid-template-columns:64px minmax(0,1fr) auto;gap:12px}
html body .today-workout[data-session-layout=paper] .active-session-preview>li:nth-child(even){border-color:#a9be75}
html body .today-workout[data-session-layout=paper] .active-session-image,html body .today-workout[data-session-layout=paper] .active-session-image :is(.exercise-thumbnail,img){inline-size:64px;block-size:64px;width:64px;height:64px;border-radius:3px}
html body .today-workout[data-session-layout=paper] .active-session-exercise>strong{font-size:1.05rem;font-weight:650;color:#172b27;overflow-wrap:break-word}
html body .today-workout[data-session-layout=paper] .active-session-exercise>small{font-size:.8125rem;color:#425d47}
html body .today-workout[data-session-layout=paper] .active-session-load{font-family:var(--atlas-display);font-size:1.8rem;line-height:1.15;font-weight:600;color:#172b27}
html body .today-workout[data-session-layout=paper] .active-session-load small{font-family:'Atlas Sans','Noto Sans TC',sans-serif;font-size:.8rem;color:#425d47}
html body .today-workout[data-session-layout=paper] :focus-visible{outline-color:#172b27}
html body .app-shell .main-content .today-overview.atlas-today [data-exercise-progress] .progress-value{font-family:var(--atlas-display);font-size:2.6rem;line-height:1;letter-spacing:-.015em}
html body .app-shell .main-content .today-overview.atlas-today .section-heading h2,html body .app-shell .main-content .today-overview.atlas-today .today-timeline h2{font-weight:650;font-size:1.1rem}
html body .app-shell .main-content .today-overview.atlas-today .overview-layout-block>.overview-activity{border-top:2px solid var(--ink)}
html body .app-shell .main-content .training-page .workout-editor.atlas-ledger .session-title h1{font-family:var(--atlas-display);font-size:2.7rem;font-weight:600;line-height:1.13;letter-spacing:-.012em;word-break:normal;overflow-wrap:break-word}
html body .app-shell .main-content .training-page .workout-editor.atlas-ledger .set-block-title h2,html body .app-shell .main-content .training-page .workout-editor.atlas-ledger .exercise-analysis-link{font-family:var(--atlas-display);font-size:1.7rem;line-height:1.1;letter-spacing:0}
html body .app-shell .main-content .training-page .workout-editor.atlas-ledger .workout-exercises:not(:has(.superset-member)) .routine-block{border-radius:4px;border-color:var(--line);border-top:2px solid var(--ink)}
html body .app-shell .main-content .training-page .workout-editor.atlas-ledger .routine-set-table :is(input,select):not(:disabled){border-radius:3px}
html body .app-shell .main-content .workout-editor .workout-command-bar{column-gap:.8rem;row-gap:.4rem}
html body .app-shell .main-content .workout-editor .session-date-summary{margin-inline-end:.55em}
html body .app-shell .main-content .workout-editor .session-context{min-inline-size:0;flex-wrap:wrap;gap:.4rem .75rem}
html body .workout-form-actions{display:flex;flex-wrap:nowrap;align-items:center;gap:8px}
html body .workout-form-actions>button[type=submit]{flex:1 1 auto;min-inline-size:0;white-space:normal}
html body .workout-form-actions>.session-note-toggle{flex:0 0 44px;inline-size:44px;min-inline-size:44px;min-block-size:44px;padding:8px}
html body .workout-form-actions>.session-note-toggle .session-note-toggle-label{position:absolute;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
html body .workout-form-actions .session-note-status{flex:1 1 auto;min-inline-size:0}
html body .backup-history>summary{gap:.6rem;justify-content:flex-start}
html body .backup-history>summary>span{color:var(--muted)}
html body .backup-history>summary::after{margin-inline-start:auto}
html body .app-shell .main-content .today-overview.is-first-day{max-inline-size:none;gap:0;padding-block:0}
html body .app-shell .main-content .today-overview.is-first-day .today-heading{margin-bottom:1.5rem}
html body .app-shell .main-content .today-overview.is-first-day .first-day-track{display:block;margin:0}
html body .app-shell .main-content .today-overview.is-first-day .first-day-workout{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2rem;background:#d8eb91;color:#172b27;padding:clamp(1.5rem,5vw,4rem);min-block-size:310px;border-radius:4px;border-top:2px solid #172b27}
html body .app-shell .main-content .today-overview.is-first-day .first-day h2{font-family:var(--atlas-display);font-size:clamp(3rem,6vw,5.5rem);font-weight:600;letter-spacing:-.02em;line-height:1.02;max-inline-size:13ch;text-wrap:balance}
html body .app-shell .first-day-actions{display:flex;align-items:center;gap:1rem 1.5rem;flex-wrap:wrap;max-inline-size:100%}
html body .app-shell .main-content .today-overview.is-first-day .first-day .btn.primary{background:#172b27;color:#fff;border-color:#172b27;border-radius:3px;min-inline-size:0;inline-size:auto;gap:1.25rem;padding:.85rem 1.2rem;margin:0}
html body .app-shell .first-day-actions>a{display:inline-flex;gap:.5rem;align-items:center;min-block-size:44px;font-size:.9375rem;font-weight:600;color:#172b27}
@media(max-width:760px){
 html body .app-shell .main-content .today-overview.atlas-today:not(.is-first-day) .today-heading h1{font-size:2rem}
 html body .app-shell .main-content .today-overview.atlas-today .today-workout[data-session-layout=paper]{padding:1rem;gap:.6rem}
 html body .app-shell .main-content .today-overview.atlas-today .today-workout[data-session-layout=paper] h2.active-session-title{font-size:1.95rem;line-height:1.1}
 html body .today-workout[data-session-layout=paper] .active-session-preview{padding-top:.65rem;margin-top:0}
 html body .today-workout[data-session-layout=paper] .active-session-preview>li{grid-template-columns:48px minmax(0,1fr);gap:5px 10px;padding:.5rem 0}
 html body .today-workout[data-session-layout=paper] .active-session-image,html body .today-workout[data-session-layout=paper] .active-session-image :is(.exercise-thumbnail,img){inline-size:48px;block-size:48px;width:48px;height:48px}
 html body .today-workout[data-session-layout=paper] .active-session-exercise>strong{font-size:.95rem}
 html body .today-workout[data-session-layout=paper] .active-session-load{grid-column:2;grid-row:2;align-items:flex-start;font-size:1.45rem}
 html body .today-workout[data-session-layout=paper] .active-session-load>span{white-space:normal}
 html body .app-shell .main-content .training-page .workout-editor.atlas-ledger .session-title h1{font-size:1.65rem}
 html body .app-shell .main-content .training-page .workout-editor.atlas-ledger .workout-command-bar .training-date>.training-date-compact{font-size:.8125rem}
 html body .app-shell .main-content .today-overview.is-first-day .first-day-workout{min-block-size:300px;padding:1.5rem;gap:2rem}
 html body .app-shell .main-content .today-overview.is-first-day .first-day h2{font-size:3.5rem}
 html body .app-shell .main-content .today-overview.is-first-day .first-day .btn.primary{font-size:1rem}
}
@container active-session (max-width:18em){
 html body .today-workout[data-session-layout=paper] .active-session-preview>li{grid-template-columns:48px minmax(0,1fr)}
 html body .today-workout[data-session-layout=paper] .active-session-load{grid-column:2;grid-row:2;align-items:flex-start}
}
"""
(S/'components/TrainingIdentity.css').write_text(css)
print('Implemented: actual training identity, empty entry, note action and current-backup clarity.')
