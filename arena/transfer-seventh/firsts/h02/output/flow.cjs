require('./helper.cjs')(async({pageFor,viewports,fs,assert,errors})=>{
const label=process.argv[2];
const log=[];
const record=(...a)=>{log.push(a);fs.writeFileSync('output/'+label+'-interaction.json',JSON.stringify(log,null,2));console.log(...a)};
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
const choose=async(p,file)=>{const evt=p.waitForEvent('filechooser');await p.click('#open');await (await evt).setFiles(file);await p.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Opened'))};
const download=async(p,sel,file)=>{const evt=p.waitForEvent('download');await p.click(sel);const d=await evt;await d.saveAs(file);return fs.readFileSync(file,'utf8')};
const sample=JSON.parse(fs.readFileSync('input/session.json')),third=v=>v.regions.find(r=>r.id==='R03');
for(const vp of viewports){
 const p=await pageFor(vp),w=vp[0],phone=w<500,c=await p.context().newCDPSession(p);
 const click=async s=>phone?p.locator(s).tap():p.locator(s).click();
 const drag=async(s,dx,abort=false)=>{
  const box=await p.locator(s).boundingBox();const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2);
  const hit=await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('[data-part],.mark')?.outerHTML.slice(0,55),{x,y});
  if(phone){
   const move=(type,z)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:z===null?[]:[{x:z,y}]});
   await move('touchStart',x);for(let i=1;i<=5;i++)await move('touchMove',Math.round(x+i*dx/5));
   await move(abort?'touchCancel':'touchEnd',null);
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:5});if(abort)await p.keyboard.press('Escape');await p.mouse.up();
  }
  await p.waitForTimeout(50);
  const v=await state(p),r=third(v);record(w,s,dx,hit,[r.startMs,r.endMs],v.history.length,abort?'cancel':'commit');
  return v;
 };
 try{
 await choose(p,'input/session.json');
 record(w,'viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]));
 await click('.mark[data-id=R03]');assert.equal((await state(p)).workspace.selected,'R03');
 const a=await drag('.move',24);assert.equal(third(a).endMs-third(a).startMs,1300);assert(third(a).startMs>9200);assert.equal(a.history.length,1);
 const b=await drag('.handle.start',-17);assert(third(b).startMs<third(a).startMs);assert.equal(third(b).endMs,third(a).endMs);
 const d=await drag('.handle.end',18);assert(third(d).endMs>third(b).endMs);assert.equal(third(d).startMs,third(b).startMs);assert.equal(d.history.length,3);
 assert.deepEqual((await drag('.move',15,true)).regions,d.regions);
 assert.deepEqual((await drag('.handle.start',158)).regions,d.regions);
 await p.reload();await p.waitForSelector('article');await click('#undo');assert.deepEqual((await state(p)).regions,b.regions);await click('#redo');assert.deepEqual((await state(p)).regions,d.regions);
 await p.fill('#find','bell');await click('article[data-id=R03] .action-pencil');await p.fill('#start','19001');await p.fill('#end','19000');await click('form [type=submit]');assert(await p.isVisible('#error'));assert.deepEqual((await state(p)).regions,d.regions);
 await p.fill('#start',String(third(d).startMs));await p.fill('#end',String(third(d).endMs));await p.fill('#note','Unsaved "東" note,\nline 2');await p.keyboard.press('Escape');
 await click('article[data-id=R02] .row-select');await p.fill('#find','missing');await p.reload();await p.waitForSelector('.empty');assert.equal((await state(p)).workspace.selected,'R02');
 await p.fill('#find','bell');await click('article[data-id=R03] .action-pencil');assert.equal(await p.inputValue('#note'),'Unsaved "東" note,\nline 2');await click('#cancel');
 const file='output/'+label+'-'+w+'.json';
 const actual=JSON.parse(await download(p,'#save',file));assert.deepEqual(actual.regions,d.regions);assert.deepEqual(actual.history,d.history);assert.deepEqual(actual.recording,sample.recording);
 const csv=await download(p,'#csv','output/'+label+'-'+w+'.csv');assert(csv.includes('Checked by Zoë, ""quiet"" section.'));assert(csv.includes('Keep both steps,\nthen the pause.'));assert(csv.includes('R01'));record(w,'edit invalid, draft, undo/redo, JSON and CSV ok');
 const clean=await pageFor(vp);
 await choose(clean,file);assert.deepEqual((await state(clean)).regions,d.regions);assert.equal((await state(clean)).workspace.selected,'R03');
 await clean.click('#undo');assert.deepEqual((await state(clean)).regions,b.regions);
 await clean.click('article[data-id=R03] .action-pencil');assert.equal(await clean.inputValue('#note'),'Unsaved "東" note,\nline 2');assert.equal(await clean.inputValue('#end'),String(third(b).endMs));await clean.click('form [type=submit]');
 const next=await state(clean);assert.equal(third(next).note,'Unsaved "東" note,\nline 2');assert.deepEqual(third(next).tags,['east']);assert.deepEqual(next.regions[1],sample.regions[1]);
 await clean.click('#preview');await clean.waitForFunction(()=>!document.querySelector('audio').paused);const first=await clean.evaluate(()=>document.querySelector('audio').currentTime);
 await clean.waitForFunction(()=>document.querySelector('audio').paused);const last=await clean.evaluate(()=>document.querySelector('audio').currentTime);assert(Math.abs(first*1000-third(next).startMs)<250);assert(Math.abs(last*1000-third(next).endMs)<30);
 await clean.click('#play');await clean.waitForFunction(n=>document.querySelector('audio').currentTime>n+.05,last);await clean.click('#play');
 record(w,'fresh open, undo, save draft, preview, full playback ok',first,last);
 await clean.close();
 await click('#clear');await click('article[data-id=R05] .action-seek');assert.equal(await p.evaluate(()=>document.querySelector('audio').currentTime),17.1);
 await click('#add');await p.fill('#label','Test overlap');await p.fill('#start','17101');await p.fill('#end','20000');await click('form [type=submit]');assert.equal((await state(p)).regions[5].endMs,20000);
 await click('article[data-id=R06] .action-trash');await click('#undo');assert.equal((await state(p)).regions[5].label,'Test overlap');await click('#undo');assert.equal((await state(p)).regions.length,5);
 record(w,'neighbor seek, add overlapping, delete, undo both OK');
 }catch(e){record(w,'ERROR',String(e.stack));await p.screenshot({path:'output/'+label+'-'+w+'-failure.png'});process.exitCode=1}
 await p.close()
}
})