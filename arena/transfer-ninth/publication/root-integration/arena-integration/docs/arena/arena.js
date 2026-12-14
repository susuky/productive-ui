const runs=window.ARENA_RESULTS||[];
const batch=window.ARENA_BATCH;
const historicalAttempts=(batch?.rows||[]).flatMap(row=>row.trials.filter(t=>!t.summary).map(t=>({...t,arm:row.arm,armName:row.name,task:'queue',kind:'unrendered-attempt',rawSource:'v08/results.json',notes:'Frozen December 4 batch; see its protocol for shared generation conditions.'}))).filter(t=>!runs.some(r=>r.id===t.id));
const reports=[...runs,...historicalAttempts];
const latestBySubmission=new Map();
for(const r of [...runs].sort((a,b)=>(a.generatedAt||'').localeCompare(b.generatedAt||'')))latestBySubmission.set(r.replayOf||r.id,r);
const comparableRuns=[...latestBySubmission.values()];
const historicalIds=new Set((batch?.rows||[]).flatMap(row=>row.trials.map(t=>t.id)));
const $=s=>document.querySelector(s);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prompts={queue:'Find a blocked release, assign its owner, save, and return to the queue.',checkin:'Find a workshop attendee, check them in and correct a mistake.',handoff:'Give several releases to one teammate and undo the handoff.',
 'seed-library':'Find Brandywine, hand out three packets and correct a mistake.',
 'studio-ledger':'Record a partial payment on the right invoice, then undo it.',
 'audio-regions':'Name a passage and return to the exact selection without changing the audio.',
 'observing-night':'Reorder an observing plan, record a result and hand off the complete night.',
 'fossil-catalog':'Compare specimens across filters, correct measurements and export the selected records.',
 'path-alternatives':'Keep two named SVG outlines, compare them and restore either for editing.',
 'seating-plan':'Seat the right guest, correct a swap and transfer the complete supper plan.',
 'night-rail':'Connect two trains across midnight and keep a usable saved journey.',
 'contrast-palette':'Compare shared colors across surfaces and export corrected results.',
 'ninth-warp':'Plan weaving stripes, check yarn stock and transfer an editable winding plan.',
 'ninth-translate':'Review unfinished translations while preserving catalogs and visitor language packs.',
 'ninth-svg':'Preview and download selectable SVG from the complete ASCIIFlow editor.',
 'eighth-cue-desk':'Call and correct a complete rehearsal sheet, undo and hand over the next cue.',
 'eighth-tool-loans':'Lend multiple physical tools, return individual copies and preserve the complete desk.',
 'eighth-sql-workspaces':'Keep named SQL drafts and continue the complete native SQLite workspace.',
 'seventh-payment-match':'Allocate exact receipt amounts, undo corrections and hand over the complete ledger.',
 'seventh-sound-regions':'Move and trim recording regions, then continue the editable session on another device.',
 'seventh-image-compare':'Compare pinned and current artwork while preserving the full miniPaint project.',
 'sixth-heat-sheet':'Seed swim heats, revise assignments and transfer the full meet.',
 'sixth-label-sheet':'Place exact labels, print the sheet and continue the editable project.',
 'sixth-graph-notes':'Annotate graph relationships while preserving native DOT and editor work.',
 'clearance-stack':'Calculate assembly clearances, compare saved revisions and transfer editable work.',
 'meter-intervals':'Read adjacent meter use, check durations and correct unusual intervals.',
 'svg-palettes':'Save named palettes in the complete SVG-Edit editor and keep native file editing.',
 'editor-versions':'Keep named Markdown versions, compare changes and restore with native Undo.',
 'curve-desk':'Fit a calibration curve, correct measurements and export precise sample results.',
 'checkin-desk':'Identify the right guest, record arrival and hand over the complete event.',
 'map-rounds':'Inspect exact venue points and continue in the original Leaflet map.',
 'kitchen-batch':'Plan meals, correct portions and continue with the complete shopping list.',
 'room-ledger':'Inspect the right room and hand over its status, notes and current position.',
 'json-notes':'Bookmark exact JSON fields, keep notes and continue in the original editor.',
 'heat-sheet':'Seed a swim meet, correct assignments and hand off the complete meet.',
 'label-sheet':'Edit the right label and keep precise positions through print and transfer.',
 'graph-notes':'Read graph relationships, annotate distinct nodes and continue in the original editor.',
 'dilution-desk':'Calculate a workshop, correct a shortage and transfer the exact recipes.',
 'ceramic-shelves':'Place ceramic pieces, correct collisions and retain the complete kiln load.',
 'markdown-workbench':'Navigate real chapters and bookmarks while preserving the original editor and exports.',
 'court-score':'Score a complete match, correct a point and hand over its history.',
 'bakery-pickup':'Record partial pickups and keep the whole day preparation counts.',
 'trail-signs':'Edit four signs and hand over a printable sheet with working QR codes.'};
