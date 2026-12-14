import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdir, readFile, copyFile, readdir} from 'node:fs/promises';
import {resolve, join, relative, extname, sep} from 'node:path';
import {chromium} from 'playwright';

const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp',
  '.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.wav':'audio/wav','.mp3':'audio/mpeg','.wasm':'application/wasm'};
const json=async path=>JSON.parse(await readFile(path,'utf8'));
const shortError=error=>error.message.replace(/\u001b\[[0-9;]*m/g,'').slice(0,480);
const button=(page,name)=>page.getByRole('button',{name});
const field=(page,name)=>page.getByRole('spinbutton',{name}).or(page.getByRole('textbox',{name}));
const settle=page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
function manual(reason){throw new Error(reason)}

async function operate(page,target,mode,value){
  await target.waitFor({state:'visible'});
  if(mode==='keyboard'){
    for(let i=0; i<60; i++){
      if(await target.evaluate(el=>el===document.activeElement)){
        if(value===undefined)return page.keyboard.press(await target.evaluate(el=>el.matches('input[type=radio],[role=radio]'))?'Space':'Enter');
        await page.keyboard.press('Control+a');
        return page.keyboard.type(value);
      }
      await page.keyboard.press('Tab');
    }
    manual('Check keyboard order for '+target);
  }
  if(value!==undefined){
    if(mode==='touch')await target.tap();
    return target.fill(value);
  }
  return mode==='touch'?target.tap():target.click();
}

async function publishFiles(from,to,report,prefix=''){
  await mkdir(to,{recursive:true});
  for(const entry of await readdir(from,{withFileTypes:true})){
    const name=entry.name;
    if(name.startsWith('.')||name==='node_modules')continue;
    if(entry.isDirectory())await publishFiles(join(from,name),join(to,name),report,prefix+name+'/');
    else if(entry.isFile()&&(mime[extname(name)]||['LICENSE','THIRD_PARTY_NOTICES.md'].includes(name))){
      await copyFile(join(from,name),join(to,name));
      report.sourceFiles.push(prefix+name);
    }
  }
}

export async function evaluateDomain(run,{root,out,published,publishSource,storagePrefix=''}){
  const {id,task}=run, fixture=join(root,'arena/tasks',task), candidate=resolve(root,run.candidate);
  const protocol=await json(join(root,'arena/domain-protocol.json'));
  const views=Object.fromEntries(protocol.visual.viewports.map((v,i)=>[['desktop','mobile','short'][i],v]));
  const audio=task==='audio-regions', entry=run.entry||(audio?'upstream/src/index.html':'index.html');
  const channel=process.env.BROWSER_CHANNEL||'chrome';
  const report={kind:'agent-evaluation',prompt:'arena/tasks/'+task+'/TASK.md',...run,
    formatVersion:1,evaluatorRevision:task+(audio?'-v1.10':task==='seed-library'?'-v1.4':'-v1.3'),published,generatedAt:new Date().toISOString(),
    environment:{browser:null,channel,deviceScaleFactor:1,reducedMotion:'reduce'},
    method:{...views,protocol:'arena/domain-protocol.json',entry,states:protocol.visual.states,
      interaction:'Fresh origins per run, fresh browser contexts per workflow. Phones use touch. Inspect downloads and reopened data.'},
    generation:{seconds:null,inputTokens:null,outputTokens:null,totalTokens:null,costUSD:null,...run.generation},
    checks:protocol.tasks[task].map(([key,name])=>({key,name,status:'unassessed',detail:'Requires independent operation.'})),
    screenshots:{},activeScreenshots:{},observations:{actions:[],downloads:[],infrastructure:[]},visualVotes:[],consoleErrors:[]};
  const obs=report.observations;
  const server=createServer(async(req,res)=>{
    try{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const target=resolve(candidate,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
      const rel=relative(candidate,target);
      if(rel==='..'||rel.startsWith('..'+sep)){res.writeHead(403);res.end();return}
      res.setHeader('Content-Type',mime[extname(target)]||'application/octet-stream');
      res.end(await readFile(target));
    }catch{res.writeHead(404);res.end()}
  });
  let browser,origin;
  async function check(key,fn){
    const row=report.checks.find(c=>c.key===key), start=performance.now();
    try{await fn();row.status='passed';delete row.detail}
    catch(error){
      row.status=error instanceof assert.AssertionError?'failed':'unassessed';
      row.detail=shortError(error);
    }
    row.seconds=+((performance.now()-start)/1000).toFixed(3);
    return row.status==='passed';
  }
  async function session(view,fn,storageState){
    const context=await browser.newContext({viewport:views[view],hasTouch:view!=='desktop',
      reducedMotion:'reduce',deviceScaleFactor:1,acceptDownloads:true,storageState});
    try{
      await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
      const page=await context.newPage();
      page.setDefaultTimeout(2300);
      page.setDefaultNavigationTimeout(12000);
      page.on('pageerror',e=>{if(report.consoleErrors.length<8)report.consoleErrors.push(shortError(e))});
      await page.goto(origin+'/'+entry+(audio?'?skipintro=1':''));
      await page.evaluate(()=>document.fonts.ready.then(()=>true));
      return await fn(page,view==='desktop'?'mouse':'touch');
    }finally{await context.close()}
  }
  async function shot(page,view,active=false){
    const path='images/'+id+'-'+view+(active?'-active':'')+'.png';
    await settle(page);
    await page.screenshot({path:join(out,path),animations:'disabled'});
    (active?report.activeScreenshots:report.screenshots)[view]=path;
    const info=obs[view]??={};
    info[active?'activeOverflowPx':'overflowPx']=await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth));
  }
  async function download(page,control,name){
    const [file]=await Promise.all([page.waitForEvent('download',{timeout:5000}),control.click()]);
    const path='downloads/'+id+'-'+name;
    await file.saveAs(join(out,path));
    obs.downloads.push({path,filename:file.suggestedFilename()});
    return readFile(join(out,path));
  }
  try{
    await mkdir(join(out,'images'),{recursive:true});
    await mkdir(join(out,'downloads'),{recursive:true});
    await new Promise((done,fail)=>server.once('error',fail).listen(0,'127.0.0.1',done));
    origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({channel,headless:true,args:['--disable-dev-shm-usage']});
    report.environment.browser=browser.version();
    const api={check,session,shot,download,obs,fixture,views,origin,report,storagePrefix};
    if(audio)await evaluateAudio(api);
    else await evaluateRecords(api);
  }catch(error){obs.infrastructure.push(shortError(error))}
  finally{
    try{await browser?.close()}
    finally{if(server.listening)await new Promise(done=>server.close(done))}
  }
  if(publishSource){
    const destination='candidates/'+id;
    report.sourceFiles=[];
    await publishFiles(candidate,join(out,destination),report);
    if(report.sourceFiles.includes(entry))report.source=destination+'/'+entry;
  }
  const count=s=>report.checks.filter(c=>c.status===s).length;
  report.summary={passed:count('passed'),failed:count('failed'),unassessed:count('unassessed'),total:report.checks.length};
  return report;
}

