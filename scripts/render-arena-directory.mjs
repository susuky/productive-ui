import { readFile, writeFile, readdir } from 'node:fs/promises';
const catalog=JSON.parse(await readFile('arena/competitors.json','utf8'));
const batch=JSON.parse(await readFile('docs/arena/v08/results.json','utf8'));
const published=[];for(const f of await readdir('docs/arena/runs')){if(!f.endsWith('.json'))continue;const run=JSON.parse(await readFile('docs/arena/runs/'+f,'utf8'));if(run.published&&run.cohort)published.push(run)}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const skills=catalog.arms.filter(a=>a.kind==='skill').sort((a,b)=>a.name.localeCompare(b.name));
const confirmations={'observing-night':'Observing Night','fossil-catalog':'Fossil Catalog','path-alternatives':'Path Alternatives'};
const third={'seating-plan':'Winter Supper','night-rail':'Lantern Rail','contrast-palette':'Contrast Ratio palette'};
const fourth={'court-score':'Court Score','bakery-pickup':'Crumb pickups','trail-signs':'Heron Marsh signs'};
const transfer={'dilution-desk':'Dilution Desk','ceramic-shelves':'Ceramic Shelves','markdown-workbench':'Markdown Workbench'};
const secondTransfer={'heat-sheet':'Heat Sheet','label-sheet':'Label Sheet','graph-notes':'Graphviz reading notes'};
const thirdTransfer={'kitchen-batch':'Kitchen Batch','room-ledger':'Room Ledger','json-notes':'JSON field notes'};
const fourthTransfer={'curve-desk':'Calibration Desk','checkin-desk':'Event Check-in','map-rounds':'Map Rounds'};
const matureExtension={'editor-versions':'Markdown Versions'};
const fifthTransfer={'clearance-stack':'Clearance Stack','meter-intervals':'Meter Intervals','svg-palettes':'SVG Palettes'};
const sixthTransfer={'sixth-heat-sheet':'Swim heats','sixth-label-sheet':'Label sheet editing','sixth-graph-notes':'Graphviz review'};
const seventhTransfer={'seventh-payment-match':'Receipt matching','seventh-sound-regions':'Recording regions','seventh-image-compare':'miniPaint comparison'};
const eighthTransfer={'eighth-cue-desk':'Rehearsal cues','eighth-tool-loans':'Tool lending','eighth-sql-workspaces':'Sqlime workspaces'};
const eighthTitles={'eighth-cue-desk':'Cue Desk','eighth-tool-loans':'Tool Loans','eighth-sql-workspaces':'SQL Workspaces'};
const ninthTransfer={'ninth-warp':'Warp planning','ninth-translate':'Translation review','ninth-svg':'ASCIIFlow SVG'};
const ninthTitles={'ninth-warp':'Warp Planner','ninth-translate':'Gallery Translation Review','ninth-svg':'ASCIIFlow SVG'};
const titleAliases={...ninthTitles,...eighthTitles};
const domains={...ninthTransfer,...eighthTransfer,...seventhTransfer,...sixthTransfer,...fifthTransfer,...matureExtension,...fourthTransfer,...thirdTransfer,...secondTransfer,...transfer,...fourth,...third,...confirmations,'seed-library':'Seed Library','studio-ledger':'Studio Ledger','audio-regions':'AudioMass regions'};
const tasks={checkin:'Workshop check-in',handoff:'Shift handoff',...domains};
const condition=r=>domains[r.task]&&r.condition?r.arm+'/'+r.condition:r.arm;
const label=run=>domains[run.task]&&run.armName?run.armName:run.arm==='combined'&&run.cohort===run.task+'-2026-12'?'Frontend Design + Productive UI':catalog.arms.find(a=>a.id===run.arm)?.name;
const groups=Map.groupBy(published.filter(r=>tasks[r.task]&&!r.replayOf&&r.kind!=='development-validation'),r=>r.task+'/'+r.cohort);
const comparisons=Array.from(groups.values(),group=>{
 const {task,cohort}=group[0];
 const attempts=Array.from(Map.groupBy(group,condition).values());
 const repetitions=[...new Set(group.map(r=>r.repetition))].sort((a,b)=>a-b);
 const head=repetitions.map(n=>'<th scope="col">Trial '+n+'</th>').join('');
 const rows=attempts.map(runs=>'<tr><th scope="row">'+esc(label(runs[0]))+'</th>'+repetitions.map(n=>{
  const run=runs.find(r=>r.repetition===n);
  if(!run)return '<td>—</td>';
  const outcome=run.recheck?.summary??run.summary;
  const replay=published.filter(r=>r.replayOf===run.id).sort((a,b)=>b.generatedAt.localeCompare(a.generatedAt))[0];
  const replayLink=replay?'<br><a href="runs/'+esc(replay.id)+'.json" data-run="'+esc(replay.id)+'">Replay '+replay.summary.passed+'/'+replay.summary.total+'</a>':'';
  return '<td><a href="runs/'+esc(run.id)+'.json" data-run="'+esc(run.id)+'">'+(outcome?outcome.passed+'/'+outcome.total+(outcome.unassessed?' · '+outcome.unassessed+' unassessed':''):run.status==='dependency-unavailable'?'Offline':'Failed')+'</a>'+replayLink+'</td>';
 }).join('')+'</tr>').join('');
 return '<section data-cohort="'+esc(cohort)+'"><div class="batch-heading"><h2>'+tasks[task]+'</h2><div class="links"><a href="task-'+task+'.html">Task brief</a>'+(domains[task]?'<a href="'+(ninthTransfer[task]?'transfer-ninth-study':eighthTransfer[task]?'transfer-eighth-study':seventhTransfer[task]?'transfer-seventh-study':sixthTransfer[task]?'transfer-sixth-study':fifthTransfer[task]?'transfer-fifth-study':matureExtension[task]?'mature-extension-study':fourthTransfer[task]?'transfer-fourth-study':thirdTransfer[task]?'transfer-third-study':secondTransfer[task]?'transfer-second-study':transfer[task]?'transfer-study':fourth[task]?'fourth-study':third[task]?'third-study':confirmations[task]?'confirmation-study':'domain-study')+'.html#'+(ninthTransfer[task]?task.slice(6):eighthTransfer[task]?task.slice(7):seventhTransfer[task]?task.slice(8):sixthTransfer[task]?task.slice(6):task)+'">Study</a>':'')+'</div></div><table class="batch-table" aria-label="'+tasks[task]+' task checks"><thead><tr><th scope="col">Skill</th>'+head+'</tr></thead><tbody>'+rows+'</tbody></table><p class="batch-note">'+esc(cohort)+' · <a href="?view=blind&amp;task='+task+'">Blind review</a> · <a href="?view=conditions&amp;arm=no-skill&amp;task='+task+'">Reproduce</a></p></section>';
}).join('');
for(const [id,title] of Object.entries({...tasks,queue:'Queue repair'})){
 // Keep the third study's full task briefs, rendered with its frozen inputs.
 if(ninthTransfer[id]||eighthTransfer[id]||seventhTransfer[id]||sixthTransfer[id]||fifthTransfer[id]||matureExtension[id]||fourthTransfer[id]||thirdTransfer[id])continue;
 const taskRoot=(fifthTransfer[id]?'arena/transfer-fifth/inputs/':matureExtension[id]?'arena/mature-extension/inputs/':fourthTransfer[id]?'arena/transfer-fourth/inputs/':thirdTransfer[id]?'arena/transfer-third/inputs/':secondTransfer[id]?'arena/transfer-second/inputs/':transfer[id]?'arena/transfer-cohort/':fourth[id]?'arena/fourth-cohort/':third[id]?'arena/third-cohort/':confirmations[id]?'arena/confirmation/':'arena/tasks/')+id;
 const brief=await readFile(taskRoot+'/TASK.md','utf8');
 const url='https://github.com/susuky/productive-ui/blob/main/'+taskRoot+'/TASK.md';
 const start=domains[id]?'https://github.com/susuky/productive-ui/tree/main/'+taskRoot:id==='handoff'?'candidates/queue-v08-productive-ui-1/index.html':id==='queue'?'v08/starting-point/':null;
 await writeFile('docs/arena/task-'+id+'.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Productive UI Arena</title><link rel="stylesheet" href="arena.css"></head>
<body><main class="task-brief">
<a href="./?view=results">← Arena results</a>
<h1>${esc(brief.split('\n')[0].slice(2))}</h1>
<pre>${esc(brief.slice(brief.indexOf('\n')+2))}</pre>
<div class="links"><a href="${url}">Original prompt</a>${start?'<a href="'+start+'">'+(domains[id]?'Starting files':'Starting app')+'</a>':''}<a href="./?view=conditions&amp;task=${id}">Run this task</a></div>
</main></body></html>
`);
}
const rows=skills.map(arm=>{
 const row=batch.rows.find(r=>r.arm===arm.id),trials=row?.trials||[];
 const admitted=published.filter(r=>r.arm===arm.id&&r.kind==='agent-evaluation'&&r.summary&&!r.replayOf),failed=published.filter(r=>r.arm===arm.id&&!r.summary);
 const observed=trials.filter(t=>t.summary),unavailable=[...failed.filter(t=>t.status==='dependency-unavailable'),...trials.filter(t=>t.status==='dependency-unavailable')];
 const coverage=admitted.length||observed.length?'observed':unavailable.length?'dependency-unavailable':'not-evaluated';
 const recent=Array.from(Map.groupBy(admitted,r=>r.task+'/'+r.cohort+'/'+condition(r)).values(),group=>'<a data-run="'+esc(group[0].id)+'" href="runs/'+esc(group[0].id)+'.json">'+esc(tasks[group[0].task]||group[0].task)+(domains[group[0].task]&&group[0].condition?' · '+esc(group[0].condition):'')+' ('+group.length+')</a><br>').join('');
 const evidence=observed.length?'<a data-run="'+esc(observed[0].id)+'" href="runs/'+esc(observed[0].id)+'.json">'+observed.length+' frozen queue trials</a>':unavailable.length?'<a data-attempt="'+esc(unavailable[0].id)+'" href="'+(unavailable[0].cohort?'runs/'+esc(unavailable[0].id)+'.json':'v08/results.json')+'">Service unavailable</a><small>'+unavailable.length+' attempted runs</small>':failed.length?'<a data-run="'+esc(failed[0].id)+'" href="runs/'+esc(failed[0].id)+'.json">Generation failed</a><small>No task score</small>':recent?'':'<span class="coverage untested">Not evaluated</span>';
 const search=[arm.name,arm.scope,arm.focus,arm.id,observed.length?'Queue repair':'',...admitted.map(r=>tasks[r.task]||r.task),...Object.keys(titleAliases).filter(t=>admitted.some(r=>r.task===t)).map(t=>titleAliases[t])].join(' ').toLowerCase();
 return '<tr id="skill-'+esc(arm.id)+'" data-skill="'+esc(arm.id)+'" data-search="'+esc(search)+'" data-categories="'+esc(arm.categories.join(' '))+'" data-coverage="'+coverage+'"><th scope="row"><a href="'+esc(arm.source)+'">'+esc(arm.name)+'</a><small>'+esc(arm.edition||arm.scope)+'</small></th><td><p>'+esc(arm.focus)+'</p><details><summary>Setup and sources</summary><p>'+esc(arm.setup)+'</p>'+(arm.coverageNote?'<p>'+esc(arm.coverageNote)+'</p>':'')+'<div class="source-links">'+arm.sources.map((s,i)=>'<a href="'+esc(s)+'">Source '+(i+1)+'</a>').join(' · ')+'</div></details></td><td>'+recent+evidence+(observed.length?'<small>4 Dec 2026 snapshots</small>':'')+'<a class="prepare-link" data-prepare="'+esc(arm.id)+'" href="?view=conditions&amp;arm='+esc(arm.id)+'">Run this arm</a></td></tr>';
}).join('\n');
const markup='<div class="directory-heading"><h2 id="skill-count" role="status">'+skills.length+' skills</h2><a href="skills.json">Directory data</a></div><table id="skills-table" class="directory-table"><thead><tr><th>Skill</th><th>Documented focus</th><th>Arena coverage</th></tr></thead><tbody>'+rows+'</tbody></table><p id="skill-empty" class="empty" hidden>No skills match these filters. <button id="clear-skills">Clear filters</button></p>';
const path='docs/arena/index.html',html=await readFile(path,'utf8');
if(!html.includes('<!-- directory:start -->'))throw new Error('Directory insertion point missing.');
const options=catalog.arms.map(arm=>'<option value="'+esc(arm.id)+'"'+(arm.id==='no-skill'?' selected':'')+'>'+esc(arm.name)+'</option>').join('');
const taskOptions=Object.entries({queue:'Queue repair',...tasks}).map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('');
const updated=html.replace(/(<select id="(?:prepare|blind)-task">)[\s\S]*?(<\/select>)/g,(_,open,close)=>open+taskOptions+close).replace(/<!-- tasks:start -->[\s\S]*?<!-- tasks:end -->/,'<!-- tasks:start --><div id="task-results">'+comparisons+'</div><!-- tasks:end -->').replace(/<!-- directory:start -->[\s\S]*?<!-- directory:end -->/,'<!-- directory:start -->\n'+markup+'\n<!-- directory:end -->').replace(/(<select id="prepare-arm">)[\s\S]*?(<\/select>)/,(_,open,close)=>open+options+close);
await writeFile(path,updated);
await writeFile('docs/arena/skills.json',JSON.stringify(catalog,null,2)+'\n');
console.log('Rendered '+skills.length+' source-backed directory entries.');
