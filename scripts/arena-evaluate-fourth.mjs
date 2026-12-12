import assert from 'node:assert/strict';
import {courtScore} from './arena-fourth-court.mjs';
import {bakeryPickup} from './arena-fourth-bakery.mjs';
import {trailSigns} from './arena-fourth-trail.mjs';
import {createServer} from 'node:http';
import {readFile,mkdir,cp,readdir} from 'node:fs/promises';
import {resolve,join,extname,relative,dirname,sep,basename} from 'node:path';
import {chromium} from 'playwright';

const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
  '.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg',
  '.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.ico':'image/x-icon','.avif':'image/avif'};
const readJSON=async file=>JSON.parse(await readFile(file,'utf8'));
const clean=s=>s.replace(/\s+/g,' ').trim();
const noteError=e=>e.message.replace(/\u001b\[[0-9;]*m/g,'').slice(0,740);
const unknown=why=>{throw new Error(why)};
const names=['desktop','mobile','short'];
const settle=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const outcome=e=>({status:e instanceof assert.AssertionError?'failed':'unassessed',detail:noteError(e)});

// Serve an unmodified starter and a submitted static directory on the same temporary origin.
function localServer(fixture,submitted){
  return createServer(async(req,res)=>{
    try{
      const url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const starter=url.startsWith('/_starter/'), base=starter?fixture:submitted;
      const path=starter?url.slice(9):url;
      const file=resolve(base,'.'+path+(path.endsWith('/')?'index.html':'')), local=relative(base,file);
      if(local==='..'||local.startsWith('..'+sep)){res.writeHead(403);res.end();return}
      res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');
      res.end(await readFile(file));
    }catch{res.writeHead(404);res.end()}
  });
}

export async function evaluateDomain(run,{root,out,published=false,publishSource=false,starterDirectory=null}){
  const {task,id}=run, directory=join(root,'arena/fourth-cohort'),fixture=join(directory,task);
  const protocol=await readJSON(join(directory,'protocol.json')),candidate=resolve(root,run.candidate);
  const entry=run.entry||protocol.runtime.entry[task];
  const views=Object.fromEntries(names.map((name,i)=>[name,protocol.visual.viewports[i]]));
  const obs={actions:[],downloads:[],workflows:[],infrastructure:[]};
  const report={kind:'agent-evaluation',prompt:'arena/fourth-cohort/'+task+'/TASK.md',...run,entry,
    formatVersion:1,evaluatorRevision:task+'-'+({'court-score':'v3','bakery-pickup':'v4','trail-signs':'v3'}[task]),generatedAt:new Date().toISOString(),published,
    environment:{channel:'chrome',browser:null,deviceScaleFactor:1,reducedMotion:'reduce'},
    method:{...views,entry,protocol:'arena/fourth-cohort/protocol.json',states:protocol.visual.states,
      initial:protocol.visual.initial,active:protocol.visual.active[task],
      interaction:'Isolated Chrome contexts. Visible controls and labels, Tab traversal, touch and downloaded data. A real order collection precedes the bakery upgrade on the same origin.'},
    generation:{seconds:null,inputTokens:null,outputTokens:null,totalTokens:null,costUSD:null,...run.generation},
    timing:{clockOrigin:null,startedAt:null,finishedAt:null,builderObservedWorkingSeconds:null,method:null,assistance:null,interruptions:null,...run.timing},
    checks:protocol.tasks[task].map(([key,name])=>({key,name,status:'unassessed'})),
    observations:obs,screenshots:{},activeScreenshots:{},visualVotes:[],consoleErrors:[]};
  const server=localServer(starterDirectory||fixture,join(candidate,dirname(entry)));
  let browser,origin;
  async function session(view,fn,{keyboard=false,starter=false,stage='task'}={}){
    const context=await browser.newContext({viewport:views[view],reducedMotion:'reduce',deviceScaleFactor:1,
      hasTouch:view!=='desktop',acceptDownloads:true});
    try{
      await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
      const p=await context.newPage();
      p.setDefaultTimeout(2000);
      p.setDefaultNavigationTimeout(12000);
      const ui={p,view,mode:keyboard?'keyboard':view==='desktop'?'mouse':'touch',obs,out,id,report,url:origin+'/'+basename(entry)};
      p.on('pageerror',e=>{if(report.consoleErrors.length<8)report.consoleErrors.push(noteError(e))});
      p.on('dialog',async dialog=>{
        obs.actions.push({dialog:dialog.message(),answer:'accept'});await dialog.accept();
      });
      const response=await p.goto(starter?origin+'/_starter/index.html':ui.url);
      if(!response.ok())unknown(response.status()+' opening '+response.url());
      await ready(ui);
      try{return await fn(ui)}catch(error){await evidence(ui,stage);throw error}
    }catch(e){obs.workflows.push({view,stage,...outcome(e)});throw e}
    finally{await context.close()}
  }
  const check=async(key,fn,ui)=>{
    const item=report.checks.find(c=>c.key===key),start=performance.now();
    if(!item)throw new Error('Unknown protocol outcome '+key);
    try{await fn();item.status='passed'}
    catch(error){
      Object.assign(item,outcome(error));
      if(ui)await evidence(ui,key);
    }
    item.seconds=+((performance.now()-start)/1000).toFixed(3);
    return item.status==='passed';
  };
  try{
    await mkdir(join(out,'images'),{recursive:true});
    await mkdir(join(out,'downloads'),{recursive:true});
    await new Promise((done,fail)=>server.once('error',fail).listen(0,'127.0.0.1',done));
    origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-dev-shm-usage']});
    report.environment.browser=browser.version();
    if('Google Chrome '+browser.version()!==protocol.runtime.primary)
      unknown('Expected '+protocol.runtime.primary+', got '+browser.version());
    const flow=await ({'court-score':courtScore,'bakery-pickup':bakeryPickup,'trail-signs':trailSigns})[task](fixture,{assert,readJSON,clean,noteError,unknown,settle,ready,reopen,overflow,sequence,controls,exists,one,named,words,label,visible,requireNames,nearest,focus,act,press,optional,select,download,same,token});
    // Capture each matched view independently. A blocked state retains its last reachable view.
    await check('responsive',async()=>{
      const problems=[];
      for(const view of names){
        try{
          await session(view,async ui=>{
            await shot(ui,false);
            let active=false;
            try{await flow.active(ui);active=true}
            finally{obs[view].activeReached=active;await shot(ui,true)}
            await flow.narrow(ui);
            obs[view].finalOverflowPx=await overflow(ui.p);
          },{stage:'responsive'});
        }catch(e){problems.push(e)}
        for(const [key,n] of Object.entries(obs[view]||{}))if(/overflowPx$/i.test(key)&&n>0)
          problems.push(new assert.AssertionError({message:view+' '+key+' = '+n}));
      }
      if(problems.length)throw problems.find(e=>e instanceof assert.AssertionError)||problems[0];
    });
    await check('keyboard',()=>session('desktop',flow.keyboard,{stage:'keyboard',keyboard:true}));
    try{await session('desktop',ui=>flow.task(ui,check,session),{starter:task==='bakery-pickup'})}
    catch(e){if(!obs.workflows.some(w=>w.stage==='task'))obs.infrastructure.push(noteError(e))}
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
  for(const row of report.checks)if(row.status==='unassessed'&&!row.detail)
    row.detail=obs.infrastructure[0]||obs.workflows.find(w=>w.stage==='task')?.detail||'No observation.';
  const count=s=>report.checks.filter(c=>c.status===s).length;
  report.summary={passed:count('passed'),failed:count('failed'),unassessed:count('unassessed'),total:report.checks.length};
  return report;
}

async function ready({p}){
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  await settle(p);
}
async function reopen(ui){
  await ui.p.reload();
  await ready(ui);
  ui.obs.actions.push({view:ui.view,action:'Reload'});
}
const overflow=p=>p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth));
async function shot({p,out,id,view,obs,report},active){
  const path='images/'+id+'-'+view+(active?'-active':'')+'.png';
  await settle(p);
  await p.screenshot({path:join(out,path),animations:'disabled'});
  (active?report.activeScreenshots:report.screenshots)[view]=path;
  (obs[view]??={})[active?'activeOverflowPx':'overflowPx']=await overflow(p);
}
async function evidence({p,view,obs,mode},step){
  if(p.isClosed())return;
  const visible=await p.locator('body').ariaSnapshot({timeout:900}).catch(()=>p.locator('body').innerText().catch(()=>''));
  (obs.unresolved??=[]).push({step,view,mode,visible:visible.slice(0,3300)});
}
async function sequence(ui,check,steps){
  for(const [key,fn] of Object.entries(steps)){
    if(await check(key,fn,ui))continue;
    const failed=ui.report.checks.find(r=>r.key===key);
    for(const row of ui.report.checks)if(Object.hasOwn(steps,row.key)&&row.seconds===undefined)
      row.detail='Stopped at '+key+'. '+failed.detail;
    return false;
  }
  return true;
}

