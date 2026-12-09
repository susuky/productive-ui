import fs from 'node:fs';
import path from 'node:path';
const root='/home/nvidia/ping/productive-ui';
const pages=path.join(root,'docs/reviews/v08/actual-refinement-414/candidate-shared/apps/web/src/pages');
const replace=(s,a,b)=>{if(!s.includes(a))throw Error('Expected source missing: '+a.slice(0,90));return s.replace(a,b);};
let journal=fs.readFileSync(path.join(pages,'Journal.tsx'),'utf8');
const selectStart=journal.indexOf('<select className="journal-view-select"'),selectEnd=journal.indexOf('</select>',selectStart)+9;
if(selectStart<0||selectEnd<9)throw Error('Journal select missing');
const select=journal.slice(selectStart,selectEnd);
journal=journal.slice(0,selectStart)+journal.slice(selectEnd);
journal=replace(journal,'<Heading title={t("訓練日誌")}/>','<div className="journal-heading"><Heading title={c("訓練日誌","Journal","トレーニング日誌")}/>'+select+'</div>');
fs.writeFileSync(path.join(pages,'Journal.tsx'),journal);
fs.appendFileSync(path.join(pages,'Journal.css'),`
/* The current view shares the existing title row. */
.journal-heading{display:flex;align-items:center;justify-content:space-between;gap:.75rem;margin-block:0 .75rem;min-inline-size:0}
.journal-heading>.page-heading{min-inline-size:0;flex:1;margin:0;padding:0}
.journal-heading .page-heading h1{margin:0}
.journal-heading .journal-view-select{inline-size:auto;max-inline-size:50%;min-inline-size:0;min-block-size:44px;flex:0 1 auto;padding-inline:.6rem;appearance:auto}
@media(max-width:600px){.journal-heading .page-heading h1{font-size:clamp(1.125rem,5vw,1.65rem)}}
`);
let wellness=fs.readFileSync(path.join(pages,'Wellness.tsx'),'utf8');
wellness=replace(wellness,
"&&!view.stepDays.some(point=>point.value!=null)&&!gripSummary?.left&&!gripSummary?.right\n        &&!rows.some(row=>['health','sleep','measurements','activities'].includes(row.kind));",
"&&!view.stepDays.some(point=>point.value!=null)\n        &&!rows.some(row=>['sleep','measurements','activities'].includes(row.kind)||row.kind==='health'&&row.data.metric!=='grip_strength');");
wellness=replace(wellness,'<section className="wellness-grip" aria-label={t("每日握力")}>','<section className="wellness-grip" data-recorded={!!(gripSummary?.left||gripSummary?.right)||undefined} aria-label={t("每日握力")}>');
wellness=replace(wellness,
'<button type="button" onClick={()=>void openHeartRateZones(localCtx,reload)}>',
'{emptyHealth&&<button type="button" onClick={()=>ctx.modal(t("睡眠規劃"),<SleepPlanner ctx={localCtx} day={day} timezone={timezone} plan={view.sleepPlan} onSaved={reload}/>)}>{t("睡眠規劃")}</button>}\n            <button type="button" onClick={()=>void openHeartRateZones(localCtx,reload)}>');
wellness=replace(wellness,
'{[[\'sleep\',(t("睡眠"))]',
'{[...(emptyHealth?[[\'monitor\',t("健康監測")],[\'stress\',t("壓力監測")],[\'strain\',\'Strain\']]:[]),[\'sleep\',(t("睡眠"))]');
fs.writeFileSync(path.join(pages,'Wellness.tsx'),wellness);
let css=fs.readFileSync(path.join(pages,'Wellness.css'),'utf8');
const marker=css.indexOf('/* With no readings or history,');
if(marker<0)throw Error('Prior empty-layout source missing');
css=css.slice(0,marker)+`
/* Show the recorded grip values when the other health streams are empty. */
.wellness-dashboard--empty{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;max-inline-size:58rem}
.wellness-dashboard--empty>.wellness-performance,.wellness-dashboard--empty>.wellness-sleep,.wellness-dashboard--empty>.wellness-metrics,.wellness-dashboard--empty>.wellness-stress{display:none}
.wellness-dashboard--empty>.wellness-grip{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem 1rem;grid-area:auto;grid-column:auto;padding:1rem;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius)}
.wellness-dashboard--empty .grip-home-link{grid-column:1;grid-row:1;min-inline-size:0;display:flex;align-items:center;gap:.5rem}
.wellness-dashboard--empty .grip-home-link strong{font-size:1rem;line-height:1.35}
.wellness-dashboard--empty .wellness-grip>.btn{grid-column:2;grid-row:1;justify-self:end;min-block-size:44px}
.wellness-dashboard--empty .grip-home-value{display:flex;flex-wrap:wrap;align-items:baseline;gap:.25rem;min-inline-size:0}
.wellness-dashboard--empty .grip-home-value>span{flex-basis:100%;font-size:.8125rem}
.wellness-dashboard--empty .grip-home-value>strong{font-size:clamp(1.5rem,8cqw,2.5rem);line-height:1.2;font-weight:600;letter-spacing:-.025em;color:var(--accent)}
.wellness-dashboard--empty .grip-home-value>small{font-size:.8125rem}
.wellness-dashboard--empty .wellness-grip:not([data-recorded]) .grip-home-value{display:none}
.wellness-dashboard--empty>.health-destinations{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-area:auto;grid-column:auto;gap:0 1rem;margin:0;padding:0;background:transparent;border:0}
.wellness-dashboard--empty .health-destinations>a{min-inline-size:0;min-block-size:52px;gap:.5rem;border-block-end:1px solid var(--line)}
.wellness-dashboard--empty .health-destinations>a>span{min-inline-size:0}
`;
fs.writeFileSync(path.join(pages,'Wellness.css'),css);
console.log(JSON.stringify({changed:['Journal.tsx','Journal.css','Wellness.tsx','Wellness.css'],basis:'actual full-input health page hid recorded grip values below empty charts; current journal view occupied a separate row'}));