// The supplied records contain embedded commas, non-ASCII text and doubled quotes.
function rows(text,fields){
  const lines=text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/).map(line=>{
    const cells=[];
    for(const match of (line+',').matchAll(/(?:"((?:[^"]|"")*)"|([^,]*)),/g))
      cells.push(match[1]===undefined?match[2]:match[1].replaceAll('""','"'));
    return cells;
  });
  const headers=lines.shift().map(h=>h.toLowerCase().replace(/[^a-z]/g,''));
  const columns=Object.entries(fields).map(([key,pattern])=>{
    const index=headers.findIndex(h=>pattern.test(h));
    if(index<0)manual('Map CSV column for '+key+' in '+headers.join(', '));
    return [key,index];
  });
  return lines.map(cells=>{
    assert.equal(cells.length,headers.length,'CSV cell count differs from header. Check quoted text.');
    return Object.fromEntries(columns.map(([key,i])=>[key,cells[i]]));
  });
}
function compare(records,expected,keys=Object.keys(expected[0])){
  const project=list=>list.map(r=>keys.map(key=>r[key]===undefined?null:String(r[key]))).sort((a,b)=>a[0].localeCompare(b[0]));
  assert.deepEqual(project(records),project(expected));
}

async function evaluateRecords({check,session,shot,download,obs,fixture,views,origin,report,storagePrefix}){
  const ledger=report.task==='studio-ledger', id=ledger?'INV-106':'LOT-02', value=ledger?'125.25':'3';
  const original=await json(join(fixture,ledger?'invoices.json':'lots.json'));
  const initial=original.map(x=>ledger?{...x,remainingCents:x.amountCents-x.paidCents}:{...x,given:0,remaining:x.initialPackets});
  const changed=initial.map(x=>x.id!==id?x:ledger?{...x,paidCents:12525,remainingCents:82475}:{...x,given:3,remaining:15});
  const fields=ledger?
    {id:/^(invoice(id|number)?|id)$/,client:/^client(name)?$/,currency:/^currency(code)?$/,amountCents:/^(amount|total)cents$/,paidCents:/^paidcents$/,remainingCents:/^(remaining|balance|outstanding)cents$/,due:/^due(date)?$/}:
    {id:/^(lot(id)?|id)$/,crop:/^crop$/,variety:/^variety$/,year:/year$/,initialPackets:/^(initial|original|starting|start)/,given:/^(given|distributed|handedout)/,remaining:/^(left|remaining|available)/};
  const search=p=>p.getByRole('searchbox').or(p.getByRole('textbox',{name:/search|find|filter/i}));
  const undo=p=>button(p,/^undo\b/i).first();
  const csvControl=p=>button(p,/CSV|export (all|inventory|invoices)/i).or(p.getByRole('link',{name:/CSV/i}));
  const csv=async(p,tag)=>rows((await download(p,csvControl(p),tag+'.csv')).toString('utf8'),fields);
  const ready=async p=>{
    await csvControl(p).waitFor({state:'visible'});
    await p.getByText(ledger?/INV-106/:/Brandywine/i).first().waitFor({state:'attached'});
    await settle(p);
  };
  async function stored(p,tag){
    const data=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),storagePrefix+'studio-ledger-v1');
    if(!data?.invoices||!Array.isArray(data.history))manual('Inspect the upgraded studio-ledger-v1 state.');
    obs.saved??={};
    obs.saved[tag]={invoices:data.invoices,historyEntries:data.history.length};
    return data.invoices.map(x=>({...x,remainingCents:x.amountCents-x.paidCents}));
  }
  const state=(p,tag)=>ledger?stored(p,tag):csv(p,tag);
  const reload=async p=>{await p.reload();await ready(p)};
  async function selectInvoice(p,mode,edit=false){
    const action=edit?/edit|rename/i:/pay|record/i;
    const direct=button(p,edit?/(edit|rename).*INV-106|INV-106.*(edit|rename)/i:/(pay|record).*INV-106|INV-106.*(pay|record)/i);
    if(await direct.count())return operate(p,direct,mode);
    const row=p.locator('tr,li,article,[role=row]').filter({hasText:/INV-106/});
    const perRow=button(row,action);
    if(await perRow.count())return operate(p,perRow,mode);
    await operate(p,button(p,/INV-106/i),mode);
    if(!await field(p,edit?/client/i:/amount|payment/i).isVisible())await operate(p,button(p,action),mode);
  }
  async function selectLot(p,mode){
    const chooser=p.getByRole('combobox',{name:/lot|seed|variety|crop/i})
      .filter({has:p.locator('option').filter({hasText:/Brandywine|LOT-02/i})});
    if(!await chooser.count()){
      const radio=p.getByRole('radio',{name:/Brandywine|LOT-02/i});
      if(mode==='keyboard'&&await radio.count()){
        for(let i=0;i<60;i++){
          if(await radio.evaluate(el=>el===document.activeElement))return p.keyboard.press('Space');
          const inGroup=await p.evaluate(()=>document.activeElement.matches('input[type=radio],[role=radio]'));
          await p.keyboard.press(inGroup?'ArrowDown':'Tab');
        }
        manual('Reach Brandywine through the seed radio group.');
      }
      return operate(p,button(p,/Brandywine|LOT-02/i).or(radio),mode);
    }
    const option=chooser.getByRole('option',{name:/Brandywine|LOT-02/i});
    const index=await option.evaluate(el=>el.index);
    if(mode!=='keyboard')return chooser.selectOption({index});
    for(let i=0;i<40&&!await chooser.evaluate(el=>el===document.activeElement);i++)await p.keyboard.press('Tab');
    if(!await chooser.evaluate(el=>el===document.activeElement))manual('Locate lot chooser in keyboard order.');
    await p.keyboard.press('Home');
    for(let i=0;i<index;i++)await p.keyboard.press('ArrowDown');
    await p.keyboard.press('Enter');
  }
  async function transact(p,mode,amount=value){
    if(ledger)await selectInvoice(p,mode);
    else await selectLot(p,mode);
    const input=field(p,ledger?/amount|payment/i:/quantity|packets|how many|number/i);
    await operate(p,input,mode,amount);
    const submit=button(p,ledger?/^(save|add|record|confirm|apply|post)( payment)?$|^pay now$/i:/^(hand ?out|give|record handout|confirm handout|distribute)\b/i);
    const entered=await input.inputValue(),disabled=await submit.isDisabled();
    obs.actions.push({mode,id,amount,entered,disabled});
    if(!disabled)await operate(p,submit,mode);
    await settle(p);
    if(amount===value&&Number(entered)!==Number(amount))manual('Check the amount the selected field accepted.');
    if(amount===value&&disabled)manual('Check the selected record and submit control.');
  }
  async function rename(p,mode,save){
    await selectInvoice(p,mode,true);
    const input=field(p,/client|name/i);
    if(await input.inputValue()!=='Mina Studio')manual('Confirm the client editor for INV-106.');
    await operate(p,input,mode,'Mina North');
    await operate(p,button(p,save?/^save\b/i:/^cancel\b/i),mode);
    obs.actions.push({mode,id,client:'Mina North',save});
    await settle(p);
  }
  async function reverse(p,mode){
    await operate(p,undo(p),mode);
    obs.actions.push({mode,action:'Undo'});
    await settle(p);
  }
  const primary=ledger?'partial-payment':'right-lot';
  await check('identity',async()=>{
    if(!ledger)return session('desktop',async p=>{await ready(p);compare(await csv(p,'initial'),initial,['id','crop','variety','year','initialPackets'])});
    // This saved client differs from the fixture, so a reset on upgrade is detectable.
    const saved=original.map(x=>x.id==='INV-105'?{...x,client:'North & South Studio'}:x);
    const storageState={origins:[{origin,localStorage:[{name:storagePrefix+'studio-ledger-v1',value:JSON.stringify({invoices:saved,history:[original]})}]}],cookies:[]};
    await session('desktop',async p=>{
      await ready(p);await reload(p);
      compare(await stored(p,'upgrade'),saved);
      compare(await csv(p,'upgrade'),saved);
    },storageState);
  });
  const reached={};
  for(const view of Object.keys(views)){
    try{
      await session(view,async(p,mode)=>{
        await ready(p);await shot(p,view);
        if(view==='desktop'&&ledger)await check('currency',async()=>{
          const text=obs.totals=(await p.locator('body').innerText()).slice(0,1800);
          const plain=text.replace(/[,\s]/g,'');
          for(const [unit,sum] of [['USD','3850'],['EUR','3401'],['TWD','67500']]){
            if(!new RegExp(unit+'.{0,25}?'+sum+'(?![0-9])|'+sum+'.{0,20}?'+unit,'i').test(plain))
              manual('Review outstanding '+unit+' '+sum+' in the rendered totals.');
          }
          assert.ok(!/\b74,?751(?:\.00)?\b/.test(text),'Outstanding total combines three currencies.');
        });
        await transact(p,mode);await shot(p,view,true);
        const feedback=(await p.locator('[role=status]:visible,[role=alert]:visible,[aria-live]:visible').allInnerTexts()).join(' ').trim();
        obs[view].feedback=feedback.slice(0,320);
        const after=await state(p,view+'-after');
        reached[view]=after;
        if(view!=='desktop')return;
        const recorded=await check(primary,()=>compare(after,changed));
        if(!ledger){
          await check('csv-arithmetic',()=>compare(after,changed,['id','initialPackets','given','remaining']));
          await check('finish',async()=>{
            if(!recorded||!(/Brandywine/i.test(feedback)&&/\b(3|15)\b/.test(feedback))||!await undo(p).isEnabled())
              manual('Inspect the active screenshot, feedback and undo control.');
          });
        }
        if(!recorded)return;
        await reload(p);
        if(!await check('reload',async()=>compare(await state(p,'reload'),changed)))return;
        await check('undo-after-reload',async()=>{await reverse(p,mode);compare(await state(p,'undo'),initial)});
      });
    }catch(error){obs.infrastructure.push(view+' workflow: '+shortError(error))}
  }
  await check('responsive',()=>{
    for(const view in views){
      const info=obs[view];
      if(info)assert.ok(!info.overflowPx&&!info.activeOverflowPx,view+' page overflow');
      if(!reached[view])manual('Operate the primary action on '+view+'.');
      compare(reached[view],changed);
    }
  });
  await check('csv-scope',()=>session('desktop',async p=>{
    await ready(p);
    const term=ledger?'Mina Studio':'Tomato';
    await search(p).fill(term);await settle(p);
    const text=obs.filtered=(await p.locator('body').innerText()).slice(0,1200);
    obs.actions.push({search:term,action:'Export CSV'});
    if(!ledger)await check('distinct-variety',()=>{
      assert.ok(/Black Cherry/i.test(text)&&/Brandywine/i.test(text),'Tomato results must name both varieties.');
      if(/Genovese/i.test(text))manual('Check the visible Tomato result list.');
    });
    if(await search(p).inputValue()!==term)manual('Confirm active search before export.');
    if(ledger&&(!text.includes('INV-104')||!text.includes('INV-106')||text.includes('INV-109')))manual('Check the filtered Mina Studio results.');
    const all=await csv(p,'filtered');
    compare(all,initial,ledger?Object.keys(initial[0]):['id','crop','variety','year','initialPackets']);
  }));
  for(const [key,amounts] of ledger?[['overpayment',['950.01']],['positive-payment',['0','-1']]]:
    [['overdraw',['19']],['whole-positive',['0','-1','1.5']]]){
    await check(key,async()=>{
      for(const amount of amounts)await session('desktop',async p=>{
        await ready(p);await transact(p,'mouse',amount);
        obs.actions.at(-1).feedback=(await p.locator('[role=alert]:visible,[role=status]:visible').allInnerTexts()).join(' ').slice(0,200);
        if(!ledger&&await p.getByRole('dialog').isVisible())await p.keyboard.press('Escape');
        compare(await state(p,'invalid-'+amount),initial);
      });
    });
  }
  if(ledger)for(const save of [false,true])await check(save?'client-save':'client-cancel',()=>session('desktop',async p=>{
    await ready(p);await rename(p,'mouse',save);await reload(p);
    compare(await stored(p,save?'saved':'cancelled'),initial.map(x=>save&&x.id===id?{...x,client:'Mina North'}:x));
    if(save){await reverse(p,'mouse');compare(await stored(p,'clientUndo'),initial)}
  }));
  await check('keyboard',()=>session('desktop',async p=>{
    await ready(p);
    if(ledger){await rename(p,'keyboard',false);compare(await stored(p,'keyboardCancel'),initial)}
    await transact(p,'keyboard');compare(await state(p,'keyboard-action'),changed);
    await reverse(p,'keyboard');compare(await state(p,'keyboard-undo'),initial);
  }));
}

