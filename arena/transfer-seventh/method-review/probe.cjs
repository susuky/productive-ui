'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {launch,localServer,options}=require('../preparation/mature/host.cjs');
const prep=path.join(__dirname,'../preparation');
const source=path.join(prep,'root-inputs/sound-regions');
const sample=JSON.parse(fs.readFileSync(path.join(source,'session.json'),'utf8'));
const write=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n');
async function audioServer(){
  const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wav':'audio/wav'};
  const server=http.createServer((req,res)=>{
    const file=(req.url==='/'?'index.html':req.url.slice(1)).split('?')[0];
    if(!/^[a-z]+\.(?:html|js|css|json|wav)$/.test(file))return res.writeHead(204).end();
    const buf=fs.readFileSync(path.join(source,'product',file)),r=req.headers.range?.match(/^bytes=(\d+)-(\d*)/);
    const lo=r?Number(r[1]):0,hi=r?.[2]?Number(r[2]):buf.length-1;
    const header={'Content-Type':mime[path.extname(file)],'Accept-Ranges':'bytes','Content-Length':hi-lo+1};
    if(r)header['Content-Range']='bytes '+lo+'-'+hi+'/'+buf.length;
    res.writeHead(r?206:200,header).end(buf.subarray(lo,hi+1));
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));return {server,url:'http://127.0.0.1:'+server.address().port+'/'};
}
async function session(browser,host,task,width,height,fn){
  const out=path.join(__dirname,task,''+width);fs.mkdirSync(out,{recursive:true});
  const touch=width<500;
  const report={task,requested:[width,height],origin:host.url,device:touch?'touch':'mouse',engine:browser.version(),node:process.version,playwright:require('playwright/package.json').version,actions:[],documents:[],events:[],errors:[],network:[],screenshots:[],outcome:'in progress'};
  let ctx,page,doc=0,context=0;
  const log=(label,d)=>report.actions.push({doc,label,...d});
  const pause=ms=>page.waitForTimeout(ms);
  const loc=s=>typeof s==='string'?page.locator(s):s;
  const start=async (name,reopen=false)=>{
    if(reopen){await page.close()}else{
      await ctx?.close();context++;
      ctx=await browser.newContext({...options(width,height),serviceWorkers:'block'});
      await ctx.route('**/*',r=>r.request().url().startsWith(host.url)?r.continue():r.abort());
    }
    page=await ctx.newPage();doc++;const id=doc;
    page.on('console',m=>{const t=m.text();if(t.startsWith('evidence='))report.events.push({doc:id,...JSON.parse(t.slice(9))});else if(m.type()==='error')report.errors.push(t)});
    page.on('pageerror',e=>report.errors.push(e.message));
    page.on('response',r=>report.network.push([id,r.url().replace(host.url,''),r.status()]));
    await page.addInitScript(()=>{
      for(const k of ['pointerdown','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','play','playing','seeked','pause','input','keydown']){
        document.addEventListener(k,e=>{
          let p=e.changedTouches?.[0]||e,el=e.target;
          console.log('evidence='+JSON.stringify({event:e.type,at:Math.round(performance.now()),trusted:e.isTrusted,source:e.pointerType,x:p.clientX,y:p.clientY,finger:p.identifier,target:el.id||el.closest('a')?.innerText?.slice(0,24)||el.innerText?.slice(0,24)||el.tagName,row:el.closest('article')?.dataset.id,t:el.localName==='audio'?Math.round(el.currentTime*1000):undefined,key:e.key}));
        },{passive:true,capture:true});
      }
    });
    page.setDefaultTimeout(5000);await page.goto(host.url);
    const view=await page.evaluate(()=>({inner:[innerWidth,innerHeight],scale:visualViewport.scale,touch:navigator.maxTouchPoints,secure:isSecureContext}));
    report.documents.push({doc:id,name,context,view});
    assert.deepEqual(view.inner,[width,height]);assert.equal(view.scale,1);assert.equal(!!view.touch,touch);assert(view.secure);
    if(task==='sound-regions')await page.waitForFunction(()=>document.querySelectorAll('article').length>0&&document.querySelector('audio').readyState>=2);
    else await page.locator('#canvas_minipaint').waitFor();
  };
  const hit=async(s,name,position)=>{
    log(name||s);
    if(touch)await loc(s).tap({position});else await loc(s).click({position});
  };
  const choose=async(trigger,file)=>{
    const [picker]=await Promise.all([page.waitForEvent('filechooser'),trigger()]);
    await picker.setFiles(file);
    log('native picker',{file:path.basename(file)});
  };
  const save=async(trigger,name)=>{
    const [download]=await Promise.all([page.waitForEvent('download'),trigger()]);
    const file=path.join(out,name);
    await download.saveAs(file);
    log('download',{name,suggested:download.suggestedFilename()});return file;
  };
  const snap=async name=>{await page.screenshot({path:path.join(out,name+'.png'),caret:'initial'});report.screenshots.push(name+'.png')};
  const drag=async (x0,x1,y,label)=>{
    const points=Array.from({length:17},(_,i)=>[Math.round(x0+(x1-x0)*i/16),Math.round(y)]);
    log(label,{points});
    if(touch){
      const cdp=await ctx.newCDPSession(page);
      for(const [i,[x,y]] of points.entries()){
        await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y,id:7}]});await pause(22);
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
    }else{
      await page.mouse.move(x0,y);await page.mouse.down();await page.mouse.move(x1,y,{steps:16});await page.mouse.up();await page.mouse.move(12,290);
    }
    await pause(180);
  };
  try{
    await fn({start,hit,choose,save,snap,drag,log,loc,pause,report,touch,get page(){return page}});
    for(const d of report.documents){
      const e=report.events.filter(x=>x.doc===d.doc);
      const count=n=>e.filter(x=>x.event===n&&x.trusted).length;
      const downs=e.filter(x=>x.event==='pointerdown');assert(downs.length);assert(downs.every(v=>v.trusted&&v.source===report.device));
      d.inputs=Object.fromEntries(['pointerdown','pointerup','touchstart','touchmove','touchend','touchcancel','keydown'].map(k=>[k,count(k)]));
      if(touch){assert(count('touchstart')>0);assert.equal(count('touchstart'),count('touchend'));assert.equal(count('touchcancel'),0)}
      if(task==='image-compare'){assert.equal(count('keydown'),0);if(touch&&d.name!=='layered input')assert(count('touchmove')>2)}
    }
    assert.deepEqual(report.errors,[]);report.outcome='pass';
  }catch(e){
    report.outcome='failed';report.error=e.stack;console.error(e.stack,report.actions.slice(-3));await snap('interrupted').catch(()=>{});process.exitCode=1;
  }finally{
    await ctx?.close();write(path.join(out,'audit.json'),report);console.log(task,width,report.outcome,report.errors,report.documents.map(d=>d.inputs));
  }
}
async function exerciseImage(h){
  const {start,hit,choose,save,snap,drag,log,loc,pause,report,touch}=h;
  const menu=async(...items)=>{
    for(const name of items){
      await hit(loc('#main_menu').getByText(name,{exact:true}).locator('xpath=ancestor::a[1]'),name);await pause(95);
    }
  };
  const open=async file=>{
    await menu('File','Open');await choose(()=>menu('Open File'),file);
    await h.page.waitForFunction(()=>{
      const c=document.querySelector('#canvas_minipaint');
      return c.width===240&&c.height===160&&c.getContext('2d').getImageData(31,15,1,1).data[3]===255;
    });
    await pause(150);
  };
  const paint=async y=>{
    const b=await loc('#canvas_minipaint').boundingBox();
    const x0=Math.round(b.x+1+24),x1=Math.round(b.x+1+216);
    await drag(x0,x1,Math.round(b.y+1+y),'horizontal brush at '+y);
  }
  const brush=async()=>{
    if(touch)await hit('#left_mobile_menu_button');
    await hit('#pencil');await hit('#brush');
    if(touch)await hit('#left_mobile_menu_button');
  }
  const inspect=async(name)=>{
    await pause(120);
    const marks=await loc('#canvas_minipaint').evaluate(el=>{
      const c=el.getContext('2d');
      return [40,76,112,133].map(y=>[44,127,184].map(x=>Array.from(c.getImageData(x,y,1,1).data)));
    });
    const layers=await loc('#layers .item').evaluateAll(ls=>ls.map(l=>({name:l.querySelector('.layer_name').textContent,visible:l.querySelector('.visibility').classList.contains('visible'),selected:l.classList.contains('active')})));
    const val={marks,layers};log(name,val);return val;
  };
  const exportNative=async name=>{
    await menu('File',name.endsWith('.png')?'Export':'Save As');
    return save(()=>hit('[data-id=popup_ok]'),name);
  };
  const fixture=path.join(prep,'mature/fixtures');
  await start('layered input');await open(path.join(fixture,'harbor-draft.json'));const initial=await inspect('draft');
  assert.equal(initial.layers.length,2);await snap('layered');
  await menu('Layer','Show / Hide');const clean=await inspect('draft hidden');
  await menu('Layer','Show / Hide');assert.deepEqual(await inspect('draft toggled back'),initial);
  await start('PNG and brush edit');await open(path.join(fixture,'harbor.png'));
  const plain=await inspect('source PNG');assert.deepEqual(plain.marks,clean.marks);assert.equal(plain.layers.length,1);
  await brush();await paint(40);const first=await inspect('stroke one');
  assert.notDeepEqual(first.marks[0],plain.marks[0]);assert.equal(first.layers.length,2);
  await paint(112);const second=await inspect('stroke two');
  assert.notDeepEqual(second.marks[2],plain.marks[2]);await snap('two-marks');
  await menu('Edit','Undo');assert.deepEqual(await inspect('undo last brush'),first);
  await menu('Edit','Redo');assert.deepEqual(await inspect('redo last brush'),second);
  await menu('Layer','Show / Hide');assert.deepEqual((await inspect('both strokes hidden')).marks,plain.marks);
  await menu('Layer','Show / Hide');assert.deepEqual(await inspect('both strokes shown'),second);
  await exportNative('sender.png');const data=await exportNative('sender.json');
  const project=JSON.parse(fs.readFileSync(data,'utf8'));assert.deepEqual(project.layers.map(l=>l.type),['image','brush']);assert.equal(project.layers[1].data.length,2);
  await start('fresh ordinary editor');await open(data);
  assert.deepEqual(await inspect('open actual JSON'),second);await exportNative('received.png');
  await menu('Layer','Show / Hide');assert.deepEqual((await inspect('hide actual brush')).marks,plain.marks);await exportNative('hidden.png');
  await menu('Layer','Show / Hide');assert.deepEqual(await inspect('show actual brush'),second);
  await brush();await paint(133);const next=await inspect('new edit');assert.notDeepEqual(next.marks[3],second.marks[3]);
  await snap('next-edit');await exportNative('continued.png');await exportNative('continued.json');
}
async function exerciseSound(h){
  const {start,hit,choose,save,snap,log,loc,pause,report,touch}=h;
  const ids=()=>loc('article').evaluateAll(a=>a.map(v=>v.dataset.id));
  const open=async f=>{await choose(()=>hit('#open'),f);await h.page.getByText('Opened '+path.basename(f),{exact:true}).waitFor()};
  const button=(id,action)=>hit(loc('article[data-id="'+id+'"]').getByRole('button',{name:action,exact:true}),id+' '+action);
  const field=async(id,value)=>{
    await hit('#'+id);await h.page.keyboard.press('Control+a');await h.page.keyboard.insertText(String(value));
    assert.equal(await loc('#'+id).inputValue(),String(value));log('text entry',{id,value});
  };
  const commit=async()=>{await hit('#form [type=submit]');await loc('#editor').waitFor({state:'hidden'})};
  const edit=async(id,values)=>{await button(id,'Edit');for(const [f,v] of Object.entries(values))await field(f,v);await commit()};
  const download=async name=>{
    const visible=await ids();const file=await save(()=>hit('#save'),name+'.json');const s=JSON.parse(fs.readFileSync(file,'utf8'));
    log('read downloaded session',{visible,records:s.regions.map(r=>[r.id,r.startMs,r.endMs,r.note]),history:s.history.map(v=>v.type+' '+v.id)});
    return {file,s};
  };
  const clock=()=>loc('audio').evaluate(m=>({ms:Math.round(m.currentTime*1000),paused:m.paused,seeking:m.seeking}));
  await start('open legacy UI download');await open(path.join(prep,'root-baseline/1440x900/upgrade-session.json'));
  await start('same origin, new tab',true);const u=await download('upgraded');
  assert.deepEqual(u.s.history.map(v=>v.type),['edit','add','delete']);
  for(const n of [1,2,3]){await hit('#undo');const b=await download('undo'+n);if(n===3)assert.deepEqual(b.s,sample)}
  await open(path.join(source,'session.json'));await snap('entry');
  await hit('#recording','native play',{x:23,y:26});await h.page.waitForFunction(()=>document.querySelector('audio').currentTime>.25);
  const played=await clock();await hit('#recording','native pause',{x:23,y:26});const stopped=await clock();
  await button('R02','Seek');await h.page.waitForFunction(()=>!document.querySelector('audio').seeking);
  const seek=await clock();log('native playback',{played,stopped,seek});assert(!played.paused&&stopped.paused&&Math.abs(seek.ms-4200)<=5);
  await button('R04','Edit');await field('start',5073);await field('end',10041);await commit();
  const overlap=await download('precise');assert.equal(overlap.s.regions[3].startMs,5073);assert.equal(overlap.s.regions[3].endMs,10041);
  await button('R04','Edit');await field('end',5073);await hit('#form [type=submit]');
  assert(await loc('#error').innerText());await hit('#cancel');assert.deepEqual((await download('invalid')).s,overlap.s);
  await hit('#undo');
  await edit('R01',{start:1237,end:3429,note:'Opening take.'});
  await edit('R03',{note:'East, "double"\nÉva & Zoë — take 2.'});
  await field('find','Bell');assert.deepEqual(await ids(),['R02','R03']);await snap('filter');
  const tx=await download('H');assert.equal(tx.s.regions.length,5);assert.equal(tx.s.history.length,2);
  await start('receive actual H');await open(tx.file);const incoming=await download('imported');
  assert.deepEqual(incoming.s,tx.s);await hit('#undo');
  const undone=await download('after-undo');assert.deepEqual(undone.s.regions[2],sample.regions[2]);assert.deepEqual(undone.s.regions[0],tx.s.regions[0]);
  await edit('R02',{start:4153,end:6254});await snap('continued');await download('continued');
}
module.exports={audioServer,launch};
if(require.main===module)(async()=>{
  const name=process.argv[2]||'image-compare';const size=Number(process.argv[3]||0);
  const image=name==='image-compare';const browser=await launch();const host=await (image?localServer():audioServer());
  try{for(const [w,h] of [[1440,900],[390,640],[320,480]])if(!size||w===size)await session(browser,host,name,w,h,image?exerciseImage:exerciseSound)}
  finally{await browser.close();host.server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
