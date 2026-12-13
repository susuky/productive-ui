const {chromium}=require('playwright'), fs=require('fs'), http=require('http'), assert=require('assert/strict');
const sample=JSON.parse(fs.readFileSync('site/sample.json','utf8'));
const prefix='/proof/nested/sheet/';
const server=http.createServer((req,res)=>{
  const item=req.url.slice(prefix.length)||'index.html';
  const mime={'app.js':'text/javascript','style.css':'text/css','sample.json':'application/json','index.html':'text/html'}[item];
  if(!mime){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':mime+';charset=utf-8'});
  res.end(fs.readFileSync('site/'+item));
});
const run=process.argv[2]||'run1';
const dir='output/'+run;
fs.mkdirSync(dir,{recursive:true});
const log=[];
const report=(...args)=>{console.log(...args);log.push(args);fs.writeFileSync(dir+'/results.json',JSON.stringify(log,null,2))};
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const origin='http://127.0.0.1:'+server.address().port;
  const url=origin+prefix;
  const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu'],headless:true});
  let fail=0;
  try {
    for(const [width,height] of [[320,480],[390,640],[1440,900]]) {
      const phone=width<600;
      const context=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true});
      const errors=[],outside=[];
      await context.route('**/*',route=>{
        if(route.request().url().startsWith(origin+'/')) return route.continue();
        outside.push(route.request().url()); return route.abort();
      });
      const p=await context.newPage();
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(3500);
      const tap=selector=>phone?p.tap(selector):p.click(selector);
      const field=k=>'input[name="'+k+'"]';
      const value=async k=>Number(await p.inputValue(field(k)));
      const edit=async(k,n)=>{await p.fill(field(k),String(n));await p.press(field(k),'Enter')};
      const capture=label=>p.screenshot({path:dir+'/'+width+'-'+label+'.png'});
      const ready=()=>p.waitForSelector('#paper [data-id]');
      const selection=()=>p.evaluate(()=>[document.querySelector('#pages [aria-pressed=true]').textContent,document.querySelector('#identity .name').textContent,document.querySelector('#identity .detail').textContent]);
      const select=async n=>{if(phone) await tap('#choose');await tap('#list button:nth-child('+n+')')};
      const download=async selector=>{
        const [f]=await Promise.all([p.waitForEvent('download'),tap(selector)]);
        return fs.readFileSync(await f.path(),'utf8');
      };
      const uploader=async json=>{
        await tap('summary');
        const [chooser]=await Promise.all([p.waitForEvent('filechooser'),tap('#import')]);
        await chooser.setFiles({name:'proof.json',mimeType:'application/json',buffer:Buffer.from(json)});
        await p.waitForFunction(()=>document.querySelector('#file').value==='');
      };
      const inspectLayout=async state=>{
        const layout=await p.evaluate(()=>{
          const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
          const parts=Array.from(document.querySelectorAll('header, main, #paper, #identity, #status, #warning, .properties input, #right, #print, .zoom, #pages')).filter(el=>el.offsetWidth);
          const outside=parts.filter(el=>{const r=el.getBoundingClientRect();return r.x<-.2||r.y<-.2||r.bottom>innerHeight+.3||r.right>innerWidth+.3}).map(el=>el.id||el.name||el.tagName);
          return {width:innerWidth,height:innerHeight,screen:document.documentElement.scrollWidth,scale:devicePixelRatio,touches:navigator.maxTouchPoints,paper:rect('#paper'),x:rect('[name=x]'),outside};
        });
        report(width,state,layout);
        assert.equal(layout.width,width);assert.equal(layout.height,height);assert.equal(layout.screen,width);
        assert.deepEqual(layout.outside,[]);assert.equal(layout.scale,1);assert.ok(layout.paper[3]>200);
      };
      try {
        await p.goto(url); await ready();
        await capture('fresh');
        await inspectLayout('initial');
        assert.equal(await p.locator('#paper [data-id]').count(),9);
        assert.deepEqual(await selection(),['Front','#1 Studio pass','2027-03-20']);
        if(phone) {await tap('#choose');await capture('chooser');await tap('#list button:nth-child(2)')}
        else {await p.focus('#list button:first-child');await p.keyboard.press('Tab');await p.keyboard.press('Enter')}
        assert.deepEqual(await selection(),['Front','#2 Studio pass','2027-03-21']);
        await edit('x',102); assert.equal(await p.isDisabled('#status'),true);
        await edit('x',101.9); assert.match(await p.innerText('#status'),/2 flagged/);
        await edit('x',12);
        await capture('covered');await inspectLayout('covered');
        await tap('#status');assert.equal((await selection())[1],'#1 Studio pass');
        await tap('#warning button:first-child');assert.equal((await selection())[1],'#2 Studio pass');
        await tap('#warning .clear');assert.ok(await p.isDisabled('#status'));
        await tap('#undo');assert.equal(await value('x'),12);
        await tap('#status');
        const box=await p.locator('#paper').boundingBox();
        const point=(x,y)=>({x:box.x+(57+x)*box.width/210,y:box.y+(37+y)*box.height/297});
        const start=point(0,0),end=point(16,20);
        if(phone){
          const session=await context.newCDPSession(p);
          for(const [type,pts] of [['touchStart',[start]],['touchMove',[point(8,10)]],['touchMove',[end]],['touchEnd',[]]]) {
            await session.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
            await p.waitForTimeout(40);
          }
          await session.detach();
        }else{
          await p.mouse.move(start.x,start.y);await p.mouse.down();await p.mouse.move(end.x,end.y,{steps:8});await p.mouse.up();
        }
        await p.waitForTimeout(100);
        report(width,'lower-layer drag',await value('x'),await value('y'),await selection());
        assert.equal((await selection())[1],'#1 Studio pass');
        assert.ok(Math.abs(await value('x')-28)<1.4 && Math.abs(await value('y')-32)<1.4);
        await tap('#undo');assert.equal(await value('x'),12);assert.equal(await value('y'),12);
        await tap('#right');assert.equal(await value('rotation'),90);
        assert.match(await p.innerText('#warning'),/Outside/);
        await capture('rotate');await inspectLayout('rotate');
        await tap('#left'); assert.equal(await value('rotation'),0);
        await tap('#more');assert.ok((await p.locator('#paper').boundingBox()).height>box.height*1.4);
        await tap('#fit');
        await tap('#pages button:nth-child(2)');await select(4);
        await edit('x',63.7);await edit('y',79.9);await edit('width',64);await edit('height',33);await edit('rotation',-23.5);
        if(phone)await tap('#mode');
        await edit('text','Desk & Help <Today>');await edit('date','2027-04-10');
        if(phone)await tap('#mode');
        await capture('edited');
        if(phone) await tap('#save');else await p.keyboard.press('Control+s');
        await p.reload();await ready();
        assert.deepEqual(await selection(),['Spare','#4 Desk & Help <Today>','2027-04-10']);
        assert.deepEqual(await Promise.all(['x','y','width','height','rotation'].map(value)),[63.7,79.9,64,33,-23.5]);
        await tap('summary');const json=await download('#export');const d=JSON.parse(json);
        assert.equal(d.pages.length,2);assert.equal(d.version,1);assert.equal(d.sticker,'desk');assert.equal(d.page,'p-spare');
        fs.writeFileSync(dir+'/'+width+'-handoff.json',json);
        await p.evaluate(()=>localStorage.clear());await p.reload();await ready();
        await uploader(json);assert.deepEqual(await selection(),['Spare','#4 Desk & Help <Today>','2027-04-10']);
        await tap('#undo');assert.equal((await selection())[0],'Front');
        await uploader(json);
        await uploader('{invalid');
        assert.match(await p.innerText('#toast'),/Choose a Paperform/);
        assert.equal((await selection())[0],'Spare');
        const artwork=await download('#download');
        fs.writeFileSync(dir+'/'+width+'.svg',artwork);
        const parsed=await p.evaluate(str=>{
          const svg=new DOMParser().parseFromString(str,'image/svg+xml').documentElement;
          return [svg.getAttribute('width'),svg.getAttribute('height'),svg.getAttribute('viewBox'),svg.children.length,svg.children[3].getAttribute('transform'),svg.querySelectorAll('defs, clipPath, [data-id]').length];
        },artwork);
        assert.deepEqual(parsed,['210mm','297mm','0 0 210 297',5,'translate(63.7 79.9) rotate(-23.5 32 16.5)',0]);
        assert.ok(artwork.includes('Desk &amp; Help &lt;Today&gt;'));
        if(!phone){
          await p.pdf({path:dir+'/A4.pdf',printBackground:true,preferCSSPageSize:true});
          const printed=await p.evaluate(()=>new XMLSerializer().serializeToString(document.querySelector('#output svg')));
          assert.equal(printed,artwork);
          await p.press('#save','ArrowRight');assert.equal(await value('x'),64.7);
          await p.keyboard.press('Control+z');assert.equal(await value('x'),63.7);
        }
        const old=structuredClone(sample);
        old.name='A legacy local project saved under a very long project name';old.pages[1].stickers[4].text='Legacy Volunteer';
        await p.evaluate(data=>localStorage.setItem('paperform:'+location.pathname,JSON.stringify({project:data,page:'p-spare',sticker:'staff'})),old);
        await p.reload();await ready();
        assert.equal((await selection())[1],'#5 Legacy Volunteer');await capture('legacy');await inspectLayout('legacy');
        await uploader(JSON.stringify(sample));assert.equal((await selection())[0],'Front');
        // Both pages can use the same sticker IDs. Reorder before handoff
        // to prove restoration keys on IDs and not visual row numbers.
        const dup=structuredClone(sample);
        const a=dup.pages[0].stickers[0],b=dup.pages[0].stickers[1];
        dup.pages[1].stickers=[{...a,x:30,y:60,width:40,height:20,rotation:90},
          {...b,x:50,y:60,width:40,height:20,rotation:90}];
        dup.page=dup.pages[1].id;dup.sticker=b.id;
        await uploader(JSON.stringify(dup));
        assert.deepEqual(await selection(),['Spare','#2 Studio pass','2027-03-21']);
        assert.ok(await p.isDisabled('#status'));
        await edit('x',49.99);
        assert.match(await p.innerText('#status'),/2 flagged/);
        await p.reload();await ready();
        assert.deepEqual(await selection(),['Spare','#2 Studio pass','2027-03-21']);
        assert.equal(await value('x'),49.99);
        await tap('summary');const handoff=JSON.parse(await download('#export'));
        handoff.pages[1].stickers.reverse();
        handoff.pages.reverse();
        const receiver=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-US'});
        const recipient=await receiver.newPage();
        await recipient.goto(url);await recipient.waitForSelector('#paper [data-id]');
        await recipient.setInputFiles('#file',{name:'received.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(handoff))});
        await recipient.waitForFunction(()=>document.querySelector('#identity .detail').innerText==='2027-03-21');
        await recipient.reload();
        await recipient.waitForSelector('#paper [data-id]');
        const received=await recipient.evaluate(()=>[document.querySelector('#pages [aria-pressed=true]').textContent,document.querySelector('#identity .name').textContent,document.querySelector('#identity .detail').textContent,document.querySelector('[name=x]').valueAsNumber]);
        assert.deepEqual(received,['Spare','#1 Studio pass','2027-03-21',49.99]);
        await receiver.close();
        await edit('x',30);
        const rect=await p.locator('#paper').boundingBox();
        const hitX=rect.x+rect.width*50/210,hitY=rect.y+rect.height*70/297;
        if(phone)await p.touchscreen.tap(hitX,hitY);else await p.mouse.click(hitX,hitY);
        assert.equal((await selection())[1],'#1 Studio pass');
        await edit('x',-5);
        assert.ok(await p.isDisabled('#status'));
        await edit('x',-5.01);
        assert.match(await p.innerText('#warning'),/Outside/);
        await tap('#warning .clear');
        assert.ok(await p.isDisabled('#status'));
        report(width,'rotated contact, 0.01 mm overlap/inset, reordered handoff with IDs shared between pages, layered tap and placement passed',received);
        await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('No storage')}});
        await tap('#save');assert.match(await p.innerText('#toast'),/unavailable/);
        assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
        report(width,'PASS');
      }catch(err){fail++;report(width,'FAIL',err.stack,errors,outside);await capture('failure')}
      finally{await context.close()}
    }
  }finally{await browser.close();server.close()}
  if(fail)process.exitCode=1;
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
