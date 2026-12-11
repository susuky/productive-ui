import { readFile, writeFile, readdir } from 'node:fs/promises';
const catalog=JSON.parse(await readFile('arena/competitors.json','utf8'));
const batch=JSON.parse(await readFile('docs/arena/v08/results.json','utf8'));
const published=[];for(const f of await readdir('docs/arena/runs')){if(!f.endsWith('.json'))continue;const run=JSON.parse(await readFile('docs/arena/runs/'+f,'utf8'));if(run.published&&run.cohort)published.push(run)}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const skills=catalog.arms.filter(a=>a.kind==='skill').sort((a,b)=>a.name.localeCompare(b.name));
const rows=skills.map(arm=>{
 const row=batch.rows.find(r=>r.arm===arm.id),trials=row?.trials||[];
 const admitted=published.filter(r=>r.arm===arm.id&&r.kind==='agent-evaluation'&&r.summary),failed=published.filter(r=>r.arm===arm.id&&!r.summary);
 const observed=trials.filter(t=>t.summary),unavailable=[...failed.filter(t=>t.status==='dependency-unavailable'),...trials.filter(t=>t.status==='dependency-unavailable')];
 const coverage=admitted.length||observed.length?'observed':unavailable.length?'dependency-unavailable':'not-evaluated';
 const evidence=admitted.length?'<a data-run="'+esc(admitted[0].id)+'" href="runs/'+esc(admitted[0].id)+'.json">'+admitted.length+' admitted '+esc(admitted[0].task)+' run'+(admitted.length===1?'':'s')+'</a><small>'+esc(admitted[0].cohort)+'</small>':observed.length?'<a data-run="'+esc(observed[0].id)+'" href="runs/'+esc(observed[0].id)+'.json">'+observed.length+' frozen queue trials</a>':unavailable.length?'<a data-attempt="'+esc(unavailable[0].id)+'" href="'+(unavailable[0].cohort?'runs/'+esc(unavailable[0].id)+'.json':'v08/results.json')+'">Service unavailable</a><small>'+unavailable.length+' attempted runs</small>':failed.length?'<a data-run="'+esc(failed[0].id)+'" href="runs/'+esc(failed[0].id)+'.json">Generation failed</a><small>No task score</small>':'<span class="coverage untested">Not evaluated</span>';
 const search=[arm.name,arm.scope,arm.focus,arm.id].join(' ').toLowerCase();
 return '<tr id="skill-'+esc(arm.id)+'" data-skill="'+esc(arm.id)+'" data-search="'+esc(search)+'" data-categories="'+esc(arm.categories.join(' '))+'" data-coverage="'+coverage+'"><th scope="row"><a href="'+esc(arm.source)+'">'+esc(arm.name)+'</a><small>'+esc(arm.edition||arm.scope)+'</small></th><td><p>'+esc(arm.focus)+'</p><details><summary>Setup and sources</summary><p>'+esc(arm.setup)+'</p>'+(arm.coverageNote?'<p>'+esc(arm.coverageNote)+'</p>':'')+'<div class="source-links">'+arm.sources.map((s,i)=>'<a href="'+esc(s)+'">Source '+(i+1)+'</a>').join(' · ')+'</div></details></td><td>'+evidence+(!admitted.length&&observed.length?'<small>4 Dec 2026 snapshots</small>':'')+'<a class="prepare-link" data-prepare="'+esc(arm.id)+'" href="?view=conditions&amp;arm='+esc(arm.id)+'">Run this arm</a></td></tr>';
}).join('\n');
const markup='<div class="directory-heading"><h2 id="skill-count" role="status">'+skills.length+' skills</h2><a href="skills.json">Directory data</a></div><table id="skills-table" class="directory-table"><thead><tr><th>Skill</th><th>Documented focus</th><th>Arena coverage</th></tr></thead><tbody>'+rows+'</tbody></table><p id="skill-empty" class="empty" hidden>No skills match these filters. <button id="clear-skills">Clear filters</button></p>';
const path='docs/arena/index.html',html=await readFile(path,'utf8');
if(!html.includes('<!-- directory:start -->'))throw new Error('Directory insertion point missing.');
const options=catalog.arms.map(arm=>'<option value="'+esc(arm.id)+'"'+(arm.id==='oil-ui'?' selected':'')+'>'+esc(arm.name)+'</option>').join('');
const updated=html.replace(/<!-- directory:start -->[\s\S]*?<!-- directory:end -->/,'<!-- directory:start -->\n'+markup+'\n<!-- directory:end -->').replace(/(<select id="prepare-arm">)[\s\S]*?(<\/select>)/,(_,open,close)=>open+options+close);
await writeFile(path,updated);
await writeFile('docs/arena/skills.json',JSON.stringify(catalog,null,2)+'\n');
console.log('Rendered '+skills.length+' source-backed directory entries.');