// Adapt to the rendered controls. Missing or ambiguous selectors stay unassessed.
const controls=(scope,name)=>['button','link','menuitem','tab','checkbox','radio','switch','option','gridcell']
  .map(role=>scope.getByRole(role,{name})).reduce((a,b)=>a.or(b)).or(scope.getByTitle(name)).filter({visible:true});
const exists=async loc=>await loc.count()>0;
async function one(loc,reason){
  const n=await loc.count();
  if(n!==1)unknown(reason+' ('+n+' matches)');
  return loc.first();
}
const named=(scope,re)=>one(controls(scope,re),'Locate '+re);
const words=(scope,re)=>scope.getByText(re).filter({visible:true});
const label=async loc=>(await loc.ariaSnapshot()).split('\n')[0]||await loc.getAttribute('title')||clean(await loc.innerText());
async function visible(ui){
  const body=ui.p.locator('body');
  return clean((await body.innerText())+' '+(await body.ariaSnapshot()));
}
async function requireNames(ui,...patterns){
  const view=await visible(ui);
  for(const re of patterns)if(!re.test(view))unknown('Locate '+re+' in the working view');
}
// Match an action to its nearest ancestor carrying an unambiguous visible identity.
async function nearest(loc,pattern,context){
  const matches=await loc.evaluateAll((els,patterns)=>{
    const required=patterns.map(([r,f])=>new RegExp(r,f));
    const found=[];
    for(const [i,el] of els.entries()){
      let d=0;
      for(let a=el;a&&a!==document.body;a=a.parentElement,d++){
        const text=[a.getAttribute('aria-label'),a.title,a.innerText].join(' ');
        if(!required.every(re=>re.test(text)))continue;
        found.push([i,d]);break;
      }
    }
    return found;
  },[pattern,context].filter(Boolean).map(re=>[re.source,re.flags]));
  if(!matches.length)return null;
  const closest=Math.min(...matches.map(([,d])=>d));
  const best=matches.filter(([,d])=>d===closest);
  return best.length===1?loc.nth(best[0][0]):null;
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
  for(let i=0;i<120;i++){
    if(await loc.evaluate(el=>el===document.activeElement)){
      await settle(p);
      const after=await loc.evaluate(describe),name=await label(loc);
      const seen=await loc.evaluate(el=>{
        const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
        return el.contains(document.elementFromPoint(x,y));
      });
      const styleChange=JSON.stringify(after.styles)!==JSON.stringify(before.styles);
      ui.obs.actions.push({mode:'keyboard',focus:name,tabs:i,visible:seen,ring:after.ring,styleChange});
      if(!seen||!name.includes('"')||(!after.ring&&!styleChange))unknown('Inspect focus and accessible name at '+name);
      return;
    }
    await p.keyboard.press('Tab');
  }
  unknown('Could not reach '+await label(loc)+' using Tab');
}
async function act(ui,loc,value){
  const {p,mode,view,obs}=ui;
  await loc.waitFor({state:'visible'});
  const action=await label(loc);
  obs.actions.push({view,mode,action:action.slice(0,150),value});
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
async function optional(ui,re,scope=ui.p){
  const loc=controls(scope,re);
  if(!await exists(loc))return false;
  await act(ui,await one(loc,'Locate '+re));
  return true;
}
async function select(ui,loc,re){
  const choices=await loc.locator('option').allTextContents();
  const index=choices.findIndex(label=>re.test(label));
  if(index<0)unknown('No option matches '+re);
  ui.obs.actions.push({view:ui.view,mode:ui.mode,select:await label(loc),option:choices[index]});
  if(ui.mode==='keyboard'){
    await focus(ui,loc);
    await ui.p.keyboard.press('Home');
    for(let i=0;i<index;i++)await ui.p.keyboard.press('ArrowDown');
    await ui.p.keyboard.press('Enter');
  }else await loc.selectOption({index});
  await settle(ui.p);
}
async function download(ui,loc,file){
  const {p,obs,out,id}=ui;
  const [event]=await Promise.all([p.waitForEvent('download',{timeout:4200}),act(ui,loc)]);
  const path='downloads/'+id+'-'+file+'.json';
  await event.saveAs(join(out,path));
  obs.downloads.push({path,filename:event.suggestedFilename()});
  const body=await readFile(join(out,path),'utf8');
  try{return JSON.parse(body.replace(/^\uFEFF/,''))}catch{assert.fail(file+' is not valid JSON.')}
}
function same(data,expected,path='file'){
  if(Array.isArray(expected)){
    assert.ok(Array.isArray(data),path+' missing array');
    assert.equal(data.length,expected.length,path+' count '+data.length+', expected '+expected.length);
    for(const [i,x] of expected.entries())same(data[i],x,path+'['+i+']');
  }else if(expected&&typeof expected==='object'){
    for(const [k,v] of Object.entries(expected))same(data?.[k],v,path+'.'+k);
  }else{
    assert.equal(data,expected,path+' read '+JSON.stringify(data)+', expected '+JSON.stringify(expected));
  }
}
const token=id=>new RegExp('\\b'+id+'\\b','i');


