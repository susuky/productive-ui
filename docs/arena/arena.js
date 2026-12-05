const runs=window.ARENA_RESULTS||[];
const $=s=>document.querySelector(s);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=run=>run.arm==='fixture-baseline'?'Original fixture':run.arm;
const number=value=>value===null||value===undefined?'Not supplied':String(value);
const same=(a,b)=>a.evaluatorRevision===b.evaluatorRevision&&a.model&&a.fixtureRevision&&a.task===b.task&&a.model===b.model&&JSON.stringify(a.budget)===JSON.stringify(b.budget)&&a.fixtureRevision===b.fixtureRevision;
let pair=null,selections={},votes=[];
try{votes=JSON.parse(localStorage.getItem('productive-arena-votes')||'[]')}catch{}
function download(name,value){const u=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('#download').onclick=()=>download('productive-ui-arena-results.json',runs);
$('#export-votes').onclick=()=>download('productive-ui-arena-votes.json',votes);
function render(run){
 if(!run){$('#run-content').innerHTML='<div class="empty"><h2>Run the first candidate</h2><p>Copy the queue fixture, let your agent improve it, then evaluate the delivered files.</p><pre>node scripts/arena-evaluate.mjs --candidate PATH --id first-run --arm productive-ui --publish</pre></div>';return}
 const passed=run.summary.failed===0;
 const kind=run.kind==='fixture-baseline'?'Authored repair challenge':run.kind==='agent-evaluation'?'Agent evaluation':run.kind==='development-validation'?'Feedback iteration':run.kind;
 const shots=['desktop','mobile'].filter(k=>run.screenshots?.[k]).map(k=>'<figure><a href="'+esc(run.screenshots[k])+'"><img src="'+esc(run.screenshots[k])+'" alt="'+esc(k+' rendering for '+run.id)+'"></a><figcaption>'+esc(k==='desktop'?'1440 × 900':'390 × 640')+'</figcaption></figure>').join('');
 const checks=run.checks.map(c=>'<tr><td class="'+(c.status==='passed'?'status-pass':'status-fail')+'">'+esc(c.status)+'</td><td>'+esc(c.name)+(c.detail?'<small>'+esc(c.detail)+'</small>':'')+'</td></tr>').join('');
 const readable=Object.values(run.observations||{}).flatMap(x=>x.contrastFailures||[]).length;
 $('#run-content').innerHTML='<section class="summary"><div class="main"><span class="badge neutral">'+esc(kind)+'</span><h2>'+esc(label(run))+'</h2><div class="meta"><span>'+esc(run.id)+'</span><span>'+esc(run.generatedAt?.replace('T',' ').slice(0,19))+' UTC</span><span>Repetition '+esc(run.repetition)+'</span></div></div><div class="score"><strong>'+run.summary.passed+' / '+run.summary.total+'</strong><p>task checks</p><span class="badge '+(passed?'':'failed')+'">'+(passed?'Passed':'Needs repair')+'</span></div></section><dl class="facts"><div><dt>Model</dt><dd>'+esc(number(run.model))+'</dd></div><div><dt>Agent generation</dt><dd>'+esc(run.generation?.seconds==null?'Not timed':run.generation.seconds+' seconds')+'</dd></div><div><dt>Token cost</dt><dd>'+esc(run.generation?.costUSD==null?'Not supplied':'$'+run.generation.costUSD)+'</dd></div><div><dt>Visual preference</dt><dd>'+esc((run.visualVotes||[]).length===0?'Awaiting blind review':run.visualVotes.length+' votes')+'</dd></div></dl><div class="shots">'+shots+'</div><details open><summary>Checks and failures</summary><table><thead><tr><th>Result</th><th>Task</th></tr></thead><tbody>'+checks+'</tbody></table></details><div class="links"><a href="runs/'+esc(run.id)+'.json">Raw observations</a>'+(run.source?'<a href="'+esc(run.source)+'">Candidate files</a>':'')+'<a href="task.md">Task prompt</a><a href="protocol.md">Evaluation method</a></div>';
}
function renderSetup(run){
 const panel=document.createElement('details');panel.className='run-setup';
 panel.innerHTML='<summary>Run setup and provenance</summary><dl><dt>Skill revision</dt><dd>'+esc(run.skillRevision??'None')+'</dd><dt>Fixture revision</dt><dd>'+esc(run.fixtureRevision??'Not supplied')+'</dd><dt>Evaluator</dt><dd>'+esc(run.evaluatorRevision??'Not supplied')+'</dd><dt>Implementation budget</dt><dd>'+esc(run.budget?.seconds==null?'Not supplied':run.budget.seconds+' seconds, requested target')+'</dd></dl><p>'+esc(run.notes||'')+'</p>'+(run.runNotes?'<a href="'+esc(run.runNotes)+'">Generation notes</a>':'')+(run.skillSource?' · <a href="'+esc(run.skillSource)+'">Skill input</a>':'');
 $('#run-content').append(panel);
}
const renderRun=render;
render=function(run){renderRun(run);if(run)renderSetup(run)};
$('#run-select').innerHTML=runs.map((r,i)=>'<option value="'+i+'">'+esc(label(r)+' · '+r.id)+'</option>').join('');
$('#run-select').disabled=runs.length===0;
$('#run-count').textContent=runs.length+' published '+(runs.length===1?'run':'runs');
function selectRun(index){$('#run-select').value=String(index);render(runs[index]);const url=new URL(location.href);url.searchParams.set('run',runs[index].id);history.replaceState(null,'',url)}
$('#run-select').onchange=e=>selectRun(Number(e.target.value));
const requested=new URLSearchParams(location.search).get('run');
const initial=Math.max(0,runs.findIndex(r=>r.id===(requested||'queue-v08-productive-ui-1')));
if(runs.length)selectRun(initial);else render(null);
const batch=window.ARENA_BATCH;
if(batch){$('#batch-results').innerHTML='<div class="batch-heading"><h2>Fresh trials</h2><a href="v08/results.json">All observations</a></div><table class="batch-table"><thead><tr><th>Skill</th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th></tr></thead><tbody>'+batch.rows.map(row=>'<tr><th scope="row">'+esc(row.name)+'</th>'+row.trials.map(t=>'<td>'+(t.summary?'<a href="runs/'+esc(t.id)+'.json" data-run="'+esc(t.id)+'">'+t.summary.passed+'/'+t.summary.total+'</a>':t.status==='dependency-unavailable'?'<abbr title="Required Stitch MCP service unavailable">MCP</abbr>':'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="batch-note">11 task checks per trial. First-look judgments are recorded separately. <a href="v08/starting-point/">Shared starting app</a> · <a href="v08/protocol.md">Conditions and preserved pilot results</a></p>';$('#batch-results').querySelectorAll('[data-run]').forEach(a=>a.onclick=e=>{e.preventDefault();const index=runs.findIndex(r=>r.id===a.dataset.run);if(index>=0){selectRun(index);$('#run-select').focus();$('#run-select').scrollIntoView({block:'start',behavior:'smooth'})}})}
function tab(blind){$('#results').hidden=blind;$('#blind').hidden=!blind;$('#runs-tab').setAttribute('aria-pressed',String(!blind));$('#blind-tab').setAttribute('aria-pressed',String(blind));if(blind&&!pair)newPair()}
$('#runs-tab').onclick=()=>tab(false);$('#blind-tab').onclick=()=>tab(true);
function newPair(){
 const available=runs.filter(r=>r.kind==='agent-evaluation'&&r.screenshots?.desktop&&r.screenshots?.mobile);
 const recent=available.filter(r=>r.id.startsWith('queue-v08-'));const candidates=recent.length>1?recent:available;
 const pairs=[];for(let a=0;a<candidates.length;a++)for(let b=a+1;b<candidates.length;b++)if(same(candidates[a],candidates[b]))pairs.push([candidates[a],candidates[b]]);
 selections={};$('#reveal').disabled=true;document.querySelectorAll('[data-vote]').forEach(b=>b.setAttribute('aria-pressed','false'));
 if(!pairs.length){pair=null;$('#pair').innerHTML='';$('#vote-controls').hidden=true;$('#blind-status').textContent='Blind review opens when two completed agent runs share the same task, model, evaluator and budget.';return}
 pair=pairs[Math.floor(Math.random()*pairs.length)];if(Math.random()<.5)pair.reverse();
 renderPair();
 $('#vote-controls').hidden=false;$('#blind-status').textContent='Task: find a blocked release, assign its owner, save, and return to the queue.';
}
function renderPair(){
 if(!pair)return;
 const viewport=$('#blind-viewport').value;
 const shot=r=>$('#blind-state').value==='entry'?(window.ARENA_ENTRIES||[]).find(x=>x.id===r.id)?.views.find(x=>x.name===viewport)?.image||r.screenshots[viewport]:r.screenshots[viewport];
 $('#pair').innerHTML='<div class="pair '+viewport+'">'+pair.map((r,i)=>'<figure><figcaption>'+['A','B'][i]+'</figcaption><img src="'+esc(shot(r))+'" alt="Candidate '+['A','B'][i]+' '+viewport+' interface"></figure>').join('')+'</div>';
}
$('#blind-viewport').onchange=renderPair;$('#blind-state').onchange=renderPair;
$('#shuffle').onclick=newPair;
document.querySelectorAll('[data-vote]').forEach(button=>button.onclick=()=>{selections[button.dataset.vote]=button.dataset.choice;document.querySelectorAll('[data-vote="'+button.dataset.vote+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));$('#reveal').disabled=!(selections.task&&selections.craft)});
$('#reveal').onclick=()=>{if(!pair||!selections.task||!selections.craft)return;votes.push({task:'queue',viewport:$('#blind-viewport').value,state:$('#blind-state').value,a:pair[0].id,b:pair[1].id,taskPreference:selections.task,visualPreference:selections.craft,createdAt:new Date().toISOString()});let stored=true;try{localStorage.setItem('productive-arena-votes',JSON.stringify(votes))}catch{stored=false}$('#blind-status').textContent='A: '+label(pair[0])+' ('+pair[0].id+', '+pair[0].summary.passed+'/'+pair[0].summary.total+' task checks). B: '+label(pair[1])+' ('+pair[1].id+', '+pair[1].summary.passed+'/'+pair[1].summary.total+' task checks). '+(stored?'Vote saved in this browser.':'Vote ready to export for this session.');$('#reveal').disabled=true};