const confirmation=task=>['observing-night','fossil-catalog','path-alternatives'].includes(task);
const third=task=>['seating-plan','night-rail','contrast-palette'].includes(task);
const fourth=task=>['court-score','bakery-pickup','trail-signs'].includes(task);
const transfer=task=>['dilution-desk','ceramic-shelves','markdown-workbench'].includes(task);
const secondTransfer=task=>['heat-sheet','label-sheet','graph-notes'].includes(task);
const thirdTransfer=task=>['kitchen-batch','room-ledger','json-notes'].includes(task);
const fourthTransfer=task=>['curve-desk','checkin-desk','map-rounds'].includes(task);
const matureExtension=task=>task==='editor-versions';
const fifthTransfer=task=>['clearance-stack','meter-intervals','svg-palettes'].includes(task);
const sixthTransfer=task=>['sixth-heat-sheet','sixth-label-sheet','sixth-graph-notes'].includes(task);
const seventhTransfer=task=>['seventh-payment-match','seventh-sound-regions','seventh-image-compare'].includes(task);
const eighthTransfer=task=>['eighth-cue-desk','eighth-tool-loans','eighth-sql-workspaces'].includes(task);
const ninthTransfer=task=>['ninth-warp','ninth-translate','ninth-svg'].includes(task);
const conditionedTransfer=task=>ninthTransfer(task)||eighthTransfer(task);
const domain=task=>conditionedTransfer(task)||seventhTransfer(task)||sixthTransfer(task)||fifthTransfer(task)||matureExtension(task)||fourthTransfer(task)||thirdTransfer(task)||secondTransfer(task)||transfer(task)||fourth(task)||third(task)||confirmation(task)||['seed-library','studio-ledger','audio-regions'].includes(task);
const taskLink=task=>'task-'+(Object.hasOwn(prompts,task)?task:'queue')+'.html';
function label(run){
 if(run.arm==='fixture-baseline')return 'Original fixture';
 if(run.arm==='combined'&&run.cohort===run.task+'-2026-12')return 'Frontend Design + Productive UI';
 return run.armName||[...$('#prepare-arm').options].find(o=>o.value===run.arm)?.text||run.arm;
}
const number=value=>value===null||value===undefined?'Not supplied':String(value);
const same=(a,b)=>{
 const revisions=domain(a.task)&&a.arm==='productive-ui'&&['baseline/candidate','candidate/release'].includes([a.condition,b.condition].sort().join('/'))&&a.skillRevision!==b.skillRevision;
 if(domain(a.task)&&a.repetition!==b.repetition)return false;
 if((a.arm===b.arm&&!revisions)||!a.model||!a.fixtureRevision||a.evaluatorRevision!==b.evaluatorRevision||a.task!==b.task||a.model!==b.model||a.fixtureRevision!==b.fixtureRevision||JSON.stringify(a.budget)!==JSON.stringify(b.budget))return false;
 if(a.cohort||b.cohort)return !!(a.cohort&&a.cohort===b.cohort&&a.modelSettings&&JSON.stringify(a.modelSettings)===JSON.stringify(b.modelSettings)&&a.tools?.length&&b.tools?.length&&JSON.stringify([...a.tools].sort())===JSON.stringify([...b.tools].sort())&&a.serviceMode&&a.serviceMode===b.serviceMode&&JSON.stringify(a.services||[])===JSON.stringify(b.services||[])&&a.split&&a.split===b.split);
 return historicalIds.has(a.id)&&historicalIds.has(b.id);
};
let pair=null,revealed=false,selections={},unsaved=[];
function readVotes(){
 let saved=[];
 try{saved=JSON.parse(localStorage.getItem('productive-arena-votes')||'[]')}catch{}
 return saved.concat(unsaved);
}
const reviewed=(votes,[a,b])=>votes.some(v=>(v.a===a.id&&v.b===b.id)||(v.a===b.id&&v.b===a.id));
function download(name,value){const u=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('#download').onclick=()=>download('productive-ui-arena-results.json',reports);
$('#export-votes').onclick=()=>download('productive-ui-arena-votes.json',readVotes());
function taskName(task){return [...$('#prepare-task').options].find(o=>o.value===task)?.textContent||task}
function render(run){
 if(!run){$('#run-content').innerHTML='<div class="empty"><h2>No published run</h2><a href="?view=conditions">Prepare a comparison</a></div>';const url=new URL(location.href);const labels=[['#prepare-task','task'],['#prepare-arm','arm']].map(([selector,key])=>[...$(selector).options].find(o=>o.value===url.searchParams.get(key))?.textContent).filter(Boolean);if(labels.length)$('#run-content .empty h2').textContent='No published run for '+labels.join(' · ');url.searchParams.set('view','conditions');$('#run-content .empty a').href=url.href;return}
 const outcome=run.recheck?.summary??run.summary;
 const kind=run.replayOf?'Evaluator replay':run.kind==='fixture-baseline'?'Original repair fixture':run.kind==='agent-evaluation'?'Agent evaluation':run.kind==='development-validation'?'Feedback iteration':run.kind==='unrendered-attempt'?'Unrendered attempt':run.kind;
 const shots=['desktop','mobile'].filter(k=>run.screenshots?.[k]).map(k=>'<figure><a href="'+esc(run.screenshots[k])+'"><img src="'+esc(run.screenshots[k])+'" alt="'+esc(k+' rendering for '+run.id)+'"></a><figcaption>'+esc(k==='desktop'?'1440 × 900':'390 × 640')+'</figcaption></figure>').join('');
 const phone=run.observations?.mobile?.workspace?.records;
 const reach=phone&&run.task!=='queue'&&phone.total?
  '<p class="reach">'+phone.fullyVisible+' of '+phone.total+(run.task==='checkin'?' check-in buttons':' release rows')+' fully visible and reachable on the initial phone screen.'+
  (phone.fullyWithinClip>phone.fullyVisible?' Part of a visible target missed the pointer test.':'')+'</p>':'';
 const latest=latestBySubmission.get(run.replayOf||run.id);
 const latestLink=latest&&latest.id!==run.id?'<a href="?view=results&amp;run='+esc(latest.id)+'">Latest observation · '+esc(latest.evaluatorRevision)+'</a>':'';
 const firstLink=run.replayOf?'Same first submission. '+esc(run.adapterChange||run.replayReason||'Evaluator replay')+' <a href="?view=results&amp;run='+esc(run.replayOf)+'">First observation</a>':'';
 const replay=firstLink||latestLink?'<p class="reach">'+[firstLink,latestLink].filter(Boolean).join(' · ')+'</p>':'';
 const correction=run.recheck?.reason?'<p class="reach">First result '+run.summary.passed+'/'+run.summary.total+'. '+esc(run.recheck.reason)+' <a href="'+esc(run.recheck.image)+'">See the phone screen</a></p>':'';
 const followUp=run.followUp?'<p class="reach">'+esc(run.followUp.summary)+' <a href="'+esc(run.followUp.evidence)+'">Follow-up observation</a>'+(run.followUp.correctedSource?' · <a href="'+esc(run.followUp.correctedSource)+'">Open corrected preview</a> · <a href="'+esc(run.followUp.repairEvidence)+'">Repair evidence</a>':'')+'</p>':'';
 const checks=(run.recheck?.checks||run.checks||[]).map(c=>'<tr><td class="'+(c.status==='passed'?'status-pass':c.status==='failed'?'status-fail':'')+'">'+esc(c.status)+'</td><td>'+esc(c.name)+(c.detail?'<small>'+esc(c.detail)+'</small>':'')+'</td></tr>').join('');
 const state=run.status==='dependency-unavailable'?'Service unavailable':'Generation failed';
 const verdict=run.followUp?.requiresRepair?'Needs repair':outcome?.failed?'Needs repair':outcome?.unassessed?'Partial review':'Passed';
 const method=run.method?.protocol?'https://github.com/susuky/productive-ui/blob/main/'+run.method.protocol:fifthTransfer(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/transfer-fifth/protocol.json':matureExtension(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/mature-extension/protocol.json':fourthTransfer(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/transfer-fourth/protocol.json':thirdTransfer(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/transfer-third/protocol.json':secondTransfer(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/transfer-second/protocol.json':transfer(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/transfer-cohort/REVIEW.md':fourth(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/fourth-cohort/protocol.json':third(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/third-cohort/protocol.json':confirmation(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/confirmation/protocol.json':domain(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/domain-protocol.json':historicalIds.has(run.id)?'v08/protocol.md':'protocol.md';
 const blockedPreview=run.observations?.blockedPreviews?.[0];
 const extra=domain(run.task)?['desktop','mobile','short'].map(k=>[k==='short'&&run.screenshots?.[k]?'<a href="'+esc(run.screenshots[k])+'">320 × 480</a>':'',run.activeScreenshots?.[k]?'<a href="'+esc(run.activeScreenshots[k])+'">'+({desktop:'Desktop',mobile:'Phone',short:'Short phone'})[k]+(k==='short'&&blockedPreview?' · step '+blockedPreview.step+' blocked':' after action')+'</a>':''].join('')).join(''):'';
 const reviewLinks=(run.visualVotes||[]).filter(v=>v.evidence).map(v=>'<a href="'+esc(v.evidence)+'">Anonymous review</a>').join('')+(blockedPreview?'<a href="'+esc(blockedPreview.source)+'">Blocked step details</a>':'');
 const score=outcome?'<strong>'+outcome.passed+' / '+outcome.total+'</strong><p>task checks'+(outcome.unassessed?' · '+outcome.unassessed+' unassessed':'')+'</p><span class="badge '+(outcome.failed||run.followUp?.requiresRepair?'failed':outcome.unassessed?'neutral':'')+'">'+verdict+'</span>':'<strong class="attempt-state">'+state+'</strong><p>No task score</p>';
 const previewSource=run.source||(run.candidate?.startsWith('docs/arena/candidates/')?run.candidate.slice('docs/arena/'.length)+'/index.html':'');
 const originalSource=run.editableSource||(run.publication?.preservedOriginal&&(seventhTransfer(run.task)||conditionedTransfer(run.task))?run.publication.preservedOriginal:previewSource?'https://github.com/susuky/productive-ui/'+(domain(run.task)?'tree/main/docs/arena/'+previewSource.split('/').slice(0,2).join('/'):'blob/main/docs/arena/'+previewSource):'');
 const runHeading=previewSource?'<a href="'+esc(previewSource)+'" aria-label="Open preview: '+esc(label(run))+'">'+esc(label(run))+'</a>':esc(label(run));
 $('#run-content').innerHTML='<section class="summary"><div class="main"><span class="badge neutral">'+esc(kind)+'</span><h2>'+runHeading+'</h2><div class="meta"><strong>'+esc(taskName(run.task))+'</strong><span>'+esc(run.id)+'</span><span>'+esc((run.generatedAt||run.recordedAt||run.completedAt||'').replace('T',' ').slice(0,19))+'</span><span>Repetition '+esc(run.repetition)+'</span></div></div><div class="score">'+score+'</div></section><dl class="facts"><div><dt>'+(seventhTransfer(run.task)||conditionedTransfer(run.task)?'Requested model':'Model')+'</dt><dd>'+esc(number(run.model))+'</dd></div><div><dt>Agent generation</dt><dd>'+esc(run.generation?.seconds==null?'Not timed':run.generation.seconds+' seconds')+'</dd></div><div><dt>Recorded cost</dt><dd>'+esc(run.generation?.costUSD==null?'Not supplied':'$'+run.generation.costUSD)+'</dd></div><div><dt>Visual preference</dt><dd>'+esc(outcome?((run.visualVotes||[]).length===0?'No votes in this record':run.visualVotes.length+(run.visualVotes[0]?.kind==='independent-ai-review'?' independent review':' votes')):'No rendered candidate')+'</dd></div></dl>'+replay+correction+followUp+reach+(shots?'<div class="shots">'+shots+'</div>':'')+(checks?'<details open><summary>Checks and failures</summary><table><thead><tr><th>Result</th><th>Task</th></tr></thead><tbody>'+checks+'</tbody></table></details>':'')+(run.dependency?'<details open><summary>Observed dependency outcome</summary><pre>'+esc(JSON.stringify(run.dependency,null,2))+'</pre></details>':'')+(!conditionedTransfer(run.task)&&run.interruptions?.length?'<details><summary>Generation interruptions and failures</summary><ul>'+run.interruptions.map(x=>'<li>'+esc(typeof x==='string'?x:JSON.stringify(x))+'</li>').join('')+'</ul></details>':'')+'<div class="links"><a href="'+esc(run.rawSource||run.publication?.originalReport||'runs/'+run.id+'.json')+'">Raw observations</a>'+(previewSource?'<a href="'+esc(previewSource)+'">Open isolated preview</a>':'')+(previewSource?'<a href="'+esc(originalSource)+'">Original source</a>':'')+(run.rebuildInstructions?'<a href="'+esc(run.rebuildInstructions)+'">Rebuild source</a>':'')+'<a href="'+taskLink(run.task)+'">Task prompt</a><a href="'+method+'">Evaluation method</a>'+extra+reviewLinks+'</div>';
 if(conditionedTransfer(run.task))renderHistory(run);
 renderSetup(run);
}
function renderHistory(run){
 const link=(href,text)=>href?'<a href="'+esc(href)+'">'+esc(text)+'</a>':'';
 const record=(title,value,source)=>{
  if(value==null||value===''||typeof value==='object'&&!Object.keys(value).length)return '';
  const content=typeof value==='string'?esc(value):esc(JSON.stringify(value,null,2));
  return '<dt>'+esc(title)+'</dt><dd><pre>'+content+'</pre>'+link(source,'Source')+'</dd>';
 };
 const panel=(title,html)=>{
  if(html)$('#run-content').insertAdjacentHTML('beforeend','<details class="run-history"><summary>'+title+'</summary><dl>'+html+'</dl></details>');
 };
 const notes=run.generationNotes;
 panel('Build notes',Object.entries(notes?.fields||{}).map(([name,value])=>record(name,value,notes.source)).join('')+
  record('Interruptions',run.interruptions,run.runNotes)+record('Interventions',run.interventions,run.runNotes)+record('Verification after submission',run.timing?.postSubmissionObservation,run.timing?.postSubmissionSource));
 const reviews=(run.observations?.reviewHistory||[]).map(r=>record(r.scope+' · '+r.field,r.value,r.source)).join('');
 panel('Review history',reviews+(run.checks||[]).map(c=>record(c.key,c.reviewHistory,c.source)).join(''));
 panel('Preview history',(run.observations?.previewHistory||[]).map(h=>{
  const links=[link(h.source,'First attempt'),link(h.firstBlocked,'First blockage'),link(h.reviewedSource,'Reviewed attempt')];
  return '<dt>'+esc(h.viewport.join(' × '))+'</dt><dd>'+esc(h.note)+'<p>'+links.filter(Boolean).join(' · ')+'</p>'+
   h.previews.map(p=>'<p>'+esc(p.state)+' · step '+esc(p.step)+' · first attempt '+esc(p.firstStatus)+'<br>'+
    [link(p.firstImage,'First image'),link(p.reviewedImage,'Reviewed image'),link(p.published,'Published preview')].filter(Boolean).join(' · ')+'</p>').join('')+'</dd>';
 }).join(''));
}
function renderSetup(run){
 const panel=document.createElement('details');panel.className='run-setup';
 const tools=run.tools?.length?run.tools.join(', '):historicalIds.has(run.id)?'Shared WebCodex/browser setup in frozen protocol':'Not recorded';
 const budget=run.budget?.seconds==null?'Not supplied':run.budget.seconds+' seconds; '+(run.budget.enforced?'enforced limit':'requested target, not enforced');
 const fields=[['Cohort',run.cohort||(historicalIds.has(run.id)?'Frozen queue · 4 Dec 2026':'Legacy run')],['Task split',run.split||(run.task==='queue'?'Public practice fixture':'Not recorded')],['Skill revision',run.skillRevision??'None recorded'],['Fixture revision',run.fixtureRevision??'Not supplied'],['Evaluator',run.recheck?.evaluatorRevision??run.evaluatorRevision??'No evaluation'],['Tools',tools],[conditionedTransfer(run.task)?'Requested model settings':'Model settings',run.modelSettings||(historicalIds.has(run.id)?'Host defaults; no override':'Not supplied')],['Service mode',run.serviceMode||(run.dependency?'Service required; unavailable':historicalIds.has(run.id)?'Local generation and browser checks':'Not supplied')],['Services',run.services?.length?run.services.map(s=>typeof s==='string'?s:JSON.stringify(s)).join('; '):run.dependency?'See observed dependency outcome':'None recorded'],['Implementation budget',budget],['Token budget',number(run.budget?.tokens)]];
 if(run.timing||run.builderObservedWorkingSeconds!=null||((confirmation(run.task)||third(run.task)||fourth(run.task))&&(run.elapsedSeconds!=null||(run.startedAt&&run.finishedAt)))){
  const t=run.timing||run;
  let seconds=t.builderObservedWorkingSeconds??t.observedSeconds??t.workingSeconds;
  if((confirmation(run.task)||third(run.task)||fourth(run.task))&&seconds==null){
   seconds=run.elapsedSeconds??(run.startedAt&&run.finishedAt?(Date.parse(run.finishedAt)-Date.parse(run.startedAt))/1000:null);
  }
  let interval='No reported duration.';
  if(seconds!=null)interval=seconds+' seconds.';
  else if(t.parentObservedUpperBoundSeconds!=null)interval='Upper bound of '+t.parentObservedUpperBoundSeconds+' seconds.';
  else if(t.builderFirstReadUtc&&t.builderLastCheckUtc)interval='First read to last check, '+t.builderFirstReadUtc+'–'+t.builderLastCheckUtc+' UTC.';
  fields.push(['Observed work interval',[interval,[t.method,t.measurementMethod,t.scope].find(value=>typeof value==='string')].filter(Boolean).join(' ')]);
 }
 if(run.metadataNote)fields.push(['Metadata correction',run.metadataNote]);
 if(domain(run.task)&&run.generation?.totalTokens==null)fields.push(['Tokens used','Not supplied']);
 if(run.generation?.totalTokens)fields.push(['Tokens used',run.generation.totalTokens.toLocaleString('en-US')]);
 panel.innerHTML='<summary>Run conditions and provenance</summary><dl>'+fields.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(typeof v==='object'?JSON.stringify(v):v)+'</dd>').join('')+'</dl>'+(run.notes?'<p>'+esc(run.notes)+'</p>':'')+(run.runNotes?'<a href="'+esc(run.runNotes)+'">Generation notes</a>':'')+(run.skillSource?' <a href="'+esc(run.skillSource)+'">Skill input</a>':'');
 $('#run-content').append(panel);
}
$('#run-select').innerHTML=reports.map((r,i)=>'<option value="'+i+'">'+esc(r.id+' · '+label(r))+'</option>').join('');
$('#run-select').disabled=reports.length===0;
$('#run-count').textContent=runs.filter(r=>r.summary).length+' rendered evaluations · '+reports.filter(r=>!r.summary).length+' unrendered attempts';
const runArm=run=>run.arm==='fixture-baseline'?'no-skill':run.arm.startsWith('productive-ui-')?'productive-ui':run.arm;
const skill=$('#prepare-arm'),releaseOption=skill.querySelector('[value="productive-ui"]');
const candidateOption=new Option('Productive UI · candidate','productive-ui-candidate');
function setSkill(task,arm,condition){
 const frozen=conditionedTransfer(task);
 releaseOption.textContent=frozen?'Productive UI · release':'Productive UI';
 if(frozen)releaseOption.after(candidateOption);else candidateOption.remove();
 const selected=frozen&&arm==='productive-ui'&&condition==='candidate'?candidateOption.value:arm;
 if([...skill.options].some(o=>o.value===selected))skill.value=selected;
}
function matchingRun(task,arm,condition,repetition){
 if(conditionedTransfer(task)){
  const version=arm==='productive-ui'?(condition==='candidate'?'candidate':'release'):arm;
  return reports.findIndex(r=>r.task===task&&r.arm===arm&&r.condition===version&&r.repetition===(repetition||1));
 }
 const exact=reports.findIndex(run=>run.task===task&&run.arm===arm);
 return exact<0?reports.findIndex(run=>run.task===task&&runArm(run)===arm):exact;
}
function selectRun(index,show=true){
 const run=reports[index];if(!run){$('#run-select').selectedIndex=-1;render(null);return}
 $('#run-select').value=String(index);render(run);
 if(show){
  const arm=runArm(run);
  setTask(run.task,arm,run.condition);
  const url=new URL(location.href);
  url.searchParams.set('run',run.id);url.searchParams.set('task',run.task);url.searchParams.set('arm',arm);
  if(conditionedTransfer(run.task)&&run.condition)url.searchParams.set('condition',run.condition);else url.searchParams.delete('condition');
  url.searchParams.set('view','results');history.replaceState(null,'',url)}
 if(show)setView('results',false);
}
$('#run-select').onchange=e=>selectRun(Number(e.target.value));
const params=new URLSearchParams(location.search);
const linkedRun=reports.find(r=>r.id===params.get('run'));
const initial=linkedRun?reports.indexOf(linkedRun):params.has('task')||params.has('arm')?matchingRun(params.get('task')||'queue',params.get('arm')||'no-skill',params.get('condition')):reports.findIndex(r=>r.id==='queue-v08-no-skill-1');
if(reports.length)selectRun(initial,false);else render(null);
if(batch){
 $('#batch-results').innerHTML='<div class="batch-heading"><h2>Queue repair · 4 Dec 2026</h2><a href="v08/results.json">All original attempts</a></div><table class="batch-table"><thead><tr><th>Skill</th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th></tr></thead><tbody>'+batch.rows.map(row=>'<tr><th scope="row">'+esc(row.name)+'</th>'+row.trials.map(t=>'<td>'+(t.summary?'<a href="runs/'+esc(t.id)+'.json" data-run="'+esc(t.id)+'">'+t.summary.passed+'/'+t.summary.total+'</a>':'<a class="trial-status" href="v08/results.json" data-attempt="'+esc(t.id)+'">Unavailable</a>')+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="batch-note">Frozen skill inputs · 11 task checks per trial · queue-v1.4.5. <a href="v08/starting-point/">Starting app</a> · <a href="v08/protocol.md">Conditions and preserved earlier evaluations</a>. Current source versions are listed in Skills.</p>';
}
const resultToolbar=$('#run-select').closest('.results-toolbar'),resultContent=$('#run-content'),resultHome=document.createComment('result position');resultToolbar.before(resultHome);
const views={skills:'#skills',results:'#results',blind:'#blind',conditions:'#conditions'};
const buttons={skills:'#skills-tab',results:'#runs-tab',blind:'#blind-tab',conditions:'#conditions-tab'};
function setView(view,update=true){
 const fromWork=!$('#conditions').hidden||!$('#blind').hidden;
 const previousURL=new URL(location.href);
 if(update&&view==='results'&&fromWork&&!['run','task','arm'].some(key=>previousURL.searchParams.has(key)))prepareCommand();
 if(!views[view])view='skills';
 for(const [name,selector]of Object.entries(views)){$(selector).hidden=name!==view;$(buttons[name]).setAttribute('aria-pressed',String(name===view))}
 $('.skip').href=views[view];
 if(update){
  const url=new URL(location.href);url.searchParams.set('view',view);
  if(view!=='blind')clearBlindOptions(url);
  history.replaceState(null,'',url);
 }
 if(view==='blind'){if(!pair)newPair(true);else saveBlindOptions()}
 $('.intro').hidden=view!=='skills';
 const url=new URL(location.href),chosen=fromWork||['run','task','arm'].some(key=>url.searchParams.has(key));
 if(view==='results'){
  if(chosen)$('#results').prepend(resultToolbar,resultContent);else resultHome.after(resultToolbar,resultContent);
  if(chosen)requestAnimationFrame(()=>{$('#run-select').focus({preventScroll:true});resultToolbar.scrollIntoView({block:'start'});});
 }
 if(view==='conditions')requestAnimationFrame(()=>{$('#prepare-task').focus({preventScroll:true});$('#conditions').scrollIntoView({block:'start'});});
}
for(const [view,selector]of Object.entries(buttons))$(selector).onclick=()=>setView(view);
// Store the clicked link on this history entry, including duplicate preview URLs.
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]'),section=link?.closest('#run-content,#conditions,#task-results,#results');
 if(section&&!link.dataset.run&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&
   (link.href.includes('eighth')||link.href.includes('ninth')||conditionedTransfer($('#prepare-task').value))){
  history.replaceState({origin:section.id,link:[...section.querySelectorAll('a')].indexOf(link)},'');
 }
 const target=e.target.closest('[data-run],[data-attempt],[data-arm],[data-prepare]');if(!target)return;
 if(target.dataset.prepare){e.preventDefault();$('#prepare-arm').value=target.dataset.prepare;prepareCommand();setView('conditions');$('#prepare-arm').focus();return}
 const id=target.dataset.run||target.dataset.attempt||reports.find(r=>r.arm===target.dataset.arm)?.id;
 const index=reports.findIndex(r=>r.id===id);if(index<0)return;
 e.preventDefault();selectRun(index);$('#run-select').focus();$('#run-select').scrollIntoView({block:'start'});
});
window.addEventListener('pageshow',()=>{
 const origin=history.state?.origin;
 if(!origin)return;
 const target=document.getElementById(origin)?.querySelectorAll('a')[history.state.link];
 history.replaceState(null,'');
 if(target)requestAnimationFrame(()=>{
  const details=target.closest('details');if(details)details.open=true;
  target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
 });
});
function filterSkills(){
 const query=$('#skill-search').value.trim().toLowerCase(),focus=$('#skill-focus').value,coverage=$('#skill-coverage').value;
 let count=0;document.querySelectorAll('[data-skill]').forEach(row=>{row.hidden=!(row.dataset.search.includes(query)&&(focus==='all'||row.dataset.categories.split(' ').includes(focus))&&(coverage==='all'||row.dataset.coverage===coverage));if(!row.hidden)count++});
 $('#skill-count').textContent=count+' '+(count===1?'skill':'skills');$('#skill-empty').hidden=count>0;
 const url=new URL(location.href);for(const [key,value]of [['q',query],['focus',focus],['coverage',coverage]]){if(value&&(key==='q'||value!=='all'))url.searchParams.set(key,value);else url.searchParams.delete(key)}history.replaceState(history.state,'',url);
}
$('#skill-search').value ||= params.get('q')||'';
for(const [id,key]of [['skill-focus','focus'],['skill-coverage','coverage']])if($('#'+id).value==='all'&&[...$('#'+id).options].some(o=>o.value===params.get(key)))$('#'+id).value=params.get(key);
$('#skill-search').oninput=filterSkills;$('#skill-focus').onchange=filterSkills;$('#skill-coverage').onchange=filterSkills;
$('#clear-skills').onclick=()=>{$('#skill-search').value='';$('#skill-focus').value='all';$('#skill-coverage').value='all';filterSkills();$('#skill-search').focus()};
filterSkills();
function prepareCommand(update=true){
 const task=$('#prepare-task').value,arm=skill.value===candidateOption.value?'productive-ui':skill.value;
 const version=skill.value===candidateOption.value?'candidate':'release';
 const condition=conditionedTransfer(task)&&['productive-ui','no-skill','oil-ui'].includes(arm)?(arm==='productive-ui'?version:arm):null;
 const id=arm+(condition&&condition!==arm?'-'+condition:'')+'-'+task+'-1';
 $('#prepare-prompt').href=taskLink(task);
 $('#prepare-command').textContent='node scripts/arena-run.mjs prepare --task '+task+' --arm '+arm+' --id '+id+' --cohort '+task+'-local'+(condition?' --condition '+condition:'');
 $('#evaluate-command').textContent=ninthTransfer(task)?'cat arena/transfer-ninth/judging/'+task.slice(6)+'/REVIEW.md':eighthTransfer(task)?'cat arena/transfer-eighth/judging/'+task.slice(7)+'/REVIEW.md':seventhTransfer(task)?'cat arena/transfer-seventh/judging/'+task.slice(8)+'/REVIEW.md':sixthTransfer(task)?'cat arena/transfer-sixth/judging/'+task.slice(6)+'/REVIEW.md':fifthTransfer(task)?'cat arena/transfer-fifth/judging/'+task+'/REVIEW.md':matureExtension(task)?'cat arena/mature-extension/judging/'+task+'/REVIEW.md':fourthTransfer(task)?'cat arena/transfer-fourth/judging/'+task+'/REVIEW.md':thirdTransfer(task)?'cat arena/transfer-third/judging/'+task+'/REVIEW.md':secondTransfer(task)?'cat arena/transfer-second/judging/'+task+'/REVIEW.md':transfer(task)?'cat arena/transfer-cohort/REVIEW.md':'node scripts/arena-run.mjs evaluate --metadata .artifacts/arena/'+id+'/run.json';
 $('#copy-status').textContent='';
 if(update){
  const previous=reports[$('#run-select').value];
  const index=matchingRun(task,arm,condition,conditionedTransfer(previous?.task)?previous.repetition:1);
  const url=new URL(location.href);url.searchParams.set('arm',arm);url.searchParams.set('task',task);
  if(!conditionedTransfer(task))clearBlindOptions(url);
  if(condition)url.searchParams.set('condition',condition);else url.searchParams.delete('condition');
  if(index<0)url.searchParams.delete('run');else url.searchParams.set('run',reports[index].id);
  history.replaceState(null,'',url);
  selectRun(index,false);
 }
}
const linkedArm=linkedRun?runArm(linkedRun):params.get('arm');
function setTask(task,arm=skill.value,condition){
 if(!Object.hasOwn(prompts,task))return;
 if(arm===candidateOption.value){arm='productive-ui';condition='candidate'}
 setSkill(task,arm,condition);
 $('#prepare-task').value=$('#blind-task').value=task;
 pair=null;
 prepareCommand(false);
}
$('#prepare-arm').onchange=()=>prepareCommand();
setTask(linkedRun?.task||params.get('task')||'queue',linkedArm,linkedRun?.condition||params.get('condition'));
prepareCommand(false);
$('#blind-task').onchange=$('#prepare-task').onchange=e=>{
 setTask(e.target.value);
 prepareCommand();
 if(e.target.id==='blind-task')newPair();
};
$('#copy-prepare').onclick=async()=>{try{await navigator.clipboard.writeText($('#prepare-command').textContent);$('#copy-status').textContent='Command copied.'}catch{$('#copy-status').textContent='Select the command above and copy it.'}};
function clearBlindOptions(url){
 for(const field of ['state','viewport','pair'])url.searchParams.delete(field);
}
function saveBlindOptions(){
 if(!conditionedTransfer(pair[0].task))return;
 const url=new URL(location.href);
 url.searchParams.set('state',$('#blind-state').value);
 url.searchParams.set('viewport',$('#blind-viewport').value);
 url.searchParams.set('pair',pair.map(r=>r.id).join(','));
 history.replaceState(null,'',url);
}
function newPair(restore=false){
 $('#shuffle').disabled=$('#blind-state').disabled=$('#blind-viewport').disabled=false;
 const short=$('#blind-viewport').querySelector('[value="short"]');
 short.disabled=!domain($('#blind-task').value);
 if(short.disabled&&short.selected)$('#blind-viewport').value='mobile';
 const candidates=comparableRuns.filter(r=>r.task===$('#blind-task').value&&r.kind==='agent-evaluation'&&r.summary&&r.screenshots?.desktop&&r.screenshots?.mobile&&(!domain(r.task)||r.screenshots.short));
 const pairs=[];for(let a=0;a<candidates.length;a++)for(let b=a+1;b<candidates.length;b++)if(same(candidates[a],candidates[b]))pairs.push([candidates[a],candidates[b]]);
 const votes=readVotes();
 const unseen=pairs.filter(candidate=>!reviewed(votes,candidate));
 if(!unseen.length){
  pair=null;$('#pair').innerHTML='';$('#vote-controls').hidden=true;
  $('#shuffle').disabled=$('#blind-state').disabled=$('#blind-viewport').disabled=true;
  $('#blind-status').textContent=pairs.length?'You’ve reviewed all matching pairs.':'Blind review needs two different arms with matching task, model settings, tools, services, evaluator and budget.';
  return;
 }
 const frozen=conditionedTransfer($('#blind-task').value);
 const url=new URL(location.href);
 let linked;
 if(restore&&frozen){
  for(const field of ['state','viewport']){
   const select=$('#blind-'+field),value=url.searchParams.get(field);
   if([...select.options].some(o=>o.value===value))select.value=value;
  }
  const ids=url.searchParams.get('pair')?.split(',');
  if(ids?.length===2&&ids[0]!==ids[1]){
   linked=unseen.find(p=>p.every(r=>ids.includes(r.id)));
   if(linked&&linked[0].id!==ids[0])linked.reverse();
  }
 }
 if(linked)pair=linked;
 else{
  const choices=frozen&&pair&&unseen.length>1?unseen.filter(p=>!p.every(r=>pair.includes(r))):unseen;
  pair=choices[Math.floor(Math.random()*choices.length)];if(Math.random()<.5)pair.reverse();
 }
 revealed=false;$('#vote-controls').hidden=false;
 renderPair();
}
function lockVoting(locked){
 document.querySelectorAll('#vote-controls fieldset').forEach(field=>field.disabled=locked);
}
function renderPair(){
 if(!pair)return;const viewport=$('#blind-viewport').value;
 lockVoting(true);
 selections={};$('#reveal').disabled=true;document.querySelectorAll('[data-vote]').forEach(b=>b.setAttribute('aria-pressed','false'));
 const active=pair.every(r=>r.task==='queue'||r.activeScreenshots?.[viewport]);
 $('#blind-state').querySelector('[value="active"]').disabled=!active;
 if(!active)$('#blind-state').value='entry';
 saveBlindOptions();
 const blocked=r=>viewport==='short'&&$('#blind-state').value==='active'&&r.observations?.blockedPreviews?.[0];
 const shot=r=>$('#blind-state').value==='entry'?(window.ARENA_ENTRIES||[]).find(x=>x.id===r.id)?.views.find(x=>x.name===viewport)?.image||r.screenshots[viewport]:r.activeScreenshots?.[viewport]||r.screenshots[viewport];
 $('#pair').innerHTML='<div class="pair '+(viewport==='short'?'mobile':viewport)+'">'+pair.map((r,i)=>'<figure><figcaption>'+['A','B'][i]+(blocked(r)?' · step '+blocked(r).step+' blocked':'')+'</figcaption><img src="'+esc(shot(r))+'" alt="Candidate '+['A','B'][i]+' '+viewport+' interface"></figure>').join('')+'</div>';
 if(revealed)return;
 const images=[...document.querySelectorAll('#pair img')];
 $('#blind-status').textContent='Loading both previews…';
 function checkPreviews(){
  if(!images[0].isConnected||revealed)return;
  if(images.some(img=>img.complete&&!img.naturalWidth)){
   $('#blind-status').textContent='Preview unavailable. Choose New pair to try again.';
  }else if(images.every(img=>img.naturalWidth>0&&img.complete)){
   $('#blind-status').textContent=prompts[pair[0].task];
   lockVoting(false);
  }
 }
 for(const img of images)img.onload=img.onerror=checkPreviews;
 checkPreviews();
}
$('#blind-viewport').onchange=renderPair;
$('#blind-state').onchange=renderPair;
$('#shuffle').onclick=()=>newPair();
document.querySelectorAll('[data-vote]').forEach(button=>button.onclick=()=>{selections[button.dataset.vote]=button.dataset.choice;document.querySelectorAll('[data-vote="'+button.dataset.vote+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));$('#reveal').disabled=!(selections.task&&selections.craft)});
$('#reveal').onclick=()=>{
 if(!pair||!selections.task||!selections.craft)return;
 revealed=true;lockVoting(true);
 const votes=readVotes();
 let status='Already reviewed in another tab.';
 if(!reviewed(votes,pair)){
  const vote={task:pair[0].task,cohort:pair[0].cohort||'queue-v08-2026-12-04',viewport:$('#blind-viewport').value,state:$('#blind-state').value,a:pair[0].id,b:pair[1].id,taskPreference:selections.task,visualPreference:selections.craft,createdAt:new Date().toISOString()};
  try{
   localStorage.setItem('productive-arena-votes',JSON.stringify([...votes,vote]));
   unsaved=[];status='Vote saved in this browser.';
  }catch{
   unsaved.push(vote);status='Vote ready to export for this session.';
  }
 }
 $('#blind-status').textContent='A: '+label(pair[0])+' ('+pair[0].id+', '+pair[0].summary.passed+'/'+pair[0].summary.total+' task checks). B: '+label(pair[1])+' ('+pair[1].id+', '+pair[1].summary.passed+'/'+pair[1].summary.total+' task checks). '+status;
 $('#reveal').disabled=true;
 $('#shuffle').focus();
};
setView(params.get('view')||(params.has('run')?'results':'skills'),false);