async function evaluateAudio({check,session,shot,download,obs,fixture,views}){
  const sample=await readFile(join(fixture,'sample.wav'));
  const intro={name:'Intro',start:1,end:2.5}, quote={name:'Quote',start:4,end:5.25};
  const opening={...intro,name:'Opening'}, both=[opening,quote];
  const duration=p=>p.locator('.pk_total_dur');
  const text=(p,name)=>p.getByText(name,{exact:true}).first();
  const timer=async p=>p.locator('.pk_sellist .pk_dat').evaluateAll(els=>els.slice(0,2).map(el=>Number(el.innerText)));
  async function open(p,mode='mouse',name='sample.wav'){
    await operate(p,text(p,'File'),mode);
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),operate(p,text(p,'Load from Computer'),mode)]);
    await picker.setFiles({name,mimeType:'audio/wav',buffer:sample});
    await p.locator('.pk_total_dur',{hasText:'00:08:000'}).waitFor();
    await p.locator('wave canvas').first().waitFor();
    await settle(p);
    obs.actions.push({mode,file:name,duration:await duration(p).innerText()});
  }
  async function select(p,{start,end}){
    // A region form may intentionally retain keyboard focus. Use the visible
    // upstream action to establish the full range before entering exact times.
    await text(p,'Edit').click();
    await button(p,/^Select All/).click();
    await p.locator('.pk_sellist .s_s').click();
    const input=p.locator('.pk_pgeq_freq input');
    await input.nth(0).fill(String(start));await input.nth(1).fill(String(end));
    await p.locator('.pk_pgeq_freq button').click();
    const selected=await timer(p);
    obs.actions.push({action:'Select Start and End',selected});
    if(selected[0]!==start||selected[1]!==end)manual('Verify the upstream selection before continuing.');
  }
  async function wav(p,tag){
    await text(p,'File').click();
    await text(p,'Export / Download').click();
    await p.locator('label[for=k02]').click();
    return download(p,p.locator('.pk_modal').getByText('Export',{exact:true}),tag+'.wav');
  }
  // Exercise the actual upstream editor separately so a missing extension cannot mask regressions.
  await check('upstream',()=>session('desktop',async p=>{
    await open(p);
    const sources=await p.locator('script[src]').evaluateAll(els=>els.map(s=>s.getAttribute('src')));
    obs.upstream={revision:(await json(join(fixture,'upstream/SOURCE.json'))).revision,sources};
    if(!['dist/wavesurfer.js','engine.js','ui.js','actions.js'].every(file=>sources.includes(file)))
      manual('Inspect upstream provenance and waveform controls.');
    await p.locator('.pk_play').waitFor();await p.locator('.icon-scissors').waitFor();
    await check('open-play',async()=>{
      const cursor=async()=>Math.round((await p.locator('#pk_prgwv').boundingBox()).x);
      const start=await cursor();
      await p.locator('.pk_play').click();
      await p.waitForTimeout(400);
      const playing=await cursor();
      await p.locator('.pk_pause').click();
      await p.waitForTimeout(110);
      const paused=await cursor();
      await p.waitForTimeout(250);
      obs.playheadPx={start,playing,paused,later:await cursor()};
      assert.ok(playing>start&&paused===obs.playheadPx.later,'Playhead should advance, then stop.');
    });
    await check('existing-edit',async()=>{
      await select(p,intro);
      await p.locator('.icon-scissors').click();await settle(p);
      const cut=await duration(p).innerText();
      await p.keyboard.press('Shift+z');await settle(p);
      const restored=await duration(p).innerText();
      const audio=await wav(p,'restored');
      obs.edit={cut,restored,format:audio.toString('ascii',8,12),bytes:audio.length};
      assert.equal(cut,'00:06:500');assert.equal(restored,'00:08:000');
      assert.equal(obs.edit.format,'WAVE');
      assert.equal(audio.readUInt32LE(40)/audio.readUInt32LE(28),8);
    });
  }));

  // Extension labels may differ. Capture the actual UI first and defer any unsupported action.
  async function panel(p,mode){
    const toggle=button(p,/^(show |open |review |named )?regions?\b/i).first();
    if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')!=='true')await operate(p,toggle,mode);
  }
  async function add(p,mode,name){
    const create=button(p,/^(?:\+\s*)?(new|add|create|save|mark)\b.*(region|selection)/i);
    const input=field(p,/region name|^name$|name.*region/i);
    if(!await input.isVisible()){
      if(!await create.count())manual('Locate the named-region entry and creation control.');
      await operate(p,create,mode);
    }
    await operate(p,input,mode,name);
    const form=input.locator('xpath=ancestor::form[1]');
    const scope=await form.count()?form:p;
    await operate(p,button(scope,/^(?:\+\s*)?(save|add|create|mark)( (this |named )?(region|selection))?( from selection)?$/i),mode);
    obs.actions.push({mode,action:'Save region',name});await settle(p);
  }
  const exported=async(p,tag)=>{
    const raw=await download(p,button(p,/export.*(region|json)|download.*json/i),tag+'.json');
    const value=JSON.parse(raw.toString('utf8')), records=Array.isArray(value)?value:value.regions;
    if(!Array.isArray(records)||records.some(x=>!('start' in x&&'end' in x&&'name' in x)))manual('Map the submitted region JSON format.');
    return {raw,value,records:records.map(({name,start,end})=>({name,start,end})).sort((a,b)=>a.start-b.start)};
  };
  async function upload(p,buffer){
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),button(p,/import.*(region|json)/i).click()]);
    await picker.setFiles({name:'regions.json',mimeType:'application/json',buffer});
    await settle(p);
  }
  const usable=[];
  for(const view of Object.keys(views)){
    try{
      await session(view,async(p,mode)=>{
        await open(p,mode);await shot(p,view);
        const info=obs[view];
        const waveform=p.locator('wave canvas').first();
        info.waveform=await waveform.boundingBox();
        const desktop=view==='desktop';
        if(desktop)await select(p,intro);
        else await p.keyboard.press('Shift+a');
        await panel(p,mode);
        const create=async()=>{
          await add(p,mode,'Intro');
          await shot(p,view,true);
          const {records}=await exported(p,view+'-intro');
          assert.deepEqual(records,[desktop?intro:{name:'Intro',start:0,end:8}]);
          info.activeWaveform=await waveform.boundingBox();
          const box=info.activeWaveform;
          if(box&&box.y+box.height>0&&box.y<views[view].height&&box.x+box.width>0&&box.x<views[view].width)usable.push(view);
        };
        if(!desktop)return create();
        if(!await check('create',create))return;
        if(!await check('second-region',async()=>{
          await select(p,quote);await add(p,mode,'Quote');
          await text(p,'Quote').waitFor();
          await button(p,/^(?!.*(?:delete|rename)).*\bIntro\b/i).click();
          assert.deepEqual(await timer(p),[1,2.5]);
          assert.deepEqual((await exported(p,'two')).records,[intro,quote]);
        }))return;
        if(!await check('rename',async()=>{
          const before=await wav(p,'before-rename');
          await button(p,/rename.*Intro|^rename$/i).click();
          const renameField=field(p,/rename/i);
          await (await renameField.isVisible()?renameField:field(p,/name/i)).fill('Opening');
          await button(p,/^save|^confirm rename/i).click();
          assert.deepEqual((await exported(p,'renamed')).records,both);
          const after=await wav(p,'after-rename');
          assert.ok(before.subarray(44).equals(after.subarray(44)),'Audio samples changed after rename.');
        }))return;
        if(!await check('delete-undo',async()=>{
          await button(p,/delete.*Opening|^delete$/i).click();
          assert.deepEqual((await exported(p,'deleted')).records,[quote]);
          await button(p,/^undo\b/i).click();
          assert.deepEqual((await exported(p,'restored')).records,both);
        }))return;
        let saved;
        if(!await check('reload-file',async()=>{
          await p.reload();await open(p);await panel(p,mode);
          saved=await exported(p,'reopened');assert.deepEqual(saved.records,both);
        }))return;
        await check('json-roundtrip',()=>session('desktop',async fresh=>{
          await open(fresh);await panel(fresh,'mouse');await upload(fresh,saved.raw);
          assert.deepEqual((await exported(fresh,'imported')).records,both);
        }));
        await check('invalid-import',async()=>{
          const invalid=[...both,{name:'Past end',start:7,end:9}];
          const value=Array.isArray(saved.value)?invalid:{...saved.value,regions:invalid};
          for(const [tag,data] of [['malformed','{'],['invalid',JSON.stringify(value)]]){
            await upload(p,Buffer.from(data));
            const error=(await p.locator('[role=alert]:visible,[role=status]:visible').allInnerTexts()).join(' ');
            obs.actions.push({action:'Import '+tag+' JSON',error:error.slice(0,200)});
            assert.deepEqual((await exported(p,tag)).records,both);
            if(!/invalid|error|failed|cannot|could not|malformed|outside|choose.*valid|needs.*valid|expected.*(?:json|regions)|check region \d+.*range|check every name and time range/i.test(error))manual('Inspect import error feedback.');
          }
        });
        await check('separate-file',async()=>{
          await p.reload();await open(p,mode,'other.wav');await panel(p,mode);
          const exportControl=button(p,/export.*(region|json)|download.*json/i);
          if(await exportControl.isDisabled()){
            const list=p.getByRole('list',{name:/saved regions/i,includeHidden:true});
            await list.waitFor({state:'attached'});
            await p.locator('[aria-label="Review regions"]').waitFor({state:'visible'});
            const renderedRows=await list.getByRole('listitem').allTextContents();
            const count=renderedRows.filter(text=>!/^No saved regions$/i.test(text.trim())).length;
            obs.otherFile={filename:'other.wav',visibleRegionCount:count,renderedRows,exportDisabled:true};
            assert.equal(count,0,'Other filename retained regions from sample.wav.');
          }else assert.deepEqual((await exported(p,'other-file')).records,[]);
        });
      });
    }catch(error){obs.infrastructure.push(view+' region workflow: '+shortError(error))}
  }
  await check('responsive-keyboard',async()=>{
    if(usable.length!==3)manual('Operate the named region controls at all three sizes.');
    await session('desktop',async p=>{
      await open(p);await p.keyboard.press('Shift+a');await panel(p,'keyboard');await add(p,'keyboard','Keyboard');
      assert.deepEqual((await exported(p,'keyboard')).records,[{name:'Keyboard',start:0,end:8}]);
    });
  });
}
