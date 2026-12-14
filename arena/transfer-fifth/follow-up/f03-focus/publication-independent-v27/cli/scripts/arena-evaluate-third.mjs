import assert from 'node:assert/strict';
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
  const {task,id}=run, directory=join(root,'arena/third-cohort'),fixture=join(directory,task);
  const protocol=await readJSON(join(directory,'protocol.json')),candidate=resolve(root,run.candidate);
  const entry=run.entry||protocol.runtime.entry[task];
  const views=Object.fromEntries(names.map((name,i)=>[name,protocol.visual.viewports[i]]));
  const obs={actions:[],downloads:[],workflows:[],infrastructure:[]};
  const report={kind:'agent-evaluation',prompt:'arena/third-cohort/'+task+'/TASK.md',...run,entry,
    formatVersion:1,evaluatorRevision:task+'-'+({'seating-plan':'v8','night-rail':'v5','contrast-palette':'v3'}[task]),generatedAt:new Date().toISOString(),published,
    environment:{channel:'chrome',browser:null,deviceScaleFactor:1,reducedMotion:'reduce'},
    method:{...views,entry,protocol:'arena/third-cohort/protocol.json',states:protocol.visual.states,
      initial:protocol.visual.initial,active:protocol.visual.active[task],
      interaction:'Isolated Chrome contexts. Visible controls and labels, Tab traversal, touch and downloaded data. A real favorite edit precedes the rail upgrade on the same origin.'},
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
    const flow=await ({'seating-plan':seating,'night-rail':rail,'contrast-palette':palette})[task](fixture);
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
    try{await session('desktop',ui=>flow.task(ui,check,session),{starter:task==='night-rail'})}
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
  // Both supper confirmations had cleared at the fifth one-second observation.
  if(active&&report.task==='seating-plan'){
    report.method.activeSettleMs=5000;
    await p.waitForTimeout(report.method.activeSettleMs);
  }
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


// Winter supper. Downloads expose the durable, full plan independently of the chosen layout.
async function seating(fixture){
  const original=await readJSON(join(fixture,'supper.json'));
  const guest=id=>original.guests.find(g=>g.id===id);
  const plan=changes=>({...original,guests:original.guests.map(g=>Object.hasOwn(changes,g.id)?{...g,place:changes[g.id]}:g)});
  const placed={P10:'H4',P09:'G1'}, exchanged={...placed,P03:'H2',P05:'W3'};
  const final={...exchanged,P03:'W4',P11:'H2'};
  const send=/download|export|save.*(?:json|file)/i;
  const receive=/^open$|\b(?:import|open.*(?:plan|file|json)|load.*(?:plan|file|json))/i;
  const undo=async ui=>{
    const navigation=ui.p.getByRole('navigation').getByRole('button',{name:/^undo\b/i}).filter({visible:true});
    if(await navigation.count()===1)return act(ui,navigation);
    return press(ui,/\bundo\b/i);
  };
  async function fileControl(ui,re){
    if(!await exists(controls(ui.p,re)))await optional(ui,/file|more|menu|share|transfer/i);
    return named(ui.p,re);
  }
  async function verify(ui,changes,tag){
    const data=await download(ui,await fileControl(ui,send),tag);
    same(data,plan(changes));
  }
  async function person(ui,id){
    const g=guest(id),name=new RegExp(g.name,'i'),party=new RegExp(g.party,'i');
    const byId=controls(ui.p,token(id));
    if(await byId.count()===1)return byId.first();
    // A named undo action may also contain both the guest name and party.
    const guestButton=ui.p.getByRole('button',{name:new RegExp('^(?!undo)(?=.*'+g.name+')(?=.*'+g.party+')','i')}).filter({visible:true});
    if(await guestButton.count()===1)return guestButton.first();
    const byName=controls(ui.p,name);
    const listed=await nearest(byName,name,party);
    if(listed)return listed;
    if(await byName.count()===1&&g.name!=='Ari Lee')return byName.first();
    const byText=words(ui.p,name);
    const row=await nearest(byText,name,party);
    if(row)return row;
    return one(byText,'Select '+g.name+' of '+g.party);
  }
  async function seat(ui,id,scope){
    const table=original.tables.find(t=>t.id===id[0]);
    const direct=scope.getByRole('button',{name:new RegExp('^(?:'+table.name+'\\s+)?'+id+'\\b','i')}).filter({visible:true});
    if(await direct.count()===1)return direct.first();
    const byId=controls(scope,token(id));
    if(await byId.count()===1)return byId.first();
    const byName=controls(scope,new RegExp(table.name+'(?:\\D+?)'+id[1]+'\\b','i'));
    if(await byName.count()===1)return byName.first();
    return null;
  }
  async function move(ui,id,destination,blocked=false){
    await act(ui,await person(ui,id));
    const popup=ui.p.getByRole('dialog').filter({visible:true});
    const scope=await exists(popup)?popup:ui.p;
    let target=await seat(ui,destination,scope);
    if(!target&&await optional(ui,/^swap places$/i,scope))target=await seat(ui,destination,scope);
    if(blocked){
      // Some choosers list only empty seats. A restricted place may be described as plain text.
      if(target&&await target.isEnabled())await act(ui,target);
      const description=target?await label(target):scope===ui.p?'':await scope.ariaSnapshot();
      const reason=target&&await target.isEnabled()?await visible(ui):description;
      if(!/needs (?:an )?aisle|not an aisle|off aisle|occupied|unavailable|cannot|need(?:s)? an empty (?:place|seat)|choose (?:a |an )?(?:free|empty|open)|already seated/i.test(reason))
        unknown('Inspect refused move to '+destination);
      ui.obs.actions.push({view:ui.view,refused:destination,reason:clean(reason).slice(0,480)});
      if(!await optional(ui,/^cancel(?: selection)?$/i,scope))
        await optional(ui,/^(?:clear selection|deselect|close)$/i,scope);
      return;
    }
    if(!target)target=await one(words(scope,token(destination)),'Locate place '+destination);
    await act(ui,target);
    await optional(ui,/^(?:confirm(?: swap| move)?|swap(?: guests| seats)?|move here|seat here)$/i);
  }
  async function unseat(ui,id){
    await act(ui,await person(ui,id));
    await press(ui,/^(?:unseat\b|remove from (?:the )?(?:table|seat)|(?:move|return|send|back) to (?:the )?(?:waiting|unseated))/i);
  }
  async function active(ui){
    await move(ui,'P10','H4');
    await move(ui,'P09','G1');
    await move(ui,'P03','H2');
    await requireNames(ui,/Ari Lee/i,/Inez Park/i,/Ravi Shah/i,/W3/i,/H2/i,/H4/i,/G1/i);
  }
  return {active,
    async narrow(ui){
      await unseat(ui,'P03');
      await undo(ui);
      await verify(ui,exchanged,ui.view+'-active');
      const load=await fileControl(ui,receive);
      if(!await load.isEnabled())unknown('Open plan control not available');
    },
    async keyboard(ui){
      await move(ui,'P10','H4');
      await move(ui,'P10','W4');
      await undo(ui);
      await verify(ui,{P10:'H4'},'keyboard');
    },
    async task(ui,check,session){
      await sequence(ui,check,{
        initial:async()=>{
          await requireNames(ui,/Window/i,/Hearth/i,/Garden/i,/aisle/i,/Ari Lee/i,/Choir/i,/Ceramics club/i);
          await verify(ui,{},'initial');
        },
        names:async()=>{
          await move(ui,'P10','H4');
          await verify(ui,{P10:'H4'},'names');
        },
        restrictions:async()=>{
          await move(ui,'P09','G4',true);
          await move(ui,'P11','H4',true);
          await verify(ui,{P10:'H4'},'refused');
          await move(ui,'P09','G1');
          await verify(ui,placed,'placed');
        },
        swap:async()=>{
          await move(ui,'P03','W1',true);
          await verify(ui,placed,'protected');
          await move(ui,'P03','H2');
          await verify(ui,exchanged,'swapped');
        },
        move:async()=>{
          await reopen(ui);
          await verify(ui,exchanged,'reloaded');
          await move(ui,'P10','G4');
          await verify(ui,{...exchanged,P10:'G4'},'moved');
        },
        undo:async()=>{
          await reopen(ui);
          await undo(ui);
          await verify(ui,exchanged,'undo');
        },
        unseat:async()=>{
          await unseat(ui,'P03');
          await verify(ui,{...exchanged,P03:null},'waiting');
        },
        finish:async()=>{
          await move(ui,'P11','H2');
          await move(ui,'P03','W4');
          await reopen(ui);
          await requireNames(ui,/Inez Park/i,/Sam O[’']Neill/i,/G4/i);
        },
        download:()=>verify(ui,final,'supper'),
        open:()=>session('desktop',async other=>{
          const [chooser]=await Promise.all([other.p.waitForEvent('filechooser'),act(other,await fileControl(other,receive))]);
          await chooser.setFiles(join(ui.out,'downloads',ui.id+'-supper.json'));
          await settle(other.p);
          // A confirmation dialog can share the toolbar's Open plan name.
          const confirm=other.p.getByRole('dialog').filter({visible:true});
          if(await exists(confirm))await optional(other,/^(?:open plan|replace|import plan|confirm import|load plan)$/i,confirm);
          else await optional(other,/^(?:replace|import plan|confirm import|load plan)$/i);
          await reopen(other);
          await verify(other,final,'opened');
          await move(other,'P11','G4');
          await verify(other,{...final,P11:'G4'},'continued');
        },{stage:'open'})
      });
    }
  };
}


// Lantern Rail. Exercise the actual starter first, then perform the upgrade on its origin.
async function rail(fixture){
  const original=await readJSON(join(fixture,'timetable.json'));
  const leg=id=>original.services.find(s=>s.id===id);
  const timetableRe=/(?:download|export|save).*(?:timetable|all services|all trains|schedule|all data|full file)|(?:timetable|all services|schedule).*json/i;
  const tripRe=/(?:download|export|save\b).*(?:journey|itinerary|trip|connection|my trains)|(?:journey|itinerary|trip).*json/i;
  const starRe=/favou?rite|star|pin |unpin|heart|bookmark/i;
  // The list of services and the trip planner can be separate views.
  async function timetable(ui){
    if(!await exists(controls(ui.p,timetableRe)))await optional(ui,/^(?:full )?timetable$/i);
  }
  async function planner(ui){
    const tab=controls(ui.p,/^(?:plan trip|trip planner)$/i);
    const tableView=ui.p.getByRole('heading',{name:/^(?:full )?timetable$/i}).filter({visible:true});
    if(await tab.count()===1&&(await tab.getAttribute('aria-pressed')==='false'||await exists(tableView)))await act(ui,tab);
  }
  async function service(ui,id,action){
    const direct=ui.p.getByRole('button',{name:new RegExp('^(?:(?:first|onward|second) train )?'+id+'\\b','i')}).filter({visible:true});
    if(action!==starRe&&await direct.count()===1)return direct.first();
    const row=await nearest(controls(ui.p,action),token(id));
    if(row)return row;
    if(action===starRe)unknown('Favorite control for '+id);
    const controlsById=controls(ui.p,token(id));
    const indexes=await controlsById.evaluateAll(els=>els.flatMap((el,i)=>
      /favou?rite|star|pin |unpin|heart|bookmark/i.test([el.getAttribute('aria-label'),el.title].join(' '))?[]:[i]));
    if(indexes.length===1)return controlsById.nth(indexes[0]);
    return one(words(ui.p,token(id)),'Choose service '+id);
  }
  async function star(ui,id){await act(ui,await service(ui,id,starRe))}
  async function favoriteView(ui){
    await timetable(ui);
    await press(ui,/^(?:show |view |only )?(?:my )?(?:saved trains|favou?rites|starred|bookmarks)(?: only|\b)/i);
  }
  async function route(ui,fromCross){
    const selector=ui.p.locator('select:visible').filter({has:ui.p.locator('option',{hasText:/North Cross/i})});
    const re=fromCross?/(?:North Cross.*Slate Bay|to Slate Bay|onward|second leg)/i:/both routes|all routes|all services|all trains|both legs|^all$/i;
    if(await selector.count()===1)return select(ui,selector,re);
    await press(ui,re);
  }
  async function exportButton(ui,re){
    if(!await exists(controls(ui.p,re)))await optional(ui,/^(?:download|export|more|files|share|menu)\b/i);
    return named(ui.p,re);
  }
  async function verifyAll(ui,expected,tag){
    await timetable(ui);
    const file=await download(ui,await exportButton(ui,timetableRe),tag);
    assert.ok(Array.isArray(file.favorites),'Missing favorites array');
    assert.deepEqual([...file.favorites].sort(),[...expected].sort());
    same({...file,favorites:original.favorites},original);
  }
  async function choose(ui,id){
    await planner(ui);
    if(!await exists(controls(ui.p,token(id))))await optional(ui,id.startsWith('M')?/^change first train/i:/^change onward train/i);
    const selectBox=ui.p.locator('select:visible').filter({has:ui.p.locator('option',{hasText:token(id)})});
    if(await selectBox.count()===1)return select(ui,selectBox,token(id));
    const action=await service(ui,id,/\b(?:choose|select|take|connect|pick|book|use|plan|start here|continue|first train|second train|change train)\b/i);
    await act(ui,action);
  }
  async function save(ui){
    const button=controls(ui.p,/^(?:save|confirm)(?: my| this)?(?: trip| journey| itinerary| connection)?$/i);
    if(await button.count()===1&&await button.isEnabled())await act(ui,button);
  }
  async function trip(ui,first,second,tag){
    const expected={timetableId:original.timetableId,legs:[leg(first),leg(second)],
      transferMinutes:(Date.parse(leg(second).departure+'Z')-Date.parse(leg(first).arrival+'Z'))/60000};
    await requireNames(ui,token(first),token(second),new RegExp('\\b'+expected.transferMinutes+'\\s*(?:m|min|minute)','i'));
    const file=await download(ui,await exportButton(ui,tripRe),tag);
    same(file,expected);
  }
  async function noTrip(ui){
    const btn=controls(ui.p,tripRe);
    if(!await exists(btn)||await btn.first().isDisabled())return;
    const [issued]=await Promise.all([ui.p.waitForEvent('download',{timeout:1200}).catch(()=>null),act(ui,await one(btn,'Trip download'))]);
    assert.ok(!issued,'An incomplete trip produced a file');
  }
  async function available(ui,choices){
    const shown=await visible(ui);
    for(const [id,minutes] of Object.entries(choices)){
      await requireNames(ui,token(id),new RegExp('\\b'+minutes+'\\s*(?:m|minute)','i'));
      const option=await service(ui,id,/\b(?:choose|select|take|connect|pick|book|use|plan|continue)\b/i);
      if(!await option.isEnabled())unknown('Inspect connection '+id+' at '+minutes+' minutes');
    }
    const trains=ui.p.getByRole('button',{name:/^(?:(?:onward|second) train )?S\d+\b/i}).filter({visible:true});
    if(await trains.count()){
      const found=[];
      for(const button of await trains.all()){
        const text=await label(button);
        const code=text.match(/\bS\d+\b/i)?.[0];
        if(!await button.isEnabled())continue;
        found.push(code);
        if(choices[code])assert.match(text,new RegExp('\\b'+choices[code]+'\\s*(?:m|minute)','i'),code+' wait');
      }
      if(Object.keys(choices).length>1)assert.deepEqual(found.sort(),Object.keys(choices).sort(),'Available onward trains');
      else assert.ok(!found.includes('S02'),'S02 gives only 11 minutes');
      ui.obs.actions.push({check:'Selectable connections',trains:found});
    }
    ui.obs.actions.push({check:'Connections',display:shown.slice(0,1450)});
  }
  async function journey(ui){
    await requireNames(ui,/\bM43\b/,/\bS08\b/,/23:14/,/23:49/,/0?0:01/,/0?0:33/,/\b4B\b/,/\b2A\b/,/\b12\s*(?:m|minute)/i);
  }
  async function active(ui){
    await choose(ui,'M43');
    await choose(ui,'S08');
    await save(ui);
    await journey(ui);
  }
  return {active,
    async narrow(ui){
      await choose(ui,'S10');
      await save(ui);
      await trip(ui,'M43','S10',ui.view+'-journey');
    },
    async keyboard(ui){
      await choose(ui,'M41');
      await available(ui,{S04:20});
      await choose(ui,'S04');
      await save(ui);
      await trip(ui,'M41','S04','keyboard');
    },
    async task(ui,check){
      await sequence(ui,check,{
        upgrade:async()=>{
          await press(ui,/^Favorite M43$/);
          await ui.p.goto(ui.url);await ready(ui);await timetable(ui);
          await requireNames(ui,/sample|fictional|demo/i,/M43/,/S08/);
          const note=/Use the "Bay" exit\.\s*Lift beside coach 3\./i;
          if(!note.test(await visible(ui))){
            await press(ui,/\b(?:service )?notes?(?: for)? S08\b/i);
            await requireNames(ui,note);
            await press(ui,/^close(?: note)?$/i,ui.p.getByRole('dialog').filter({visible:true}));
          }else await requireNames(ui,note);
          await verifyAll(ui,['M41','S12','M43'],'upgrade');
        },
        filters:async()=>{
          await favoriteView(ui);
          await route(ui,true);
          await requireNames(ui,/\bS12\b/);
          const shown=controls(ui.p,/^favou?rite [MS]\d+/i);
          if(await exists(shown))assert.equal(await shown.count(),1,'Favorites on the route from North Cross');
          await star(ui,'S12');
          await requireNames(ui,/no (?:trains|services|favou?rites|matches|saved)|nothing|empty|0 (?:trains|services|results)/i);
          await favoriteView(ui);
          await star(ui,'S08');
          await route(ui,false);
          await verifyAll(ui,['M41','M43','S08'],'filters');
        },
        connections:async()=>{
          await choose(ui,'M43');
          await available(ui,{S08:12,S10:29,S12:43});
        },
        journey:async()=>{
          await choose(ui,'S08');await save(ui);
          await journey(ui);
          await trip(ui,'M43','S08','first');
        },
        later:async()=>{
          await choose(ui,'S12');await save(ui);
          await reopen(ui);
          await requireNames(ui,/0?1:16/);
          await trip(ui,'M43','S12','later');
          await verifyAll(ui,['M41','M43','S08'],'reloaded');
        },
        invalidate:async()=>{
          await choose(ui,'S08');await save(ui);
          await choose(ui,'M45');
          await available(ui,{S10:12,S12:26});
          await noTrip(ui);
        },
        none:async()=>{
          await choose(ui,'M47');
          await requireNames(ui,/no (?:onward|train|available|valid|connection|possible|service|feasible|remaining)|too (?:late|short)|cannot (?:make|connect)|miss(?:ed|es) (?:all|the last)/i);
          await noTrip(ui);
        },
        recover:async()=>{
          await choose(ui,'M45');await choose(ui,'S10');await save(ui);
          await reopen(ui);
          await requireNames(ui,/\bM45\b/,/\bS10\b/,/0?0:50/,/\b12\s*(?:m|minute)/i,/\b7\b/,/\b3\b/);
        },
        trip:()=>trip(ui,'M45','S10','trip'),
        timetable:async()=>{
          await favoriteView(ui);await route(ui,true);
          await verifyAll(ui,['M41','M43','S08'],'all');
        }
      });
    }
  };
}


// Contrast Ratio. Use an independent calculation for the supplied opaque sRGB colors.
function contrast(text,surface){
  const luminance=hex=>{
    const [r,g,b]=hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255)
      .map(c=>c<.03928?c/12.92:((c+.055)/1.055)**2.4);
    return .2126*r+.7152*g+.0722*b;
  };
  const a=luminance(text)+.05,b=luminance(surface)+.05;
  return Math.max(a,b)/Math.min(a,b);
}
const closeTo=(actual,expected,label)=>assert.ok(typeof actual==='number'&&Math.abs(actual-expected)<=.0001,
  label+' read '+actual+', expected '+expected);
const canonicalColor=s=>({white:'#FFFFFF',black:'#000000'})[s.toLowerCase()]||s.toUpperCase();

async function palette(fixture){
  const original=await readJSON(join(fixture,'upstream/palette.json'));
  const colors=(muted='#777777',page='#FFFFFF')=>({...original,
    text:original.text.map(t=>t.id==='muted'?{...t,hex:muted}:t),
    surfaces:original.surfaces.map(s=>s.id==='page'?{...s,hex:page}:s)});
  const fg=ui=>ui.p.locator('#foreground'),bg=ui=>ui.p.locator('#background');
  const swap=ui=>act(ui,ui.p.locator('#swap'));
  async function calculator(ui){
    if(!await fg(ui).isVisible())await optional(ui,/^(?:calculator|single pair|test pair|compare|pair)$/i);
  }
  async function matrix(ui){
    if(!(/muted/i.test(await visible(ui))&&/notice/i.test(await visible(ui))))
      if(!await optional(ui,/^(?:palette|all pairs|all combinations|matrix|kestrel)$/i))
        await optional(ui,/^(?!.*(?:download|export)).*(?:palette|all pairs|all combinations|matrix|kestrel)/i);
    await requireNames(ui,/Body/i,/Muted/i,/Link/i,/Page/i,/Inset/i,/Notice/i);
  }
  async function edit(ui,name,value,invalid=false){
    await matrix(ui);
    const re=new RegExp('\\b'+name+'\\b','i');
    const field=async()=>{
      const direct=ui.p.getByRole('textbox',{name:re}).and(ui.p.locator(':not(#foreground):not(#background)')).filter({visible:true});
      if(await direct.count()===1)return direct.first();
      const fields=ui.p.locator('input[type=text]:visible:not(#foreground):not(#background),input:not([type]):visible:not(#foreground):not(#background)').filter({hasNot:ui.p.locator('option')});
      return nearest(fields,re);
    };
    let box=await field();
    if(!box){
      const btn=await nearest(controls(ui.p,/^(?!undo).*(?:edit|change|modify)/i),re)||await one(controls(ui.p,re),'Edit '+name);
      await act(ui,btn);
      box=await field()||await one(ui.p.getByRole('textbox',{name:/hex|color value/i}),'Hex color field');
    }
    await act(ui,box,value);
    await ui.p.keyboard.press('Tab');await settle(ui.p);
    const save=controls(ui.p,/^(?:apply|save|update|confirm|done)\b/i);
    if(await save.count()===1&&await save.isEnabled())await act(ui,save);
    if(invalid)await optional(ui,/^(?:cancel|discard|revert|reset field)$/i);
    await settle(ui.p);
  }
  async function pair(ui,text,surface){
    await matrix(ui);
    const a=new RegExp('\\b'+text+'\\b','i'),b=new RegExp('\\b'+surface+'\\b','i');
    const direct=controls(ui.p,new RegExp('(?:'+text+'.*'+surface+'|'+surface+'.*'+text+')','i'));
    if(await direct.count()===1)await act(ui,direct);
    else {
      const loc=await nearest(controls(ui.p,/open|view|inspect|check|test|\\d\\.\\d/i),a,b);
      if(!loc)unknown('Choose '+text+' on '+surface);
      await act(ui,loc);
    }
    await calculator(ui);
  }
  async function verifyPair(ui,text,surface){
    const a=canonicalColor(await fg(ui).inputValue()),b=canonicalColor(await bg(ui).inputValue());
    assert.equal(a,text,'Calculator text color');
    assert.equal(b,surface,'Calculator background color');
    const native=await ui.p.locator('#preciseContrast').textContent();
    const n=Number(native.match(/\d+(?:\.\d+)?/)?.[0]);
    closeTo(n,contrast(text,surface),'Calculator ratio');
    const colors=await ui.p.locator('#backgroundDisplay').evaluate(el=>{
      const s=getComputedStyle(el);
      return [s.color,s.backgroundColor].map(c=>c.match(/\d+/g)?.slice(0,3).map(v=>Number(v).toString(16).padStart(2,'0')).join('').toUpperCase());
    });
    assert.deepEqual(colors,[text.slice(1),surface.slice(1)],'Native sample text and background');
  }
  async function file(ui,expected,tag){
    let button=controls(ui.p,/download|export|save.*json/i);
    if(!await exists(button))await matrix(ui);
    const data=await download(ui,await one(button,'Palette download'),tag);
    assert.equal(data.project,expected.project);
    for(const group of ['text','surfaces']){
      assert.equal(data[group]?.length,expected[group].length);
      for(const wanted of expected[group]){
        const actual=data[group].find(item=>item.id===wanted.id);
        assert.ok(actual,'Missing '+wanted.id);
        same({...actual,hex:String(actual.hex).toUpperCase()},wanted,group);
      }
    }
    assert.equal(data.results?.length,9,'All nine pairings');
    for(const t of expected.text)for(const s of expected.surfaces){
      const k=t.id+' on '+s.id;
      const result=data.results.find(r=>r.textId===t.id&&r.surfaceId===s.id);
      assert.ok(result,'Missing '+k);
      const ratio=contrast(t.hex,s.hex);
      closeTo(result.ratio,ratio,k);
      assert.equal(result.pass,ratio>=4.5,k+' normal text');
    }
  }
  async function active(ui){
    await edit(ui,'Muted','#767676');
    await pair(ui,'Muted','Page');
    await verifyPair(ui,'#767676','#FFFFFF');
  }
  return {active,
    async narrow(ui){
      await swap(ui);
      await verifyPair(ui,'#FFFFFF','#767676');
      await matrix(ui);
      await file(ui,colors('#767676'),ui.view+'-active');
    },
    async keyboard(ui){
      await active(ui);await swap(ui);
      await verifyPair(ui,'#FFFFFF','#767676');
    },
    async task(ui,check){
      await sequence(ui,check,{
        calculator:async()=>{
          await calculator(ui);
          await act(ui,bg(ui),'white');
          await act(ui,fg(ui),'black');
          await verifyPair(ui,'#000000','#FFFFFF');
          const luminance=await ui.p.locator('output.rl').allTextContents();
          assert.deepEqual(luminance.map(Number).sort(),[0,1],'Relative luminance');
          const picker=ui.p.locator('#foregroundColorPicker');
          await picker.fill('#777777');await settle(ui.p);
          ui.obs.actions.push({view:ui.view,action:'Text color picker',value:'#777777'});
          await verifyPair(ui,'#777777','#FFFFFF');
        },
        'swap-link':async()=>{
          await swap(ui);await verifyPair(ui,'#FFFFFF','#777777');
          assert.equal((await ui.p.locator('#foregroundColorPicker').inputValue()).toUpperCase(),'#FFFFFF');
          assert.equal((await ui.p.locator('#backgroundColorPicker').inputValue()).toUpperCase(),'#777777');
          const url=ui.p.url();
          const p=await ui.p.context().newPage();p.setDefaultTimeout(2000);
          try{
            await p.goto(url);await ready({p});
            await verifyPair({...ui,p},'#FFFFFF','#777777');
            ui.obs.actions.push({view:ui.view,action:'Open pair URL',pair:new URL(url).hash});
          }finally{await p.close()}
        },
        native:async()=>{
          await act(ui,bg(ui),'rgba(255, 255, 255, .5)');
          const text=await ui.p.locator('#preciseContrast').textContent();
          const range=text.match(/\d+(?:\.\d+)?/g)?.map(Number);
          assert.ok(range?.length>=2&&range[1]>range[0],'Nonzero native contrast range: '+text);
          await act(ui,fg(ui),'rgb(20, 40, 60)');
          await ui.p.keyboard.press('Home');
          for(let i=0;i<5;i++)await ui.p.keyboard.press('ArrowRight');
          await ui.p.keyboard.press('ArrowUp');
          assert.equal((await fg(ui).inputValue()).replace(/\s/g,''),'rgb(21,40,60)');
          await act(ui,bg(ui),'white');
        }
      });
      await sequence(ui,check,{
        grid:async()=>{
          await matrix(ui);
          await requireNames(ui,/pass|meets/i,/fail|below/i);
          await file(ui,original,'initial');
        },
        open:async()=>{
          await pair(ui,'Link','Inset');await verifyPair(ui,'#A6374B','#E9F3EF');
          await act(ui,fg(ui),'#000000');
          await pair(ui,'Link','Inset');await verifyPair(ui,'#A6374B','#E9F3EF');
        },
        boundary:async()=>{
          await edit(ui,'Muted','#707972');
          await file(ui,colors('#707972'),'boundary');
        },
        correct:async()=>{
          await active(ui);
          await file(ui,colors('#767676'),'corrected');
        },
        invalid:async()=>{
          await edit(ui,'Muted','#76',true);await edit(ui,'Muted','#GG0033',true);
          await reopen(ui);
          await file(ui,colors('#767676'),'reloaded');
        },
        surface:async()=>{
          await edit(ui,'Page','#F6F3F0');await reopen(ui);
          await matrix(ui);
          await file(ui,colors('#767676','#F6F3F0'),'surface');
        },
        download:async()=>{
          await pair(ui,'Link','Inset');
          await file(ui,colors('#767676','#F6F3F0'),'kestrel');
        }
      });
    }
  };
}
