// Run from any directory. Uses only this group's aliases, supplied baseline and meter fixtures.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const here=__dirname,root=path.resolve(here,'../..'),fixture=name=>path.join(root,'judging/meter',name+'.json');
const chrome=process.env.CHROME||path.join(require('node:os').homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const products=['Z16','Z24','Z12','Z08'], widths={1440:900,390:640,320:480};
const note='照片, "北門"\n已核',editAt='2026-06-05 18:00',stamp='2026-06-05T18:00',original='403.485',right='435.485';
const batch=process.argv[2]||'replay-'+new Date().toISOString().replaceAll(':','-');
async function run(browser,a,w){
  const height=widths[w],mobile=w<500,dir=path.join(here,batch,a,String(w));
  if(fs.existsSync(dir))throw Error('Use a new replay directory for new observations');
  fs.mkdirSync(dir,{recursive:true});
  const log={alias:a,viewport:[w,height],chromium:browser.version(),startedAt:new Date().toISOString(),touch:mobile,events:[],actions:[],checkpoints:{},downloads:[],browserErrors:[],externalRequests:[],failures:[],recovery:[]};
  const write=()=>fs.writeFileSync(path.join(dir,'run.json'),JSON.stringify(log,null,2)+'\n');
  const clients=[],raw=path.join(dir,'console.log');
  const say=(...s)=>{fs.appendFileSync(raw,s.join(' ')+'\n');console.log(a,w,...s)};
  let phase='',client=0;
  async function clientFor(name,baseline=false){
    const ctx=await browser.newContext({locale:'en-US',timezoneId:'Asia/Taipei',hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,viewport:{width:w,height},acceptDownloads:true,offline:true});
    clients.push(ctx);const id=++client,p=await ctx.newPage();p.setDefaultTimeout(3000);
    const action=(op,target,extra={})=>log.actions.push({phase,client:id,op,target,...extra});
    const event=(event,extra={})=>log.events.push({phase,client:id,event,...extra});
    let source=baseline?'original/baseline':a,entry=pathToFileURL(path.join(root,a,'index.html')).href;
    if(baseline){
      entry='http://meter.test/index.html';
      await ctx.route('**/*',async route=>{
        const u=new URL(route.request().url()),file=u.pathname.slice(1);
        if(u.host==='meter.test'&&['index.html','log.js','log.css'].includes(file)){
          event('sameOriginAsset',{source,file});return route.fulfill({path:path.join(root,source,file)});
        }
        if(file==='favicon.ico')return route.fulfill({status:204});
        log.externalRequests.push({phase,url:u.href});return route.abort();
      });
    }
    p.on('pageerror',err=>log.browserErrors.push({phase,client:id,error:err.message}));
    p.on('console',msg=>{if(msg.type()==='error')log.browserErrors.push({phase,client:id,error:msg.text()})});
    p.on('request',r=>{if(!baseline&&r.url().startsWith('http'))log.externalRequests.push({phase,url:r.url()})});
    const loc=s=>p.locator(s),b=n=>p.getByRole('button',{name:n,exact:true}),edit=b('Edit '+editAt);
    const active=()=>p.evaluate(()=>{const e=document.activeElement;return e.id||e.getAttribute('aria-label')||e.innerText?.slice(0,16)||e.tagName});
    const rect=async item=>item.evaluate(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
    const press=async k=>{await p.keyboard.press(k);action('key',k,{focus:await active()})};
    const contact=async (item,label)=>{
      const before=await rect(item);action(mobile?'tap':'click',label,{before,scroll:await p.evaluate(()=>[scrollX,scrollY,document.querySelector('dialog[open]')?.scrollTop||0])});
      await item[mobile?'tap':'click']();
    };
    const hit=async s=>contact(loc(s),s);
    const choose=async (s,value)=>{
      const item=loc(s);
      if(mobile)await contact(item,s);
      action('native-select',s,{value});
      await item.selectOption(value);
      if(await item.inputValue()!==value)throw Error('Selection did not reach '+value);
    };
    const fill=async (s,v)=>{
      const item=loc(s);
      if(mobile&&s!=='#at')await contact(item,s);
      action('fill',s,{value:v});await item.fill(v);
    };
    const snapshot=async (tag,shot=true)=>{
      const observed=await p.evaluate(()=>{
        const elem=s=>document.querySelector(s),val=s=>elem(s)?.value,txt=s=>elem(s)?.innerText;
        const d=elem('dialog[open]'),f=document.activeElement;
        const box=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
        return {viewport:[innerWidth,innerHeight],docWidth:document.documentElement.scrollWidth,scroll:[scrollX,scrollY],
          focus:f.id||f.getAttribute('aria-label')||f.tagName,status:txt('#status'),meter:val('#meter'),options:Array.from(elem('#meter')?.options||[],o=>o.text),
          rows:Array.from(document.querySelectorAll('#entries tr'),tr=>({text:tr.innerText,rect:box(tr),buttons:Array.from(tr.querySelectorAll('button'),e=>[e.getAttribute('aria-label'),box(e)])})),
          text:document.body.innerText,
          dialog:d?{id:d.id,text:d.innerText,rect:box(d),width:[d.clientWidth,d.scrollWidth],height:[d.clientHeight,d.scrollHeight],y:d.scrollTop,
             controls:Array.from(d.querySelectorAll('input,select,textarea,button'),e=>({id:e.id||e.innerText,value:e.value,rect:box(e),validity:e.validationMessage})),
             at:val('#at'),total:val('#total'),note:val('#note'),target:val('#target'),preview:txt('#preview'),error:txt('#error')}:null};
      });
      const record={phase,client:id,actionN:log.actions.length,...observed};
      if(shot){const file=tag+'.png';await p.screenshot({path:path.join(dir,file)});record.image=file}
      log.checkpoints[tag]=record;write();return record;
    };
    const files=async s=>{if(!(await loc(s).isVisible()))await contact(b('Files'),'Files')};
    const load=async (file,mode='replace',confirmTag)=>{
      await files('#open');
      const [chooser]=await Promise.all([p.waitForEvent('filechooser'),hit('#open')]);
      action('choose-file',path.relative(root,file));
      await chooser.setFiles(file);
      await p.waitForFunction(()=>document.querySelector('#replace').open || /could not|error|invalid|cannot|conflict|duplicate/i.test(document.querySelector('#status').innerText));
      if(confirmTag)await snapshot(confirmTag);
      if(await loc('#replace').isVisible()){
        if(mode==='invalid')throw Error('Unexpected replace prompt on conflicting file');
        await hit('#replace button[value="'+mode+'"]');
        await loc('#replace').waitFor({state:'hidden'});
        if(mode==='replace')await p.waitForFunction(()=>!document.querySelector('#replace').open&&/opened|loaded|replaced/i.test(document.querySelector('#status').innerText));
      }else if(mode!=='invalid')throw Error('No replace prompt');
    };
    const download=async(tag,ext='json')=>{
      const button=ext==='csv'?'#csv':'#backup';
      await files(button);
      const [d]=await Promise.all([p.waitForEvent('download'),hit(button)]);
      const file=tag+'.'+ext;await d.saveAs(path.join(dir,file));
      log.downloads.push({phase,client:id,file,name:d.suggestedFilename(),size:fs.statSync(path.join(dir,file)).size});
      write();return path.join(dir,file);
    };
    const visit=async()=>{action('navigate',baseline?entry:source+'/index.html',{source});await p.goto(entry);await loc('#meter').waitFor({state:'attached'})};
    const upgrade=async()=>{source=a;action('same-origin-reload',entry,{source});await p.reload()};
    const reload=async()=>{action('reload',source);await p.reload()};
    const openEdit=async()=>{await contact(edit,'Edit '+editAt);await loc('#editor').waitFor();};
    const save=async()=>contact(b('Save'),'Save');
    const enter=async(value=right,newNote=note)=>{await fill('#total',value);if(newNote!=null)await fill('#note',newNote)};
    const correction=async (prefix,baselinePath=false)=>{
      await openEdit();await enter();await snapshot(prefix+'-pending');await hit('#cancel');
      await snapshot(prefix+'-cancel');await download(prefix+'-cancel');
      await openEdit();await enter();await save();await snapshot(prefix+'-saved');await download(prefix+'-saved');
      await hit('#undo');await snapshot(prefix+'-undo');await download(prefix+'-undo');
      await openEdit();await enter();await save();await snapshot(prefix+'-final');await download(prefix+'-final');
    };
    const add=async(at,v,create=false)=>{
      await hit('#add');if(create){await fill('#newId','PV-2');await fill('#newName','Pump')}
      await fill('#at',at);await fill('#total',v);await save();
    };
    const tabTo=async (item,reverse=false)=>{
      for(let i=0;i<55;i++){
        if(await item.evaluate(e=>e===document.activeElement))return;
        await press(reverse?'Shift+Tab':'Tab');
      }
      throw Error('Tab focus did not reach '+item.toString());
    };
    const keyboardSelect=async to=>{
      const m=loc('#meter');await tabTo(m);
      const diff=await m.evaluate((el,target)=>Array.from(el.options,o=>o.value).indexOf(target)-el.selectedIndex,to);
      for(let i=0;i<Math.abs(diff);i++)await press(diff>0?'ArrowDown':'ArrowUp');
      if(await m.inputValue()!==to)throw Error('Keyboard failed to select '+to);
    };
    const keyboardCorrect=async (tag,abort=false)=>{
      await tabTo(edit);await press('Enter');
      await loc('#editor').waitFor();await snapshot(tag+'-open',false);
      await tabTo(loc('#total'));await press('Control+a');await p.keyboard.type(right);action('type','#total',{value:right});
      await tabTo(loc('#note'));await press('Control+a');await p.keyboard.insertText(note.split('\n')[0]);await press('Enter');await p.keyboard.insertText(note.split('\n')[1]);action('insert-text','#note',{value:note});
      await snapshot(tag+'-pending');
      if(abort)await press('Escape');else{await tabTo(b('Save'));await press('Enter')}
      await loc('#editor').waitFor({state:'hidden'});await snapshot(tag);
    };
    event('newContext',{name,baseline});
    await visit();
    return {id,ctx,p,b,loc,contact,hit,fill,load,download,snapshot,choose,upgrade,reload,openEdit,save,enter,correction,add,tabTo,keyboardSelect,keyboardCorrect,press,edit};
  }
  let c,main;
  async function step(key,fn){
    phase=key;
    try{await fn();say(phase,'done')}
    catch(e){
      const error=e.stack||e.message;
      const fail={phase,client:c?.id,error,action:log.actions.at(-1)};log.failures.push(fail);
      say(key,error);
      try{await c.snapshot(key+'-first-failure')}catch(e2){fail.captureError=e2.message}
    }
    write();
  }
  try{
    await step('M01',async()=>{
      c=await clientFor('migration',true);
      await c.snapshot('M01-original');
      await c.load(fixture('garden'));
      await c.correction('M01-baseline',true);
      await c.upgrade();await c.snapshot('M01-upgraded');await c.download('M01-upgraded');
      await c.openEdit();await c.snapshot('M01-upgrade-n5');await c.hit('#cancel');await c.ctx.close();
      main=c=await clientFor('working');
      await c.snapshot('M01-house');await c.download('M01-clean-sample');
      await c.choose('#meter','G1');await c.snapshot('M01-studio');
      await c.choose('#meter','H1');
    });
    await step('M02',async()=>{
      if(!main)main=c=await clientFor('working');
      await c.load(fixture('garden'),'replace','M02-prompt');
      await c.snapshot('M02-N7');await c.download('M02-source');
      for(const id of ['N-8','L-4','P-5','N-7']){await c.choose('#meter',id);await c.snapshot('M02-'+id)}
    });
    await step('M03',async()=>{
      const check={Z16:'#check',Z24:'#review',Z12:'#flags',Z08:'#filter'}[a];
      await c.hit(check);await c.snapshot('M03-review');
      if(a==='Z24'){await c.hit(check);await c.snapshot('M03-jump2');await c.hit(check);await c.snapshot('M03-jump3')}
      if(a==='Z12'){const row=c.loc('#entries tr').filter({hasText:'Check photo'});await c.contact(row.locator('button').first(),'Drop interval');await c.snapshot('M03-detail');await c.hit('#detail button[data-close]')}
      await c.openEdit();await c.snapshot('M03-drop');await c.hit('#cancel');
      if(a!=='Z24')await c.hit(a==='Z08'?'#filter':'#all');
      await c.snapshot('M03-full',false);
    });
    await step('M04',async()=>{
      await c.snapshot('M04-N7');
      await c.hit({Z16:'#explain',Z24:'#methodToggle',Z12:'#help',Z08:'#about'}[a]);await c.snapshot('M04-method');
      await c.hit({Z16:'#about button',Z24:'#methodToggle',Z12:'#method button[data-close]',Z08:'#method button'}[a]);
      const next=await clientFor('fresh-House');
      await next.snapshot('M04-house');await next.download('M04-house');await next.ctx.close();
      await c.snapshot('M04-work-kept',false);
    });
    await step('M05',async()=>{await c.correction('M05')});
    await step('M06',async()=>{
      await c.add('2026-06-03T06:00','408.625');await c.snapshot('M06-insert');await c.download('M06-insert');
      await c.hit('#undo');await c.snapshot('M06-restored');await c.download('M06-restored');
      await c.add(stamp,'439.100');await c.snapshot('M06-collision');
      if(await c.loc('#editor').isVisible())await c.hit('#cancel');
      await c.snapshot('M06-post');await c.download('M06-post');
    });
    await step('M07',async()=>{
      await c.openEdit();await c.choose('#target','N-8');await c.fill('#at','2026-06-05T18:23');await c.snapshot('M07-pending');await c.save();
      await c.snapshot('M07-target');await c.download('M07-moved');
      await c.choose('#meter','N-7');await c.snapshot('M07-source');await c.hit('#undo');
      await c.snapshot('M07-unmove');await c.download('M07-unmove');
      await c.openEdit();await c.hit('#remove');await c.snapshot('M07-deleted');await c.download('M07-deleted');
      await c.hit('#undo');await c.snapshot('M07-undelete');await c.download('M07-undelete');
    });
    await step('M08',async()=>{
      c=await clientFor('empty-log');
      await c.load(fixture('empty'));await c.snapshot('M08-empty');
      await c.add('2026-07-12T15:24','0',true);await c.snapshot('M08-first');await c.reload();
      await c.snapshot('M08-reload');await c.download('M08-first');
      await c.add('2026-07-13T15:24','1.275');await c.snapshot('M08-second');await c.download('M08-second');
      await c.hit('#undo');await c.snapshot('M08-undo');await c.download('M08-undo');await c.ctx.close();
    });
    await step('M09',async()=>{
      c=main;
      await c.load(fixture('garden'),'cancel','M09-prompt');await c.snapshot('M09-cancel');await c.download('M09-cancel');
      await c.load(fixture('conflict'),'invalid');await c.snapshot('M09-conflict');await c.download('M09-conflict');
      await c.load(fixture('empty'));await c.snapshot('M09-empty');
      await c.hit('#undo');await c.snapshot('M09-undo');await c.download('M09-undo');
    });
    await step('M10',async()=>{
      c=main;await c.reload();await c.snapshot('M10-reload');await c.download('M10-export','csv');
    });
    await step('M11',async()=>{
      c=main;const handoff=await c.download('M11-export');await c.ctx.close();
      c=await clientFor('received');await c.snapshot('M11-clean',false);
      await c.load(handoff);await c.snapshot('M11-received');await c.reload();await c.snapshot('M11-reload');
      await c.openEdit();await c.enter(original,null);await c.snapshot('M11-next-edit');await c.save();await c.snapshot('M11-edited');await c.download('M11-edited');
      await c.hit('#undo');await c.snapshot('M11-restored');
      await c.download('M11-return');await c.download('M11-return','csv');await c.ctx.close();
    });
    await step('M12',async()=>{
      c=await clientFor('keyboard-or-touch');await c.load(fixture('garden'));
      const selector=async id=>mobile?c.choose('#meter',id):c.keyboardSelect(id);
      await selector('N-8');await c.snapshot('M12-N8');await selector('N-7');await c.snapshot('M12-N7');
      if(!mobile){
        await c.keyboardCorrect('M12-cancel',true);await c.keyboardCorrect('M12-saved');
        await c.tabTo(c.loc('#undo'),true);await c.press('Enter');await c.snapshot('M12-undo');
        await c.keyboardCorrect('M12-final');
      }else{
        for(const key of ['cancel','saved','final']){
          await c.openEdit();await c.snapshot('M12-'+key+'-open',false);await c.enter();
          await c.snapshot('M12-'+key+'-pending');
          if(key==='cancel')await c.hit('#cancel');else await c.save();
          await c.snapshot('M12-'+key);
          if(key==='saved'){await c.hit('#undo');await c.snapshot('M12-undo')}
        }
      }
      await selector('L-4');await c.snapshot('M12-L4');await c.download('M12-final');
      await c.ctx.close();
    });
  }finally{
    await Promise.all(clients.map(ctx=>ctx.close()));log.endedAt=new Date().toISOString();write();
    say('finished',log.downloads.length,'files',log.failures.length,'failures',log.browserErrors.length,'browser errors');
  }
}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:chrome,args:['--disable-gpu']});
  try{for(const a of products){
    if(process.argv[3]&&a!==process.argv[3])continue;
    const sizes=process.argv[4]?process.argv[4].split(',').map(Number):[1440,390,320];
    await Promise.all(sizes.map(w=>run(browser,a,w)));
  }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

