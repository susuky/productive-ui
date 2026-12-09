import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const base=path.join(root,'.artifacts/actual-refinement-396/after/atlas-source');
const replace=(text,from,to)=>{if(text.indexOf(from)<0||text.indexOf(from)!==text.lastIndexOf(from))throw new Error('Expected one inspected source fragment: '+from.slice(0,80));return text.replace(from,to);};
fs.cpSync(path.join(here,'candidate'),path.join(here,'candidate-before-visual-review'),{recursive:true});
const file=path.join(here,'candidate/apps/web/src/components/TodayOverview.tsx');
let source=fs.readFileSync(file,'utf8');
const eventLine=source.split('\n').find(line=>line.includes('    const events=owned.filter'));
source=replace(source,eventLine,eventLine+`
    const recentEvents=owned.filter(r=>r.kind==='sessions'&&r.data.date<date).sort((a,b)=>b.data.date.localeCompare(a.data.date)||eventTime(b).localeCompare(eventTime(a))).slice(0,3);
    const [logChoice,setLogChoice]=React.useState<'today'|'recent'|null>(()=>{const saved=sessionStorage.getItem('atlas:home-log:'+ctx.user.id);return saved==='today'||saved==='recent'?saved:null;});
    const logScope=logChoice??(recentEvents.length?'recent':'today');
    const chooseLogScope=(scope:'today'|'recent')=>{setLogChoice(scope);sessionStorage.setItem('atlas:home-log:'+ctx.user.id,scope);};
    const logEvents=logScope==='recent'?recentEvents:events;
    const logFrom=owned.filter(r=>r.kind==='sessions'&&r.data.date<=date).map(r=>String(r.data.date)).sort()[0]||date;
`);
source=replace(source,'const emptyLogInTrends = logActionsInTrends && events.length === 0;','const emptyLogInTrends = logActionsInTrends && events.length === 0 && recentEvents.length === 0;');
const oldHeader='<header><h2>{c(\'今日紀錄\',\'Today’s log\',\'今日の記録\')}</h2><a className="today-journal-action" aria-label={c(\'日誌\',\'Journal\',\'日誌\')} href={\'#/journal?view=day&anchor=\'+date}><span className="today-journal-action-label">{c(\'全部\',\'View all\',\'すべて\')}</span><Icon name="arrow" size={14}/></a>{addEntry}</header>';
const newHeader=`<header><h2 className="today-log-heading">{c('訓練紀錄','Training log','トレーニング記録')}</h2><div className="today-log-scope"><div className="today-log-tabs" role="group" aria-label={c('紀錄期間','Training log period','記録期間')}><button type="button" aria-pressed={logScope==='today'} onClick={()=>chooseLogScope('today')}>{c('今日','Today','今日')}</button><button type="button" aria-pressed={logScope==='recent'} onClick={()=>chooseLogScope('recent')}>{c('近期','Recent','最近')}</button></div><select className="today-log-select" aria-label={c('紀錄期間','Training log period','記録期間')} value={logScope} onChange={event=>chooseLogScope(event.target.value as 'today'|'recent')}><option value="today">{c('今日','Today','今日')}</option><option value="recent">{c('近期','Recent','最近')}</option></select></div><a className="today-journal-action" aria-label={c('日誌','Journal','日誌')} href={logScope==='recent'?'#/journal?view=range&from='+logFrom+'&to='+date:'#/journal?view=day&anchor='+date}><span className="today-journal-action-label">{c('全部','View all','すべて')}</span><Icon name="arrow" size={14}/></a>{logScope==='today'&&addEntry}</header>`;
source=replace(source,oldHeader,newHeader);
source=replace(source,'{events.map(row=>{','{logEvents.map(row=>{');
source=replace(source,"const route=type==='sessions'?'/train?session='+row.id:","const route=type==='sessions'?(logScope==='recent'&&row.data.status!=='active'?'/journal?session='+row.id:'/train?session='+row.id):");
source=replace(source,'<time dateTime={eventTime(row)}>{dateTime(eventTime(row),{dateStyle:undefined,timeStyle:\'short\',hourCycle:\'h23\'})}</time>',`{logScope==='recent'?<span className="today-log-meta"><time dateTime={row.data.date}>{row.data.date.slice(0,4)===date.slice(0,4)?row.data.date.slice(5):row.data.date}</time><small>{row.data.status==='active'?c('進行中','In progress','進行中'):c(owned.filter(item=>item.kind==='sets'&&item.data.sessionId===row.id&&item.data.status!=='planned').length+' 組',owned.filter(item=>item.kind==='sets'&&item.data.sessionId===row.id&&item.data.status!=='planned').length+' sets',owned.filter(item=>item.kind==='sets'&&item.data.sessionId===row.id&&item.data.status!=='planned').length+' セット')}</small></span>:<time dateTime={eventTime(row)}>{dateTime(eventTime(row),{dateStyle:undefined,timeStyle:'short',hourCycle:'h23'})}</time>}`);
source=replace(source,'        </section></OverviewBlock>}\n        <OverviewBlock blockId="strength"','        {logEvents.length===0&&<p className="today-log-empty">{logScope===\'recent\'?c(\'還沒有較早的訓練紀錄\',\'No earlier workouts\',\'以前のトレーニングはありません\'):c(\'今日還沒有紀錄\',\'Nothing logged today\',\'今日の記録はありません\')}</p>}\n        </section></OverviewBlock>}\n        <OverviewBlock blockId="strength"');
fs.writeFileSync(file,source);
const overviewRelative='apps/web/src/pages/Overview.tsx';
const overviewSource=['408','404'].map(v=>path.join(root,'docs/reviews/v08/actual-refinement-'+v+'/candidate',overviewRelative)).concat(path.join(base,overviewRelative)).find(p=>fs.existsSync(p));
let overview=fs.readFileSync(overviewSource,'utf8');
overview=replace(overview,'        const recentTraining = sessions.filter(row => row.data.date !== to);\n','');
const start=overview.indexOf('            {recentTraining.length > 0 && <OverviewBlock blockId="recent-training"');
if(start<0)throw new Error('Expected existing recent-training block');
const end=overview.indexOf('</section></OverviewBlock>}',start)+'</section></OverviewBlock>}'.length;
overview=overview.slice(0,start)+overview.slice(end);
const overviewOutput=path.join(here,'candidate-shared',overviewRelative);
fs.mkdirSync(path.dirname(overviewOutput),{recursive:true});
fs.writeFileSync(overviewOutput,overview);

