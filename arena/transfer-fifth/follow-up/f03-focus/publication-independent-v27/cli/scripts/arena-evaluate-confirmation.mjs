import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,cp,readdir} from 'node:fs/promises';
import {resolve,join,extname,relative,dirname,sep,basename} from 'node:path';
import {chromium} from 'playwright';

const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
  '.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg',
  '.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.ico':'image/x-icon','.wasm':'application/wasm'};
const readJSON=async path=>JSON.parse(await readFile(path,'utf8'));
const noteError=e=>e.message.replace(/\u001b\[[0-9;]*m/g,'').slice(0,620);
const settle=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const clean=s=>s.replace(/\s+/g,' ').trim();
const unknown=why=>{throw new Error(why)};
const names=['desktop','mobile','short'];
const appEntry='upstream/dist/svg-path-editor/browser/index.html';

export async function evaluateDomain(run,{root,out,published=false,publishSource=false}){
  const {task,id}=run, directory=join(root,'arena/confirmation'),fixture=join(directory,task);
  const protocol=await readJSON(join(directory,'protocol.json')), candidate=resolve(root,run.candidate);
  const entry=run.entry||(task==='path-alternatives'?appEntry:'index.html');
  const views=Object.fromEntries(names.map((name,i)=>[name,protocol.visual.viewports[i]]));
  const obs={actions:[],downloads:[],workflows:[],infrastructure:[]};
  const report={kind:'agent-evaluation',prompt:'arena/confirmation/'+task+'/TASK.md',...run,entry,
    formatVersion:1,evaluatorRevision:task+'-'+({'fossil-catalog':'v9','path-alternatives':'v9'}[task]||'v7'),generatedAt:new Date().toISOString(),published,
    environment:{channel:'chrome',browser:null,deviceScaleFactor:1,reducedMotion:'reduce'},
    method:{...views,entry,protocol:'arena/confirmation/protocol.json',states:protocol.visual.states,
      initial:protocol.visual.initial,active:protocol.visual.active[task],
      interaction:'Chrome, isolated browser contexts, local assets. Native controls, keyboard traversal, touch, downloaded files and reopened data. The upgrade starts with a real edit in the supplied catalog on the same origin.'},
    generation:{seconds:null,inputTokens:null,outputTokens:null,totalTokens:null,costUSD:null,...run.generation},
    checks:protocol.tasks[task].map(([key,name])=>({key,name,status:'unassessed',detail:'No observation.'})),
    observations:obs,screenshots:{},activeScreenshots:{},visualVotes:[],consoleErrors:[]};
  const server=createServer(async(req,res)=>{
    try{
      const url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const starter=url.startsWith('/_starter/'), base=starter?fixture:join(candidate,dirname(entry));
      const file=resolve(base,'.'+(starter?url.slice(9):url)), local=relative(base,file);
      if(local==='..'||local.startsWith('..'+sep)){res.writeHead(403);res.end();return}
      res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');
      res.end(await readFile(file));
    }catch{res.writeHead(404);res.end()}
  });
  let browser,origin;
  const check=async(key,fn,ui)=>{
    const item=report.checks.find(c=>c.key===key),start=performance.now();
    if(!item)throw new Error('Unknown protocol outcome '+key);
    try{await fn();item.status='passed';delete item.detail}
    catch(error){
      item.status=error instanceof assert.AssertionError?'failed':'unassessed';
      item.detail=noteError(error);
      if(ui)await evidence(ui,key);
    }
    item.seconds=+((performance.now()-start)/1000).toFixed(3);
    return item.status==='passed';
  };
  async function session(view,fn,{keyboard=false,starter=false}={}){
    const context=await browser.newContext({viewport:views[view],reducedMotion:'reduce',deviceScaleFactor:1,
      hasTouch:view!=='desktop',acceptDownloads:true});
    try{
      await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
      const p=await context.newPage();
      p.setDefaultTimeout(2100);
      p.setDefaultNavigationTimeout(12000);
      const ui={p,view,mode:keyboard?'keyboard':view==='desktop'?'mouse':'touch',obs,out,id,report,url:origin+'/'+basename(entry)};
      p.on('pageerror',e=>{if(report.consoleErrors.length<8)report.consoleErrors.push(noteError(e))});
      p.on('dialog',async dialog=>{
        const accept=dialog.type()==='prompt'?ui.prompt!==undefined:ui.decline!==true;
        obs.actions.push({dialog:dialog.message(),answer:accept?ui.prompt??'accept':'dismiss'});
        if(accept)await dialog.accept(ui.prompt);else await dialog.dismiss();
        ui.prompted=dialog.type()==='prompt';
      });
      await p.goto(starter?origin+'/_starter/index.html':ui.url);
      await ready(ui);
      try{return await fn(ui)}catch(error){await evidence(ui,'workflow');throw error}
    }finally{await context.close()}
  }
  async function workflow(view,fn,options){
    try{return await session(view,fn,options)}
    catch(error){obs.workflows.push({view,stage:options?.stage||'task',status:error instanceof assert.AssertionError?'failed':'unassessed',detail:noteError(error)})}
  }
  try{
    await mkdir(join(out,'images'),{recursive:true});
    await mkdir(join(out,'downloads'),{recursive:true});
    await new Promise((done,fail)=>server.once('error',fail).listen(0,'127.0.0.1',done));
    origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-dev-shm-usage']});
    report.environment.browser=browser.version();
    if('Google Chrome '+browser.version()!==protocol.runtime.primary)
      unknown('Expected '+protocol.runtime.primary+', got '+browser.version());
    await ({'observing-night':evaluateNight,'fossil-catalog':evaluateFossils,'path-alternatives':evaluatePaths})[task](
      {check,session,workflow,fixture,report,obs});
  }catch(error){obs.infrastructure.push(noteError(error))}
  finally{
    try{await browser?.close()}finally{if(server.listening)await new Promise(done=>server.close(done))}
  }
  if(publishSource){
    const destination='candidates/'+id,dir=join(out,destination);
    await mkdir(dirname(dir),{recursive:true});
    await cp(candidate,dir,{recursive:true,filter:path=>!relative(candidate,path).split(sep).some(x=>x==='node_modules'||x.startsWith('.'))});
    report.sourceFiles=(await readdir(dir,{recursive:true,withFileTypes:true})).filter(d=>d.isFile())
      .map(d=>relative(dir,join(d.parentPath??d.path,d.name))).sort();
    if(report.sourceFiles.includes(entry))report.source=destination+'/'+entry;
  }
  const blocked=report.checks.find(c=>c.detail&&c.detail!=='No observation.');
  for(const row of report.checks)if(row.detail==='No observation.')
    row.detail=obs.infrastructure[0]||obs.workflows.find(w=>w.stage==='task')?.detail||
      (blocked?'Not reached. See '+blocked.key+' — '+blocked.detail:'See observed controls.');
  const count=s=>report.checks.filter(c=>c.status===s).length;
  report.summary={passed:count('passed'),failed:count('failed'),unassessed:count('unassessed'),total:report.checks.length};
  return report;
}
export {evaluateDomain as evaluateConfirmation};

async function ready({p,report}){
  if(report.task==='path-alternatives')await p.locator('.drawings > svg, svg[app-canvas]').first().waitFor({state:'attached'});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  await settle(p);
}
async function reopen(ui){
  await ui.p.reload();
  await ready(ui);
  ui.obs.actions.push({view:ui.view,action:'Reload'});
}
const overflow=p=>p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth));
async function shot({p,out,id,view,obs,report},active=false){
  const path='images/'+id+'-'+view+(active?'-active':'')+'.png';
  await settle(p);
  await p.screenshot({path:join(out,path),animations:'disabled'});
  (active?report.activeScreenshots:report.screenshots)[view]=path;
  (obs[view]??={})[active?'activeOverflowPx':'overflowPx']=await overflow(p);
}
async function evidence({p,view,obs,mode},step){
  if(p.isClosed())return;
  const visible=await p.locator('body').ariaSnapshot({timeout:900}).catch(()=>p.locator('body').innerText().catch(()=>''));
  (obs.unresolved??=[]).push({step,view,mode,visible:visible.slice(0,2600)});
}
async function sequence(ui,check,steps){
  for(const [key,fn] of Object.entries(steps)){
    if(await check(key,fn,ui))continue;
    const failed=ui.report.checks.find(r=>r.key===key);
    for(const row of ui.report.checks){
      if(Object.hasOwn(steps,row.key)&&row.detail==='No observation.')row.detail='Stopped at '+key+'. '+failed.detail;
    }
    return false;
  }
  return true;
}
function responsive({report,obs},done){
  for(const view of names){
    const {overflowPx,activeOverflowPx}=obs[view]??{};
    if(overflowPx||activeOverflowPx)assert.fail(view+' document overflow (px): '+[overflowPx,activeOverflowPx].join(', '));
    const issue=obs.workflows.find(w=>w.view===view&&w.stage==='responsive');
    if(issue?.status==='failed')assert.fail(view+' — '+issue.detail);
    if(!report.screenshots[view]||!report.activeScreenshots[view]||!done.includes(view))
      unknown(view+' incomplete. '+(issue?.detail||'See recorded actions and unresolved controls.'));
  }
}

// Only use exposed names and rendered row context to choose an action.
const controls=(scope,re)=>['button','link','menuitem','tab','checkbox','radio','switch'].map(role=>scope.getByRole(role,{name:re}))
  .reduce((a,b)=>a.or(b)).or(scope.getByTitle(re)).filter({visible:true});
const field=(scope,re)=>['textbox','spinbutton','searchbox','combobox'].map(role=>scope.getByRole(role,{name:re}))
  .reduce((a,b)=>a.or(b)).or(scope.getByPlaceholder(re)).filter({visible:true});
const exists=async loc=>await loc.count()>0;
async function one(loc,reason){
  const n=await loc.count();
  if(n!==1)unknown(reason+' ('+n+' matches)');
  return loc.first();
}
const named=(scope,re)=>one(controls(scope,re),'Locate '+re);
const words=(scope,re)=>scope.getByText(re).filter({visible:true});
const keyPattern=id=>new RegExp('\\b'+id.replace(' ','\\s*')+'\\b','i');
async function associated(loc,id){
  const index=await loc.evaluateAll((els,id)=>{
    const canonical=s=>s.toUpperCase().replace(/\s/g,'');
    const identities=/\b(?:PF-\d+|(?:NGC|M|Notch)\s*\d+\b)/ig;
    const found=[];
    for(const [i,el] of els.entries()){
      let d=0;
      for(let ancestor=el;ancestor&&ancestor!==document.body;ancestor=ancestor.parentElement,d++){
        const label=[ancestor.getAttribute('aria-label'),ancestor.title,ancestor.innerText].join(' ');
        const ids=new Set((label.match(identities)||[]).map(canonical));
        if(!ids.size)continue;
        if(ids.size===1&&ids.has(canonical(id)))found.push([i,d]);
        break;
      }
    }
    return found.sort((a,b)=>a[1]-b[1])[0]?.[0]??-1;
  },id);
  return index<0?null:loc.nth(index);
}
async function item(ui,id,re){
  const loc=await associated(controls(ui.p,re),id);
  if(!loc)unknown('Locate '+re+' for '+id);
  return loc;
}
async function selectItem(ui,id){
  const choices=controls(ui.p,keyPattern(id));
  const selectable=await choices.evaluateAll(els=>els.flatMap((el,i)=>{
    const label=(el.getAttribute('aria-label')||el.innerText||el.title||'').trim();
    return /^(?:move\b|mark\b|undo\b|skip(?:ped)?\b|observe[ds]?\b|planned\b|return\b|back\b|up next\b|next\b|notes?\b|restore\b|remove\b|edit\b|compare\b)/i.test(label)?[]:[i];
  }));
  if(selectable.length===1)return act(ui,choices.nth(selectable[0]));
  const text=words(ui.p,keyPattern(id));
  await act(ui,await one(text,'Select '+id));
}
async function focus(ui,loc){
  const p=ui.p;
  const describe=el=>{
    const styles=[el,el.parentElement].filter(Boolean).map(node=>{
      const s=getComputedStyle(node);
      return [s.outline,s.borderColor,s.boxShadow,s.backgroundColor,s.color];
    });
    return {styles,focus:el===document.activeElement,ring:el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none'};
  };
  let before=await loc.evaluate(describe);
  if(before.focus&&!before.ring){
    await p.keyboard.press('Shift+Tab');
    before=await loc.evaluate(describe);
  }
  for(let i=0;i<160;i++){
    if(await loc.evaluate(el=>el===document.activeElement)){
      await settle(p);
      const after=await loc.evaluate(describe),name=(await loc.ariaSnapshot()).split('\n')[0];
      const visible=await loc.evaluate(el=>{
        const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
        return el.contains(document.elementFromPoint(x,y));
      });
      ui.obs.actions.push({mode:'keyboard',focus:name,tabs:i,visible,ring:after.ring,styleChange:JSON.stringify(after.styles)!==JSON.stringify(before.styles)});
      if(!visible||!name.includes('"')||(!after.ring&&JSON.stringify(after.styles)===JSON.stringify(before.styles)))
        unknown('Inspect focus and accessible name at '+name);
      return;
    }
    await p.keyboard.press('Tab');
  }
  unknown('Could not reach '+await loc.ariaSnapshot()+' using Tab');
}
async function act(ui,loc,value){
  const {p,mode,view,obs}=ui;
  await loc.waitFor({state:'visible'});
  const label=await loc.getAttribute('mattooltip')||await loc.getAttribute('title')||(await loc.ariaSnapshot()).split('\n')[0]||clean(await loc.innerText());
  obs.actions.push({view,mode,action:label.slice(0,150),value});
  if(mode==='keyboard'){
    await focus(ui,loc);
    if(value===undefined)await p.keyboard.press(await loc.evaluate(el=>el.matches('input[type=checkbox],input[type=radio],[role=switch],[role=checkbox],[role=radio]'))?'Space':'Enter');
  }else if(mode==='touch')await loc.tap();
  else await loc.click();
  if(value!==undefined){
    await p.keyboard.press('Control+a');
    if(value==='')await p.keyboard.press('Backspace');
    else await p.keyboard.insertText(String(value));
  }
  await settle(p);
}
const press=async(ui,re,scope=ui.p)=>act(ui,await named(scope,re));
async function download(ui,loc,file,parse=true){
  const {p,obs,out,id}=ui;
  const [event]=await Promise.all([p.waitForEvent('download',{timeout:4200}),act(ui,loc)]);
  const path='downloads/'+id+'-'+file;
  await event.saveAs(join(out,path));
  obs.downloads.push({path,filename:event.suggestedFilename()});
  const body=await readFile(join(out,path),'utf8');
  if(!parse)return body;
  let data;
  try{data=JSON.parse(body.replace(/^\uFEFF/,''))}catch{assert.fail(file+' is not valid JSON.')}
  return {data,body};
}
async function search(ui,value){
  const input=ui.p.getByRole('searchbox').or(field(ui.p,/search|filter|find|target.*id|taxon|name or id/i));
  await act(ui,await one(input,'Locate search'),value);
  await ui.p.waitForTimeout(280);
  assert.equal(await input.inputValue(),value);
  return input;
}
// Compare every supplied field. Allow additional fields and equivalent numeric formatting.
function same(data,expected,path='file'){
  if(Array.isArray(expected)){
    assert.ok(Array.isArray(data),path+' missing array');
    assert.equal(data.length,expected.length,path+' count '+data.length+', expected '+expected.length);
    for(const [i,x] of expected.entries())same(data[i],x,path+'['+i+']');
  }else if(expected&&typeof expected==='object'){
    for(const [k,v] of Object.entries(expected))same(data?.[k],v,path+'.'+k);
  }else{
    const actual=typeof expected==='number'&&typeof data==='string'&&data.trim()?Number(data):data;
    assert.equal(actual,expected,path+' read '+JSON.stringify(data)+', expected '+JSON.stringify(expected));
  }
}


async function fileAction(ui,re,menu){
  const modal=ui.p.getByRole('dialog').or(ui.p.getByRole('alertdialog')).filter({visible:true});
  if(await modal.count()===1&&!await controls(modal,re).count()){
    const close=controls(modal,/^(?:close|back|done)(?:(?: to)? (?:target(?: details)?|details|specimen|comparison|queue|plan))?$/i);
    if(await close.count()===1)await act(ui,close);
  }
  const matches=controls(ui.p,re).or(ui.p.locator('label[for]:visible,label:has(input[type=file]):visible').filter({hasText:re}));
  if(!await exists(matches)&&menu){
    const opener=controls(ui.p,menu);
    if(await opener.count()===1)await act(ui,opener);
  }
  return one(matches,'Locate file control '+re);
}
async function options(ui,loc,pattern){
  const option=await one(loc.locator('option').filter({hasText:pattern}),'Locate option '+pattern);
  const index=await option.evaluate(el=>el.index);
  if(ui.mode==='keyboard')await focus(ui,loc);
  else if(ui.mode==='touch')await loc.tap();
  else await loc.click();
  await ui.p.keyboard.press('Home');
  for(let i=0;i<index;i++)await ui.p.keyboard.press('ArrowDown');
  await ui.p.keyboard.press('Enter');
  await settle(ui.p);
  assert.equal(await loc.evaluate(el=>el.selectedIndex),index);
  ui.obs.actions.push({mode:ui.mode,selected:await option.textContent()});
}
async function expectResults(ui,expected,kind){
  const result=await ui.p.evaluate(({kind,expected})=>{
    const re=kind==='fossils'?/\bPF-\d+/gi:/\b(?:M|NGC)\s*\d+\b/gi;
    const ids=el=>[...new Set((el.innerText?.match(re)||[]).map(s=>s.toUpperCase().replace(/\s/g,'')))];
    const text=document.body.innerText;
    const groups=[...document.querySelectorAll('ul,ol,table,tbody,[role=list],[role=listbox],[role=grid],[role=table],section,main,div')].filter(
      el=>el.checkVisibility()&&el.children.length>0).map(el=>({ids:ids(el),rows:[...el.children].filter(c=>ids(c).length===1).length,semantic:el.matches('ul,ol,table,tbody,[role=list],[role=listbox],[role=grid],[role=table]')?1:0}));
    const list=groups.filter(g=>g.ids.length&&g.rows>=Math.min(2,Math.max(1,expected.length))&&g.rows===g.ids.length)
      .sort((a,b)=>b.semantic-a.semantic||b.rows-a.rows)[0];
    return {list:list?.ids,body:ids(document.body),text:text.slice(0,750)};
  },{kind,expected});
  ui.obs.actions.push({action:'Visible results',...result});
  const wanted=expected.map(id=>id.replace(/\s/g,'')).sort();
  if(!expected.length){
    if(!/no (matching |matching .* |search |fossil )?(specimens|records|matches|results|items)|nothing (found|matched)|\b0 (of|results|matches|specimens|records)|0\s*\/\s*8/i.test(result.text))
      unknown('Inspect the empty results after changing group.');
    if(result.list?.length)unknown('Check which IDs are results: '+result.list.join(', '));
    return;
  }
  if(JSON.stringify(result.body.sort())===JSON.stringify(wanted))return;
  if(!result.list)unknown('Identify filtered results in '+result.text);
  if(result.list.length<wanted.length)unknown('Check list boundaries for '+result.list.join(', '));
  assert.deepEqual(result.list.sort(),wanted);
}

async function evaluateNight({fixture,check,session,workflow,obs,report}){
  const night=await readJSON(join(fixture,'night.json'));
  const target='NGC 884',first='M 45',second='NGC 869',note='East pair, "amber" & blue.\nSketch by Zoë.';
  function plan(index,changes={}){
    const copy=structuredClone(night),list=copy.targets;
    list.unshift(...list.splice(index,1));
    for(const row of list)Object.assign(row,changes[row.id]);
    return copy;
  }
  const ordered=plan(4),observed=plan(4,{[target]:{status:'observed'}});
  const skipped=plan(4,{[target]:{status:'observed'},[first]:{status:'skipped'}});
  const handoff=plan(4,{[target]:{status:'observed',note},[first]:{status:'skipped'}});
  const files=/\b(files?|transfer|handoff|hand off|share|more|session menu|night menu|data)\b/i;
  const exportRE=/\b(export|download)\b|save (night|plan|session).*(json|file)/i;
  async function read(ui,tag,expected){
    const result=await download(ui,await fileAction(ui,exportRE,files),tag+'.json');
    same(result.data,expected);
    return result.body;
  }
  async function next(ui,id){
    const markers=await ui.p.evaluate(()=>{
      const result=new Set();
      for(const el of document.querySelectorAll('body *')){
        if(!el.checkVisibility()||!el.innerText)continue;
        const label=(el.innerText+' '+(el.getAttribute('aria-label')||'')).replace(/\s+/g,' ').trim();
        if(!/\b(?:next(?: up| target| object)?|up next|now observing|current target)\b/i.test(label))continue;
        if(/\b(?:NGC|M)\s*\d+\b/i.test(label)&&label.length<430)result.add(label);
      }
      return [...result].sort((a,b)=>a.length-b.length);
    });
    const possible=markers.filter(s=>new Set((s.match(/\b(?:NGC|M)\s*\d+\b/gi)||[]).map(x=>x.toUpperCase().replace(/\s/g,''))).size===1&&!/\b(?:make|move|set) (?:this )?(?:as )?next\b/i.test(s));
    const explicit=possible.filter(s=>/^(?:next(?: up| target| object)?|up next|now observing|current target)\b/i.test(s));
    const cues=explicit.length?explicit:possible;
    const match=cues.find(s=>keyPattern(id).test(s))||cues[0];
    ui.obs.actions.push({action:'Next target',expected:id,visible:match||markers[0]});
    if(cues.length&&cues.some(s=>!keyPattern(id).test(s))&&cues.some(s=>keyPattern(id).test(s)))unknown('Ambiguous next-target cues: '+cues.slice(0,3).join(' / '));
    if(!match)unknown('Identify the next-target cue for '+id);
    assert.match(match,keyPattern(id));
  }
  async function verify(ui,tag,expected){
    const body=await read(ui,tag,expected);
    await next(ui,expected.targets.find(t=>t.status==='planned').id);
    return body;
  }
  async function move(ui,id,count){
    const top=/\b(top|first|front|start of (?:the )?(?:queue|list|plan)|make next)\b|⇈|⤒/i;
    const up=/\b(up|earlier|higher|sooner|move before|raise|promote)\b|↑|▲/i;
    const find=re=>associated(controls(ui.p,re),id);
    let firstMove=await find(top)||await find(up);
    if(!firstMove){
      const reveal=await find(/\b(move|reorder|position|actions|details)\b/i);
      if(reveal)await act(ui,reveal);else await selectItem(ui,id);
    }
    const direct=await find(top);
    if(direct)return act(ui,direct);
    const position=await associated(ui.p.getByRole('combobox'),id);
    if(position&&await exists(position.locator('option').filter({hasText:/^1\b|^first/i})))
      return options(ui,position,/^1\b|^first/i);
    for(let i=0;i<count;i++)await act(ui,await find(up)||await named(ui.p,up));
  }
  async function result(ui,id,status){
    const patterns={observed:/^(?:mark\b.*\b(?:observed|done|complete)|observe[ds]?\b|seen\b|log sighting\b|complete[sd]?\b)/i,
      skipped:/^(?:mark\b.*\bskipped|skip(?:ped)?\b|pass\b|defer\b)/i,
      planned:/^(?:undo|unskip|unmark|unobserve|reopen|planned|reset(?: result| status)?|reverse|clear (?:result|status|log)|return to (?:planned|plan|queue)|back to (?:planned|plan)|restore)\b/i};
    const re=patterns[status],p=ui.p;
    const direct=await associated(controls(p,re),id);
    if(direct)return act(ui,direct);
    const select=await associated(p.getByRole('combobox'),id);
    if(select&&await exists(select.locator('option').filter({hasText:re})))return options(ui,select,re);
    const reveal=await associated(controls(p,/change|actions|result|details|status|edit|more/i),id);
    if(reveal)await act(ui,reveal);
    else await selectItem(ui,id);
    const choice=await associated(controls(p,re),id)||await named(p,re);
    await act(ui,choice);
  }
  async function noteField(ui){
    const p=ui.p;
    const input=field(p,/notes?|remarks?|comments?|observation/i).or(p.locator('textarea:visible'));
    let loc=await associated(input,target);
    if(!loc){
      const reveal=await associated(controls(p,/notes?|remarks?|details|edit|comments?/i),target);
      if(reveal)await act(ui,reveal);else await selectItem(ui,target);
      loc=await associated(input,target)||await one(input,'Locate note for '+target);
    }
    if(await loc.inputValue()!==night.targets[4].note)unknown('Check the original note before editing '+target);
    return loc;
  }
  async function editNote(ui,save){
    const loc=await noteField(ui);
    const original=night.targets[4].note;
    await act(ui,loc,save?note:original);
    const button=controls(ui.p,save?/^(?:save|update|apply|done|confirm)(?: changes| note[s]?| observation)?$/i:/^(?:cancel|close|done)(?: notes?)?$/i);
    if(await button.count()===1)await act(ui,button);
    else{await ui.p.keyboard.press('Tab');await ui.p.waitForTimeout(450)}
  }
  async function transfer(ui,body){
    const p=ui.p,open=/\b(import|upload|load (?:a |the )?(?:night|session|plan|json|file)|open (?:a |the )?(?:night|session|plan|json|file))\b/i;
    const input=p.locator('input[type=file]:visible');
    let loc;
    if(await input.count()===1)loc=input;
    else loc=await fileAction(ui,open,files);
    const [chooser]=await Promise.all([p.waitForEvent('filechooser',{timeout:3200}),act(ui,loc)]);
    await chooser.setFiles({name:'night.json',mimeType:'application/json',buffer:Buffer.from(body)});
    await ui.p.waitForTimeout(300);
    const confirm=controls(p,/^(?:replace|confirm|continue|accept|import|open|load)(?: (?:this |current |new )?(?:file|night|session|plan|data))?$/i);
    const dialog=p.getByRole('dialog').or(p.getByRole('alertdialog'));
    if(await exists(dialog)&&await confirm.count()===1)await act(ui,confirm);
    await settle(p);
  }
  let file;
  await workflow('desktop',async ui=>{
    await shot(ui);
    await check('initial',()=>verify(ui,'initial',night),ui);
    await check('find',async()=>{
      await search(ui,'Double Cluster');
      await expectResults(ui,[second,target],'night');
      await search(ui,target);
      await expectResults(ui,[target],'night');
    },ui);
    await search(ui,'');
    await sequence(ui,check,{
      order:async()=>{await move(ui,target,4);await verify(ui,'ordered',ordered)},
      observe:async()=>{await result(ui,target,'observed');await shot(ui,true);await verify(ui,'observed',observed)},
      skip:async()=>{await result(ui,first,'skipped');await verify(ui,'skipped',skipped)},
      'undo-skip':async()=>{
        await reopen(ui);await verify(ui,'skip-reload',skipped);
        await result(ui,first,'planned');await verify(ui,'skip-undone',observed);
      },
      'undo-observed':async()=>{
        await result(ui,first,'observed');await reopen(ui);
        await verify(ui,'observed-reload',plan(4,{[target]:{status:'observed'},[first]:{status:'observed'}}));
        await result(ui,first,'planned');await verify(ui,'observation-undone',observed);
      },
      note:async()=>{
        await editNote(ui,true);await result(ui,first,'skipped');await reopen(ui);await verify(ui,'note-reload',handoff);
      },
      handoff:async()=>{
        await search(ui,'Double Cluster');await expectResults(ui,[second,target],'night');
        file=await read(ui,'handoff',handoff);
      }
    });
  });
  await check('open',async()=>{
    if(!file)unknown('No verified full-night download from the handoff step.');
    await session('mobile',async ui=>{
      await transfer(ui,file);await reopen(ui);await verify(ui,'imported',handoff);
      await result(ui,second,'observed');
      const continued=structuredClone(handoff);continued.targets[2].status='observed';
      await verify(ui,'continued',continued);
    });
  });
  await check('keyboard',()=>session('desktop',async ui=>{
    await move(ui,second,1);
    await result(ui,second,'observed');
    await read(ui,'keyboard-observed',plan(1,{[second]:{status:'observed'}}));
    await result(ui,second,'planned');
    await verify(ui,'keyboard-restored',plan(1));
  },{keyboard:true}));
  const done=[];
  for(const view of names)await workflow(view,async ui=>{
    if(view!=='desktop')await shot(ui);
    await move(ui,target,4);await result(ui,target,'observed');
    if(view!=='desktop'||!report.activeScreenshots.desktop)await shot(ui,true);
    await verify(ui,view+'-logged',observed);
    obs[view].activeConfirmed=true;
    await result(ui,target,'planned');await editNote(ui,false);
    await verify(ui,view+'-reversed',ordered);
    assert.equal(await overflow(ui.p),0);
    done.push(view);
  },{stage:'responsive'});
  await check('responsive',()=>responsive({report,obs},done));
}


async function evaluateFossils({fixture,check,session,workflow,obs,report}){
  const original=await readJSON(join(fixture,'specimens.json'));
  const a='PF-2101',b='PF-2103',c='PF-2107',ids=[a,b,c];
  const measurements=({lengthMm,widthMm,note})=>({lengthMm,widthMm,note});
  const record=(data,id)=>data.specimens.find(s=>s.id===id);
  const selected=(data,picks=ids)=>picks.map(id=>record(data,id));
  const edit={lengthMm:39.15,widthMm:30.05,note:'Ribs sharper, near the rim.\nChecked by Éva.'};
  function apply(data,id,changes){
    const copy=structuredClone(data),row=record(copy,id),before=measurements(row);
    Object.assign(row,changes);
    copy.history.push({id,before,after:measurements(row)});
    return copy;
  }
  const upgraded=apply(original,'PF-2106',{note:'Rechecked at noon.'});
  const revised=apply(upgraded,b,edit);
  const sort=rows=>[...rows].sort((x,y)=>x.id.localeCompare(y.id));
  function verifyRecords(data,rows){
    assert.ok(Array.isArray(data.specimens),'Download must contain specimens');
    same(sort(data.specimens),sort(rows),'specimens');
  }
  function verifyCatalog(data,expected){
    verifyRecords(data,expected.specimens);
    assert.ok(Array.isArray(data.history),'Missing catalog history.');
    assert.equal(data.history.length,expected.history.length,'History count changed');
    for(const entry of expected.history){
      const actual=data.history.find(e=>e.id===entry.id&&e.before?.note===entry.before.note);
      same(actual,entry,'history for '+entry.id);
    }
  }
  const trayRE=/\b(tray|comparison|compare|selection|picks?|selected)\b/i;
  const exportRE=/\b(export|download|send|save as|share)\b/i;
  const trayFile=/^(?=.*\b(?:export|download|send|share|save)\b)(?=.*\b(?:tray|comparison|compare|selection|picks?|selected)\b)/i;
  const catalogFile=/^(?=.*\b(?:export|download|save|share)\b)(?=.*\b(?:catalog(?:ue)?|all|full|everything|collection|database)\b)/i;
  const menus=/^(?:more|menu|files?|exports?|downloads?|share|data|actions)\b/i;
  async function full(ui,tag,expected){
    let loc=controls(ui.p,catalogFile);
    if(!await exists(loc)){
      const other=controls(ui.p,exportRE).filter({hasNotText:trayRE});
      if(await other.count()===1&&/json/i.test(await other.ariaSnapshot()))loc=other;
      else loc=await fileAction(ui,catalogFile,menus);
    }
    const {data}=await download(ui,await one(loc,'Full catalog export'),tag+'.json');
    verifyCatalog(data,expected);
    return data;
  }
  async function trayDownload(ui,tag,expected){
    let loc=controls(ui.p,trayFile);
    if(!await exists(loc)){
      const panel=ui.p.getByRole('dialog').or(ui.p.getByRole('region',{name:trayRE})).or(ui.p.getByRole('complementary',{name:trayRE}));
      if(await exists(controls(panel,exportRE)))loc=controls(panel,exportRE);
      else loc=await fileAction(ui,trayFile,menus);
    }
    const {data}=await download(ui,await one(loc,'Tray export'),tag+'.json');
    verifyRecords(data,expected);
  }
  const query=p=>p.getByRole('searchbox').or(field(p,/search|filter|find|taxon/i));
  async function catalog(ui){
    const p=ui.p,dialog=p.getByRole('dialog').or(p.getByRole('alertdialog'));
    if(!await exists(dialog)&&await exists(query(p)))return;
    const back=controls(p,/^(?:close|back|done|return|browse|view|show|see)\b.*(?:catalog|list|specimens|tray|comparison)|^(?:close|back|done|catalog|browse|specimens)$|^(?:fossil )?catalog(?:\s*\d+)?$/i);
    if(await back.count()===1)await act(ui,back);
    else if(await exists(dialog))await p.keyboard.press('Escape');
    await settle(p);
  }
  async function group(ui,value){
    const p=ui.p,pattern=new RegExp(value?'\\b'+value+'s?\\b':'^all(?: groups?| specimens?| fossils?)?\\b','i');
    const select=p.locator('select:visible').filter({has:p.locator('option').filter({hasText:pattern})});
    if(await select.count()===1)await options(ui,select,pattern);
    else{
      let buttons=controls(p,pattern);
      if(!await exists(buttons)){
        await press(ui,/^(?:filter|groups?|all groups|classify)/i);
        buttons=buttons.or(p.getByRole('option',{name:pattern}));
      }
      await act(ui,await one(buttons,'Select group '+value));
    }
    await p.waitForTimeout(120);
  }
  async function select(ui,id){
    const p=ui.p;
    const row=controls(p,new RegExp('^(?!.*(?:\\bedit|remove|add|pick|compare|tray|pin|unpin|select for)\\b).*'+id,'i'));
    if(await row.count()===1)return act(ui,row);
    const text=words(p,keyPattern(id));
    if(!await exists(text))unknown('Locate specimen '+id);
    await act(ui,text.first());
  }
  async function pick(ui,id){
    const re=/\b(?:add|pin|pick|compare|select|include|place in tray|put on tray)\b|^\+$/i;
    const direct=await associated(controls(ui.p,re),id);
    if(direct)return act(ui,direct);
    await select(ui,id);
    await act(ui,await associated(controls(ui.p,re),id)||await named(ui.p,/^(?:\+\s*)?(?:add|pin|pick|compare|select|include)\b/i));
  }
  async function openTray(ui){
    const exact=controls(ui.p,/^(?:tray|comparison|compare|view selected|review picks)$/i);
    const general=controls(ui.p,/^(?!.*\b(?:remove|add|pin|unpin|clear|export|download|hide|close|empty|edit|send|pick|select)\b).*\b(?:tray|compare|comparison|view selected|review picks)\b/i);
    if(!await exists(exact)&&!await exists(general))await catalog(ui);
    const opener=await exact.count()===1?exact:general;
    if(await opener.count()===1)await act(ui,opener);
  }
  async function comparison(ui,rows){
    // Open the actual tray when the catalog has no tray export in view.
    if(!await controls(ui.p,trayFile).count()&&!await ui.p.getByRole('dialog').count()){
      await openTray(ui);
    }
    // Attribute values to specimen cards, table rows or aligned table columns.
    const read=()=>ui.p.evaluate(rows=>{
      const collapse=s=>s.replace(/\s+/g,' ').toLowerCase();
      const shows=(s,r)=>[r.id,r.taxon,r.locality].every(v=>s.includes(collapse(v)))&&
        [r.lengthMm,r.widthMm].every(n=>new RegExp('(?:^|[^0-9.])'+String(n).replace('.','\\.')+'0*(?![\\d.])').test(s));
      const ids=s=>new Set(s.match(/\bpf-\d+/g)||[]);
      const visible=[...document.querySelectorAll('body,main,section,aside,table,dialog,ul,ol,div,article,[role=region],[role=dialog],[role=grid]')]
        .filter(el=>el.checkVisibility()).map(el=>({el,text:collapse(el.innerText||'')}));
      const candidates=visible.filter(({el,text})=>{
        const context=[text,el.getAttribute('aria-label'),el.parentElement?.getAttribute('aria-label'),
          ...[...el.querySelectorAll('button,[aria-label]')].map(e=>e.getAttribute('aria-label'))].join(' ');
        return ids(text).size===rows.length&&/\b(?:tray|compare|comparison|picked|picks?|selected|remove|unpin|unpick)\b/i.test(context)
          &&/\bmm\b|millimet/i.test(text)&&rows.every(r=>shows(text,r));
      }).sort((a,b)=>a.text.length-b.text.length);
      for(const {el,text} of candidates){
        const groups=[...el.querySelectorAll('div,section,article,tr,li,dd,dl,td,[role=row],[role=listitem]')]
          .filter(node=>node.checkVisibility()).map(node=>collapse(node.innerText||'')).filter(s=>ids(s).size===1);
        for(const table of [el,...el.querySelectorAll('table')].filter(e=>e.rows)){
          for(let c=0;c<table.rows[0]?.cells.length;c++)
            groups.push(collapse([...table.rows].map(row=>row.cells[c]?.innerText).join(' ')));
        }
        if(rows.every(r=>groups.some(s=>shows(s,r))))return text.slice(0,1100);
      }
    },rows);
    let visible=await read();
    if(!visible){
      await openTray(ui);
      visible=await read();
    }
    if(!visible)unknown('Inspect comparison and measurement attribution for '+rows.map(x=>x.id).join(', '));
    ui.obs.actions.push({action:'Compare',view:ui.view,visible});
  }
  async function assemble(ui,data){
    await group(ui,'Ammonite');
    await search(ui,'Dactylioceras');
    await pick(ui,a);await pick(ui,b);
    await catalog(ui);await search(ui,'');await group(ui,'Bivalve');
    await pick(ui,c);
    await comparison(ui,selected(data));
  }
  async function editor(ui,id=b){
    const p=ui.p;
    const length=field(p,/\blength\b/i),width=field(p,/\bwidth\b/i),note=field(p,/\bnotes?\b/i);
    let button=await associated(controls(p,/\b(?:edit|correct|revise|update)\b/i),id);
    if(!button){
      await catalog(ui);
      if(!await exists(words(p,keyPattern(id)))){
        await group(ui,'');await search(ui,id);
      }
      await select(ui,id);
      button=await associated(controls(p,/\b(?:edit|correct|revise|update)\b/i),id);
    }
    if(button)await act(ui,button);
    else if(!await exists(length))await press(ui,/^(?:edit|correct|revise|update)\b/i);
    return {lengthMm:await one(length,'Length input'),widthMm:await one(width,'Width input'),note:await one(note,'Note input')};
  }
  async function form(ui,changes,operation='save',before=record(original,b)){
    const fields=await editor(ui);
    for(const [k,value] of Object.entries(fields)){
      const actual=await value.inputValue();
      if(k==='note'?actual!==before.note:Number(actual)!==before[k])unknown('Check selected record before editing. '+k+' read '+actual);
    }
    for(const [key,value] of Object.entries(changes))await act(ui,fields[key],value);
    const cancel=controls(ui.p,/^(cancel|discard|revert|close)(?:\b|$)/i);
    if(operation!=='cancel'){
      const save=await named(ui.p,/^(save|apply|update|commit|confirm|done)\b(?!.*(?:json|catalog|tray))/i);
      if(await save.isEnabled())await act(ui,save);
      else if(operation==='save')unknown('Save disabled for valid measurements');
    }
    if(operation!=='save'&&await exists(cancel))await act(ui,await one(cancel,'Cancel pending edit'));
    await settle(ui.p);
  }
  async function checkTray(ui,data,tag){
    await comparison(ui,selected(data));
    await trayDownload(ui,tag+'-tray',selected(data));
    await catalog(ui);
    await full(ui,tag+'-full',data);
  }
  async function provenance(ui){
    const p=ui.p;
    await act(ui,p.locator('#records button[value="PF-2106"]'));
    await act(ui,p.locator('#edit'));
    await act(ui,p.locator('#edit-note'),'Rechecked at noon.');
    await act(ui,p.getByRole('button',{name:'Save',exact:true}));
    const saved=await full(ui,'starter',upgraded);
    await p.goto(ui.url);await ready(ui);
    await full(ui,'upgraded',saved);
  }
  await workflow('desktop',async ui=>{
    await check('upgrade',()=>provenance(ui),ui);
    if(ui.p.url()!==ui.url){await ui.p.goto(ui.url);await ready(ui)}
    await check('find',async()=>{
      await search(ui,'Dactylioceras');await group(ui,'Ammonite');
      await expectResults(ui,[a,b],'fossils');
      for(const id of [a,b]){
        const locality=record(original,id).locality;
        if(!await associated(words(ui.p,locality),id))await select(ui,id);
        if(!await associated(words(ui.p,locality),id))unknown('Locate '+id+' at '+locality);
      }
      await group(ui,'Bivalve');await expectResults(ui,[],'fossils');
      await group(ui,'');await search(ui,'');
      await expectResults(ui,original.specimens.map(r=>r.id),'fossils');
    },ui);
    const reached=await sequence(ui,check,{
      compare:()=>assemble(ui,upgraded),
      cancel:async()=>{
        await form(ui,{lengthMm:42.5,note:'Draft only'},'cancel');await checkTray(ui,upgraded,'cancelled');
      },
      partial:async()=>{
        for(const [lengthMm,widthMm] of [[39.15,''],[0,30.05],[39.15,-1],[-1,30.05],[39.15,0]]){
          await form(ui,{lengthMm,widthMm,note:'Draft only'},'invalid');
          await catalog(ui);
          await full(ui,'invalid-'+lengthMm+'-'+(widthMm===''?'empty':widthMm),upgraded);
        }
        await checkTray(ui,upgraded,'invalid');
      },
      edit:async()=>{
        await form(ui,edit);await checkTray(ui,revised,'edited');
        const fields=await editor(ui);
        for(const [k,loc] of Object.entries(fields))same(await loc.inputValue(),edit[k],k);
        await press(ui,/^(?:cancel|discard|close)\b/i);
      },
      history:async()=>{
        await reopen(ui);await checkTray(ui,revised,'reloaded');
      },
      remove:async()=>{
        await comparison(ui,selected(revised));
        const trayDialog=ui.p.getByRole('dialog').filter({visible:true});
        const removal=await associated(controls(await trayDialog.count()===1?trayDialog:ui.p,/\b(?:remove|unpick|unpin|deselect|exclude|drop)\b|^×$/i),a);
        if(!removal)unknown('Locate removal of '+a+' in the current tray');
        await act(ui,removal);
        await comparison(ui,selected(revised,[b,c]));
        await catalog(ui);await full(ui,'after-remove',revised);
      }
    });
    if(!reached)return;
    await group(ui,'Trilobite');
    const filtered=async()=>{
      const selection=await ui.p.locator('select:visible option:checked,[aria-selected=true]:visible,[aria-pressed=true]:visible,[aria-checked=true]:visible').allTextContents();
      const results=await ui.p.locator('body').innerText();
      if(!selection.some(s=>/trilobite/i.test(s))&&
          !(/PF-2104/.test(results)&&/PF-2108/.test(results)&&!/PF-210[1256]/.test(results)))
        unknown('Inspect active Trilobite group before download.');
    };
    await filtered();
    await check('tray-file',async()=>{
      await comparison(ui,selected(revised,[b,c]));
      await trayDownload(ui,'filtered-tray',selected(revised,[b,c]));
    },ui);
    await check('catalog-file',async()=>{
      await catalog(ui);await filtered();await full(ui,'filtered-catalog',revised);
    },ui);
  },{starter:true});
  await check('keyboard',()=>session('desktop',async ui=>{
    await search(ui,b);await pick(ui,b);
    await form(ui,{lengthMm:42.5,note:'Draft only'},'cancel');
    await comparison(ui,selected(original,[b]));
    await trayDownload(ui,'keyboard-tray',selected(original,[b]));
  },{keyboard:true}));
  const done=[];
  for(const view of names)await workflow(view,async ui=>{
    await shot(ui);await assemble(ui,original);await shot(ui,true);
    obs[view].activeConfirmed=true;
    await form(ui,{lengthMm:39.15});
    const updated=apply(original,b,{lengthMm:39.15});
    await comparison(ui,selected(updated));await trayDownload(ui,view+'-tray',selected(updated));
    assert.equal(await overflow(ui.p),0);
    done.push(view);
  },{stage:'responsive'});
  await check('responsive',()=>responsive({report,obs},done));
}


// Compare rendered SVG geometry in the browser. Command spacing, relative syntax and
// repeated coordinates may change without changing the outline.
async function geometry(p,expected,source){
  return p.evaluate(({expected,source})=>{
    const path=d=>{
      const el=document.createElementNS('http://www.w3.org/2000/svg','path');
      el.setAttribute('d',d);
      return el;
    };
    const reference=path(expected),length=reference.getTotalLength();
    function matches(el){
      const size=el.getTotalLength();
      if(Math.abs(size-length)>.0003)return false;
      for(let i=0;i<=40;i++){
        const a=reference.getPointAtLength(length*i/40),b=el.getPointAtLength(size*i/40);
        if(Math.hypot(a.x-b.x,a.y-b.y)>.0003)return false;
      }
      return true;
    }
    if(source!==undefined)return matches(path(source));
    const drawings=[];
    for(const el of document.querySelectorAll('svg path[d]')){
      if(el.closest('defs,clipPath,mask,symbol')||!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
      const s=getComputedStyle(el),box=el.getBoundingClientRect();
      if(!box.width||!box.height||box.right<0||box.bottom<0||box.top>innerHeight||box.left>innerWidth)continue;
      if(s.stroke==='none'&&s.fill==='none'||!matches(el))continue;
      const m=el.getScreenCTM();
      const canvas=el.closest('svg[app-canvas],.drawings>svg');
      const visible=[.2,.5,.8].some(f=>{
        const x=Math.max(0,box.x)+Math.min(innerWidth,box.right,box.width)*f;
        const y=Math.max(0,box.y)+Math.min(innerHeight,box.bottom,box.height)*.48;
        const hit=document.elementFromPoint(x,y);
        return hit&&(canvas?.contains(hit)||hit.closest('svg')===el.ownerSVGElement);
      });
      drawings.push({d:el.getAttribute('d'),canvas:!!canvas,visible,
        style:[s.stroke,s.fill,s.strokeDasharray,s.strokeWidth,s.opacity,s.strokeOpacity,s.fillOpacity],
        matrix:[m.a,m.b,m.c,m.d,m.e,m.f],width:box.width,height:box.height});
    }
    return drawings.sort((a,b)=>b.width-a.width);
  },{expected,source});
}

async function evaluatePaths({fixture,check,session,workflow,obs,report}){
  const original=(await readFile(join(fixture,'notch.svg'),'utf8')).match(/<path\b[^>]*\bd="([^"]+)"/)[1];
  const shape=q=>original.replace('25.25',String(q));
  const trial=shape(44.75),draft=shape(33.125),redo=shape(40.5),a='Notch 1',b='Notch 2';
  const canvas=p=>p.locator('.drawings > svg, svg[app-canvas]').first();
  const path=p=>p.locator('#path-input').or(p.getByRole('textbox',{name:/^path$/i})).first();
  const q=p=>p.locator('#svg_command_2_1');
  const dialog=p=>p.getByRole('dialog').or(p.getByRole('alertdialog'));
  const title=(p,label)=>p.locator('button[mattooltip="'+label+'" i]:visible')
    .or(controls(p,new RegExp('^'+label+'$','i'))).first();
  const native=(p,kind)=>p.locator('app-'+kind+' button:visible').first();
  async function pane(ui){
    const p=ui.p;
    if(!await path(p).isVisible()){
      const tab=controls(p,/^path(?: editor)?$/i);
      if(await tab.count()===1)await act(ui,tab);
    }
    if(!await path(p).isVisible()){
      const open=p.locator('.left-column-open:visible').or(controls(p,/^(?:show|open|edit)\s+(?:path|commands|editor|panel)\b/i));
      await act(ui,await one(open,'Open path panel'));
      await p.waitForTimeout(230);
    }
    await path(p).waitFor({state:'visible'});
  }
  async function showCanvas(ui){
    const p=ui.p,svg=canvas(p);
    const visible=await svg.evaluate(el=>{
      const b=el.getBoundingClientRect();
      return b.width>0&&b.height>0&&el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
    });
    if(!visible){
      const close=p.locator('.left-column-close:visible').or(controls(p,/^(?:hide|close) (?:path|editor|panel)|^show canvas$/i));
      if(await exists(close)){await act(ui,close.first());await p.waitForTimeout(240)}
    }
    await svg.waitFor({state:'visible'});
    await settle(p);
  }
  async function raw(ui,d){
    await pane(ui);
    const value=await path(ui.p).inputValue();
    assert.ok(await geometry(ui.p,d,value),'Path read '+value+'. Expected '+d);
    return value;
  }
  async function drawing(ui,d){
    const value=await raw(ui,d);
    await showCanvas(ui);
    const shapes=await geometry(ui.p,d);
    const rendered=shapes.find(x=>x.canvas&&x.visible);
    if(!rendered)unknown('Inspect the working drawing for '+d+'. Rendered matches: '+JSON.stringify(shapes));
    ui.obs.actions.push({view:ui.view,action:'Working path and canvas',value,d:rendered.d});
    return rendered;
  }
  async function paste(ui,d){
    const p=ui.p;
    await pane(ui);await act(ui,path(p),d);await p.keyboard.press('Tab');await settle(p);
    await raw(ui,d);
  }
  async function command(ui,value){
    const p=ui.p;
    await pane(ui);
    await act(ui,q(p),String(value));await p.keyboard.press('Tab');await p.waitForTimeout(135);
    await drawing(ui,shape(value));
  }
  async function engineEdit(ui){
    const p=ui.p;
    await command(ui,40.5);
    await act(ui,title(p,'Undo'));await p.waitForTimeout(140);await drawing(ui,trial);
    await act(ui,title(p,'Redo'));await p.waitForTimeout(140);await drawing(ui,redo);
  }
  async function exportSVG(ui,tag){
    const p=ui.p;
    await showCanvas(ui);
    await act(ui,title(p,'Download as SVG'));
    const data=await download(ui,dialog(p).getByRole('button',{name:'Download',exact:true}),tag+'.svg',false);
    const file=await p.evaluate(text=>{
      const doc=new DOMParser().parseFromString(text,'image/svg+xml');
      return {root:doc.documentElement.localName,
        drawings:[...doc.querySelectorAll('path,rect,circle,ellipse,line,polygon,polyline,use,image,text,foreignObject')].map(el=>[el.localName,el.getAttribute('d')])};
    },data);
    assert.equal(file.root,'svg');
    assert.equal(file.drawings.length,1,'Unexpected SVG shapes or editing guides: '+JSON.stringify(file.drawings));
    const [type,d]=file.drawings[0];
    assert.equal(type,'path');assert.ok(d&&await geometry(p,trial,d),'Exported path '+d);
    await p.waitForTimeout(170);
  }
  async function saveOpen(ui){
    const p=ui.p;
    await pane(ui);await act(ui,native(p,'save'));
    await act(ui,dialog(p).getByRole('textbox'),'Cabinet');
    await act(ui,dialog(p).getByRole('button',{name:'Save',exact:true}));
    await p.waitForTimeout(190);
    await paste(ui,draft);
    // The supplied Open button may only become enabled after reloading the first saved path.
    ui.obs.actions.push({action:'Cabinet saved, edited',openEnabled:await native(p,'open').isEnabled()});
    await reopen(ui);await pane(ui);
    await act(ui,native(p,'open'));
    await act(ui,dialog(p).getByText('Cabinet',{exact:true}));
    await p.waitForTimeout(190);await drawing(ui,trial);
  }
  const noun='(?:alternative|snapshot|option|version|revision|variant|checkpoint|copy|state|shape|draft|comparison|outline|take|bookmark|reference)';
  const create=new RegExp('(?:\\b(?:keep|save|new|add|capture|name|store|create|record|pin|make|duplicate)\\b|\\+).*(?:\\b'+noun+'s?\\b|current(?: path)?|working path)|^'+noun+'(?:\\s+|_)(?:add|save|new)$','i');
  const panel=new RegExp('^(?!.*\\b(?:save|add|new|hide|close|create|delete|clear|remove|capture|keep|export)\\b).*\\b(?:'+noun+'s|compare paths|path library|saved paths|compare)\\b','i');
  const input=p=>field(p,/name|label|alternative|version|snapshot|variant|title/i);
  const saveRE=/^(?:\+\s*)?(?:keep|save|add|capture|store|create|record|pin|confirm|done|ok|apply|make)\b/i;
  const restoreRE=/\b(?:restore|load|use|open|recall|edit|apply|switch|activate|bring back|return to|make active|set active)\b(?!.*(?:reference|overlay|compare))/i;
  const compareRE=/\b(?:compare|comparison|overlay|reference|ghost|superimpose|show behind|pin|trace|underlay)\b/i;
  const dismissRE=/\b(?:hide|dismiss|stop|end|exit|turn off|clear|close|disable|unpin)\b.*\b(?:comparison|compare|overlay|reference|ghost|underlay|notch)\b|^(?:off|no reference|none|clear overlay|stop comparing)$/i;
  async function reveal(ui){
    const exactPanel=controls(ui.p,/^(?:path )?(?:versions|alternatives|snapshots|variants|saved paths|revisions|outlines)(?:\s*[\d()·]+)?$/i);
    const toggle=await exactPanel.count()===1?exactPanel:controls(ui.p,panel);
    if(await toggle.count()===1&&await toggle.getAttribute('aria-expanded')!=='true'){
      await act(ui,toggle);await ui.p.waitForTimeout(160);return true;
    }
    return false;
  }
  async function save(ui,name,decline=false){
    const p=ui.p;
    await pane(ui);
    const add=controls(p,create),box=input(p);
    if(!await exists(add)&&!await exists(box))await reveal(ui);
    ui.prompt=name;ui.prompted=false;ui.decline=decline;
    try{
      if(!await exists(box)){
        const trigger=await exists(add)?await one(add,'Create an alternative'):native(p,'save');
        await act(ui,trigger);await p.waitForTimeout(160);
      }
      if(!ui.prompted){
        const nameBox=await one(box,'Name the alternative');
        await act(ui,nameBox,name);
        const form=nameBox.locator('xpath=ancestor::*[self::form or self::dialog or @role="dialog"][1]');
        const scope=await exists(form)?form:p;
        const submit=controls(scope,saveRE).or(controls(scope,create));
        const confirm=await submit.count()===1?submit:controls(scope,/^(?:save|add|capture|create|keep|store|confirm|ok)$/i);
        if(!decline||!await exists(controls(scope,/replace|overwrite/i))){
          if(await confirm.count()===1&&await confirm.isEnabled())await act(ui,confirm);
          else if(!decline||!await exists(confirm))await p.keyboard.press('Enter');
        }
        await p.waitForTimeout(190);
        if(decline){
          const cancel=controls(p,/^(?:cancel|keep original|no|close|discard|go back|don.t replace)\b/i);
          if(await cancel.count()===1)await act(ui,cancel);
          else if(await exists(dialog(p)))await p.keyboard.press('Escape');
          await p.waitForTimeout(170);
        }
      }
    }finally{ui.prompt=undefined;ui.decline=false}
  }
  const visibleName=(p,name)=>words(p,keyPattern(name)).or(controls(p,keyPattern(name))).or(p.getByRole('option',{name:keyPattern(name)}));
  async function choices(ui,which=[a,b]){
    const p=ui.p;
    if(!await exists(visibleName(p,which[0]))){
      await pane(ui);
      if(!await exists(visibleName(p,which[0])))await reveal(ui);
    }
    if(!await exists(visibleName(p,which[0]))&&await native(p,'open').isVisible()&&await native(p,'open').isEnabled()){
      await act(ui,native(p,'open'));await p.waitForTimeout(180);
    }
    for(const name of which)if(!await exists(visibleName(p,name)))unknown('Locate saved choice '+name);
    ui.obs.actions.push({view:ui.view,action:'Saved choices',names:which});
  }
  async function closeDialog(ui){
    if(await exists(dialog(ui.p))){await ui.p.keyboard.press('Escape');await ui.p.waitForTimeout(200)}
  }
  async function restore(ui,name,d){
    const p=ui.p;
    await choices(ui,[name]);
    const active=controls(p,new RegExp('^in editor\\s+'+name+'$','i'));
    if(await active.count()===1&&await active.isDisabled()){
      const verified=await drawing(ui,d);
      ui.obs.actions.push({view:ui.view,action:'Named choice already active; verified working geometry',name,d:verified.d});
      return;
    }
    let direct=await associated(controls(p,restoreRE),name);
    const select=p.locator('select:visible').filter({has:p.locator('option').filter({hasText:keyPattern(name)})});
    const choiceName=new RegExp('^(?!.*(?:delete|remove|rename|compare|comparison|overlay|reference|pin|hide|show|edit name)).*'+name,'i');
    const choice=p.getByRole('button',{name:choiceName}).or(p.getByRole('link',{name:choiceName})).filter({visible:true});
    if(!direct&&!await exists(choice)&&!await exists(select)){
      await reveal(ui);
      direct=await associated(controls(p,restoreRE),name);
    }
    if(direct)await act(ui,direct);
    else if(await choice.count()===1)await act(ui,choice);
    else if(await select.count()===1)await options(ui,select,keyPattern(name));
    else await act(ui,await one(words(p,keyPattern(name)),'Choose '+name));
    await p.waitForTimeout(180);
    const confirm=controls(dialog(p),/^(?:restore|open|load|use|confirm|replace working|apply)\b/i);
    if(await confirm.count()===1)await act(ui,confirm);
    const verified=await drawing(ui,d);
    ui.obs.actions.push({view:ui.view,action:'Restored named path',name,d:verified.d});
  }
  async function both(ui){await restore(ui,a,original);await restore(ui,b,trial)}
  async function overlay(ui){
    const p=ui.p;
    const first=await geometry(p,original),second=await geometry(p,trial);
    for(const work of second.filter(x=>x.canvas&&x.visible)){
      const ref=first.find(x=>x.matrix.every((v,i)=>Math.abs(v-work.matrix[i])<.45));
      if(ref)return {work,ref};
    }
  }
  async function compare(ui){
    if(await overlay(ui))return;
    const p=ui.p;
    await choices(ui);
    const direct=await associated(controls(p,compareRE),a);
    const select=p.locator('select:visible').filter({has:p.locator('option').filter({hasText:keyPattern(a)})});
    const toggle=controls(p,/^(?:compare|overlay|show reference|comparison|reference|show overlay)\b/i);
    if(direct)await act(ui,direct);
    else if(await select.count()===1)await options(ui,select,keyPattern(a));
    else{
      await act(ui,await one(toggle,'Compare with '+a));
      const choose=await associated(controls(p,compareRE),a)||await associated(controls(p,keyPattern(a)),a);
      if(choose&&!await overlay(ui))await act(ui,choose);
    }
    await p.waitForTimeout(190);
    await showCanvas(ui);
    if(!await overlay(ui))unknown('Inspect the two visible paths, alignment and chosen reference.');
  }
  async function pair(ui){
    await compare(ui);
    const p=ui.p;
    const start=await overlay(ui);
    if(!start)unknown('Inspect the two shapes at the original zoom.');
    if(start.ref.style.every((s,i)=>s===start.work.style[i]))unknown('Inspect visual distinction between the reference and active outline.');
    await shot(ui,true);obs[ui.view].activeConfirmed=true;
    await act(ui,title(p,'Zoom Out'));await p.waitForTimeout(130);
    const zoomed=await overlay(ui);
    if(!zoomed)unknown('Inspect both outlines after zooming out.');
    ui.obs[ui.view].comparison={start,zoomed};
    assert.ok(zoomed.work.width<start.work.width&&zoomed.ref.width<start.ref.width,'Zoom Out did not reduce both outlines.');
  }
  async function dismiss(ui){
    const p=ui.p;
    if(!await exists(controls(p,dismissRE)))await pane(ui);
    const hide=controls(p,dismissRE),pressed=p.locator('[aria-pressed=true],[aria-checked=true],input:checked').and(controls(p,compareRE));
    const toggle=await associated(controls(p,compareRE),a);
    if(await hide.count()===1)await act(ui,hide);
    else if(await pressed.count()===1)await act(ui,pressed);
    else if(toggle)await act(ui,toggle);
    else await press(ui,/^(?:compare|overlay|comparison|show reference)\b/i);
    await p.waitForTimeout(130);
    await drawing(ui,trial);
    assert.ok(!await overlay(ui),'Both outlines remained on screen after dismissing comparison.');
    await choices(ui);await closeDialog(ui);
  }


  async function start(ui){
    const p=ui.p;
    const version=await p.locator('[ng-version]').first().getAttribute('ng-version');
    if(!version)unknown('Inspect the Angular editor entry.');
    await paste(ui,original);await showCanvas(ui);
    await act(ui,title(p,'Zoom to Fit'));await p.waitForTimeout(135);
    await drawing(ui,original);
    await pane(ui);
    assert.equal(Number(await q(p).inputValue()),25.25);
    ui.obs.actions.push({view:ui.view,angular:version,action:'Fit and inspect original quadratic command'});
  }
  async function first(ui){
    await save(ui,a);await choices(ui,[a]);await closeDialog(ui);
    await drawing(ui,original);
  }
  async function second(ui){
    await paste(ui,trial);await save(ui,b);await choices(ui);await closeDialog(ui);await drawing(ui,trial);
  }
  // Probe native behavior independently. This evidence cannot award a named-choice outcome.
  await workflow('desktop',async ui=>{
    const p=ui.p;
    obs.engine={};
    await start(ui);obs.engine.editor=true;
    const before=await drawing(ui,original);
    await act(ui,title(p,'Zoom Out'));await p.waitForTimeout(135);
    const after=await drawing(ui,original);
    obs.engine.zoom={before:before.width,after:after.width};
    await paste(ui,trial);await engineEdit(ui);obs.engine.undoRedo=true;
    await paste(ui,trial);await exportSVG(ui,'native-control');obs.engine.svg=true;
    await saveOpen(ui);obs.engine.saveOpen=true;
  },{stage:'engine'});
  const done=[];
  await workflow('desktop',async ui=>{
    await shot(ui);
    const created=await sequence(ui,check,{
      editor:()=>start(ui),
      original:()=>first(ui),
      trial:()=>second(ui)
    });
    if(!created)return;
    const compared=await check('compare',()=>pair(ui),ui);
    if(compared)await check('dismiss',()=>dismiss(ui),ui);
    const restored=await check('reload',async()=>{await reopen(ui);await both(ui)},ui);
    if(restored&&compared)done.push('desktop');
    if(!restored)return;
    await check('independence',async()=>{
      await restore(ui,a,original);await paste(ui,draft);await both(ui);
    },ui);
    await check('collision',async()=>{
      await paste(ui,draft);await save(ui,a,true);await both(ui);
    },ui);
    await check('undo-redo',async()=>{
      await restore(ui,b,trial);await engineEdit(ui);await both(ui);
    },ui);
    await check('svg',async()=>{
      await restore(ui,b,trial);await compare(ui);
      const button=title(ui.p,'Download as SVG');
      if(!await button.isVisible()||!await button.isEnabled())await dismiss(ui);
      await exportSVG(ui,'with-reference');
    },ui);
    await check('save-open',async()=>{
      if(await overlay(ui))await dismiss(ui);
      await restore(ui,b,trial);await saveOpen(ui);await both(ui);
    },ui);
  });
  for(const view of ['mobile','short'])await workflow(view,async ui=>{
    await shot(ui);
    await start(ui);await first(ui);await second(ui);await pair(ui);
    await dismiss(ui);await restore(ui,a,original);await pane(ui);
    if(!await path(ui.p).isEditable())unknown('Inspect the restored mobile Path field.');
    assert.equal(await overflow(ui.p),0);
    done.push(view);
  },{stage:'responsive'});
  await check('responsive-keyboard',async()=>{
    await session('desktop',async ui=>{
      await paste(ui,original);await save(ui,a);await closeDialog(ui);
      await paste(ui,trial);await restore(ui,a,original);
    },{keyboard:true});
    responsive({report,obs},done);
  });
}