const planFile=path.join(here,'candidate-shared/apps/web/src/pages/Plans.tsx');
let plan=fs.readFileSync(planFile,'utf8');
const marker='    const previousEntries = React.useRef(entries);';
plan=replace(plan,marker,`    React.useLayoutEffect(() => {
        const note=form.current?.querySelector<HTMLTextAreaElement>('textarea[name="note"]');
        const scroller=note?.closest<HTMLElement>('.plan-form-scroll');
        if(!note||!scroller)return;
        const revealEnd=()=>{
            if(document.activeElement!==note||!note.value||note.selectionStart!==note.value.length||note.selectionEnd!==note.value.length||getComputedStyle(note).getPropertyValue('field-sizing')!=='content')return;
            const below=note.getBoundingClientRect().bottom-scroller.getBoundingClientRect().bottom;
            if(below>0)scroller.scrollTop+=below;
        };
        const observer=new ResizeObserver(revealEnd);
        observer.observe(note);observer.observe(scroller);
        note.addEventListener('keyup',revealEnd);
        return()=>{observer.disconnect();note.removeEventListener('keyup',revealEnd);};
    },[ready,picking]);
`+marker);
plan=replace(plan,'<details className="plan-draft-actions">',`<details className="plan-draft-actions" onKeyDown={event=>{if(event.key==='Escape'&&event.currentTarget.open){event.preventDefault();event.stopPropagation();event.currentTarget.open=false;event.currentTarget.querySelector('summary')?.focus();}}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))event.currentTarget.open=false;}}>`);
fs.writeFileSync(planFile,plan);
fs.appendFileSync(path.join(here,'candidate-shared/apps/web/src/pages/PlanEditor.css'),'\nhtml:has(dialog.modal-backdrop[open] .plan-form),body:has(dialog.modal-backdrop[open] .plan-form){overflow:hidden}\n.plan-draft-actions>summary::after{display:none}\n');

const p='html body .app-shell .main-content .today-overview.atlas-today[data-atlas-route][data-atlas-route=sheet]';
const css=[
p+' .active-session-load small{letter-spacing:0;word-spacing:normal}',
'@media(min-width:1100px){'+p+' .active-session-preview>li{min-block-size:0;grid-template-columns:1rem 48px minmax(0,1fr) auto;padding-block:.5rem}'+p+' .active-session-image,'+p+' .active-session-image .exercise-thumbnail,'+p+' .active-session-image img{inline-size:48px;block-size:48px}}',
p+' .today-timeline{container-type:inline-size}',
p+' .today-log-heading{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}',
p+' .today-log-scope{flex:1 1 auto;min-inline-size:0}',
p+' .today-log-tabs{display:flex;gap:.8rem}',
p+' .today-log-tabs button{font:inherit;font-weight:600;line-height:1.4;min-block-size:44px;padding:0 .1rem;border:0;border-block-end:2px solid transparent;background:transparent;color:var(--atlas-muted);cursor:pointer}',
p+' .today-log-tabs button[aria-pressed=true]{color:var(--atlas-ink);border-block-end-color:#244d37}',
p+' .today-log-select{display:none;max-inline-size:100%;min-inline-size:0;min-block-size:44px;padding-block:0;padding-inline:0 1.5rem;border:0;border-radius:0;background-color:transparent;color:var(--atlas-ink);font:inherit;font-weight:650;line-height:1.4}',
p+' .today-log-meta{display:flex;flex-direction:column;align-items:flex-end;gap:.125rem;white-space:nowrap}',
p+' .today-log-meta time,'+p+' .today-log-meta small{font-size:.75rem;line-height:1.4;letter-spacing:0;color:var(--atlas-muted)}',
p+' .today-log-empty{margin:.75rem 0;color:var(--atlas-muted)}',
'@container(inline-size < 28rem){'+p+' .today-log-tabs{display:none}'+p+' .today-log-select{display:block}}'
].join('\n');
fs.appendFileSync(path.join(here,'candidate/apps/web/src/components/Atlas414.css'),'\n'+css+'\n');
console.log(JSON.stringify({changed:['TodayOverview.tsx','Atlas414.css','Overview.tsx','Plans.tsx','PlanEditor.css'],basis:'sealed anonymous frame review and observed native end-caret clipping',overviewSource:path.relative(root,overviewSource)}));
