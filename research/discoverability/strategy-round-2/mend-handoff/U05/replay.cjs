const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const base=process.env.URL,dir='evidence/',path='site/productive-ui/apps/mend/';
const rows=p=>p.locator('.session').count(),click=(p,sel)=>p.locator(sel).click();
const photo=(p,key,fullPage=false)=>p.screenshot({path:dir+key+'.png',fullPage});
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const note='Collect the pump from the courtyard at 12:30.';
const events=[];
function log(action,observation){
 const event={time:new Date(),action,observation};events.push(event);console.log(action,observation);
 fs.writeFileSync(dir+'journey.json',JSON.stringify(events,null,2));
}
async function download(p,selector,file){
 await click(p,'.export summary');
 const [d]=await Promise.all([p.waitForEvent('download'),click(p,selector)]);
 await d.saveAs(file);return d.suggestedFilename();
}
async function upload(p,file){
 await click(p,'.export summary');
 const [c]=await Promise.all([p.waitForEvent('filechooser'),click(p,'#open-workspace')]);
 await c.setFiles(file);
 await p.waitForSelector('#workspace-open:enabled');
 return p.innerText('#workspace-message');
}
async function compare(p,expected){
 const n=await rows(p),conflicts=Number(await p.innerText('#conflict-count')),coverage=await p.innerText('#coverage');
 assert.deepEqual([n,conflicts,coverage],[expected[0],expected[1],'6/6 covered']);
 return {sessionsInView:n,overlaps:conflicts,coverage}
}
(async()=>{
 const b=await chromium.launch();const errors=[];
 const page=async (width,height,js=true,locale='en-GB')=>{
  const p=await b.newPage({viewport:{width,height},locale,javaScriptEnabled:js,hasTouch:width<720,isMobile:width<720});
  p.setDefaultTimeout(3500);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const r=await p.goto(base);assert.equal(r.status(),200);return p;
 };
 try{
 log('Preview',{base,browser:b.version()});
 const d=await page(1440,900);
 const a=await page(390,844);
 await photo(d,'desktop',true);await photo(a,'phone-before');
 log('Fresh phone A',await compare(a,[6,2]));
 await click(a,'#rota-guide summary');await photo(a,'phone-guide',true);
 await click(d,'#rota-guide summary');await photo(d,'desktop-guide');
 assert.equal(await d.locator('h1').count(),1);
 const sampleFile=dir+'original.json';await download(a,'#export-workspace',sampleFile);
 assert.deepEqual(read(sampleFile),read(path+'sample.json'));
 log('Initial workspace matches all original sample fields',{sessions:read(sampleFile).sessions.length,history:read(sampleFile).history.length});
 await click(a,'#conflict-filter');
 log('Overlaps',await compare(a,[4,2]));
 await click(a,'[data-edit=s2]');
 log('Shared slot',await a.innerText('#use-slot'));await photo(a,'move');
 await click(a,'#use-slot');assert.equal(await a.inputValue('#start'),'10:45');assert.equal(await a.inputValue('#end'),'12:15');
 await click(a,'#session-form button[type=submit]');
 log('Move Clothes, keep both volunteers',await compare(a,[2,1]));
 await click(a,'[data-id=s4] [data-overlap-person=p4]');
 assert.equal(await a.inputValue('[name=keep-session]:checked'),'s4');
 await photo(a,'keep');await click(a,'#overlap-apply');
 assert.equal(await a.innerText('#empty h3'),'No overlaps left.');
 await click(a,'#clear-filter');
 log('Keep Elliot on Chairs',await compare(a,[6,0]));
 await click(a,'[data-notes=s3]');await click(a,'[data-note-edit=s3]');await a.fill('#note-text',note);
 await click(a,'#close-note');
 const hand=dir+'handover.json';
 const name=await download(a,'#export-workspace',hand);
 const pack=read(hand);
 assert.equal(pack.sessions.length,6);assert.equal(pack.history.length,3);assert.deepEqual(pack.sessions[1].volunteers.slice().sort(),['p1','p3']);assert.deepEqual(pack.sessions[4].volunteers,['p1']);assert.deepEqual(pack.noteDrafts,[['s3',note]]);
 log('Export from A',{name,view:pack.view,noteDrafts:pack.noteDrafts,history:pack.history.length});
 const second=await page(360,800,true,'en-US');
 await compare(second,[6,2]);const msg=await upload(second,hand);assert.match(msg,/6 sessions · 6 staffed · 0 overlaps · 1 draft/);
 await photo(second,'import');await click(second,'#workspace-open');
 assert.equal(await second.getAttribute('[data-notes=s3]','aria-expanded'),'true');
 log('Phone B with separate storage opens A’s download',{msg,...await compare(second,[6,0])});
 await photo(second,'phone-after',true);
 await second.reload();await click(second,'[data-edit=s3]');
 assert.equal(await second.inputValue('#note-text'),note);
 await photo(second,'resume');
 await click(second,'#note-form button[type=submit]');await second.reload();assert.equal(await second.innerText('[data-note-edit=s3]'),note);
 log('Phone B resumed the draft, saved and reloaded',await second.innerText('[data-note-edit=s3]'));
 await download(second,'#export-workspace',dir+'finished.json');const completed=read(dir+'finished.json');
 assert.equal(completed.history.length,4);assert.deepEqual(completed.noteDrafts,[]);assert.equal(completed.sessions[2].notes,note);
 await download(second,'#export-html',dir+'schedule.html');await download(second,'#export-csv',dir+'schedule.csv');
 const h=fs.readFileSync(dir+'schedule.html','utf8'),csv=fs.readFileSync(dir+'schedule.csv','utf8');assert.equal((h.match(/<article>/g)||[]).length,6);assert.equal(csv.split('\r\n').length,7);assert.ok(h.includes(note)&&csv.includes(note));
 assert.ok(!h.includes('Overlap:'));const standalone=await b.newPage({javaScriptEnabled:false});await standalone.goto('file://'+process.cwd()+'/'+dir+'schedule.html');assert.equal(await standalone.locator('article').count(),6);
 log('Phone B outputs',{htmlArticles:6,csvDataRows:6,noteInBoth:true,remainingDrafts:completed.noteDrafts.length});
 await click(second,'#undo');await click(second,'#undo');await second.reload();
 log('Undo twice on phone B restores A’s earlier overlap',await compare(second,[6,1]));
 const nojs=await page(375,812,false);await click(nojs,'#rota-guide summary');await photo(nojs,'no-script',true);
 const guide=await nojs.innerText('#rota-guide');assert.match(guide,/Workspace \(.json\)/);
 const example=dir+'from-guide.json';
 const [dl]=await Promise.all([nojs.waitForEvent('download'),click(nojs,'a[href="handover.json"]')]);await dl.saveAs(example);
 assert.deepEqual(read(example),pack);
 const [sdl]=await Promise.all([nojs.waitForEvent('download'),click(nojs,'a[href="sample.json"]')]);await sdl.saveAs(dir+'from-guide-start.json');assert.deepEqual(read(dir+'from-guide-start.json'),read(sampleFile));
 log('JavaScript off guide and native downloads',{guide:guide.length,files:['sample.json','handover.json']});
 await upload(d,example);await click(d,'#workspace-open');await compare(d,[6,0]);await click(d,'[data-edit=s3]');assert.equal(await d.inputValue('#note-text'),note);await click(d,'#close-note');
 log('Desktop can resume the example from the public guide',note);
 const f=await page(390,844),recipient=await page(360,800);
 await click(f,'[data-edit=s3]');await f.fill('#start','11:15');await click(f,'#close-editor');
 await f.selectOption('#filter','p1');await click(f,'#conflict-filter');
 await download(f,'#export-workspace',dir+'filtered.json');
 await upload(recipient,dir+'filtered.json');await click(recipient,'#workspace-open');
 assert.equal(await recipient.inputValue('#filter'),'p1');
 assert.equal(await recipient.getAttribute('#conflict-filter','aria-pressed'),'true');
 assert.equal(await recipient.locator('.resume-draft').count(),0);
 await photo(recipient,'filtered-after');await click(recipient,'#save-status button');
 assert.equal(await recipient.inputValue('#start'),'11:15');
 assert.equal(await recipient.innerText('#editor-heading'),'Bikes back on the road');
 await photo(recipient,'filtered-resume');await click(recipient,'#session-form button[type=submit]');
 await recipient.reload();assert.equal(await recipient.inputValue('#filter'),'all');
 assert.equal(await recipient.locator('#save-status button').count(),0);
 assert.equal(await recipient.innerText('[data-id=s3] .time .start'),'11:15');
 log('Filtered workspace',{initialVolunteer:'p1',overlapsOnly:true,resumeButtonsInList:0,headerResumes:'Bikes back on the road',newStartAfterReload:'11:15'});
 await click(f,'[data-id=s5] [data-overlap-person=p4]');
 await f.check('[name=keep-session][value=s5]');await f.selectOption('#cover-s4','p2');
 await photo(f,'cover');await click(f,'#overlap-apply');await click(f,'#conflict-filter');await f.selectOption('#filter','all');
 assert.equal(await f.locator('[data-id=s4] [data-person=p2]').count(),1);log('Alternate route: Tom covers Chairs',await compare(f,[6,1]));
 await click(f,'#undo');await compare(f,[6,2]);await click(f,'.export summary');await photo(f,'files');
 await f.setViewportSize({width:640,height:320});await f.locator('#print').scrollIntoViewIfNeeded();assert.ok((await f.locator('#print').boundingBox()).y<320);
 await f.setViewportSize({width:390,height:844});await click(f,'.export summary');
 const msgBefore=await upload(f,path+'handover.json');await click(f,'#workspace-cancel');assert.equal(await f.locator('.resume-draft').count(),1);
 await compare(f,[6,2]);log('Cancel importing a different workspace retains original state',{preview:msgBefore,overlaps:2,draft:1});
 const raw=await (await d.request.get(base)).text();
 const item=JSON.parse(raw.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
 const title=await d.title(),description=await d.locator('meta[name=description]').getAttribute('content');
 assert.equal(item.name,title);assert.equal(item.description,description);
 for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]'])assert.equal(await d.getAttribute(selector,'content'),title);
 for(const selector of ['meta[property="og:description"]','meta[name="twitter:description"]'])assert.equal(await d.getAttribute(selector,'content'),description);
 assert.equal(item.mainEntity.url,await d.getAttribute('link[rel=canonical]','href'));assert.equal(item.mainEntity.name,'MEND');
 for(const value of ['45-minute','15-minute','Open workspace…','handover.json','Source by susuky'])assert.ok(raw.includes(value));
 log('Initial HTML',{title,description,canonical:item.mainEntity.url,app:item.mainEntity.name,owner:item.mainEntity.author.name});
 const entry=await page(390,844);await entry.goto(base+'?overlaps=1');
 assert.equal(await entry.getAttribute('link[rel=canonical]','href'),item.mainEntity.url);
 log('README direct overlap link',await compare(entry,[4,2]));
 const widths=[320,360,375,390,600,720,721,768,1024,1440],stats=[];
 for(const width of widths){
  await d.setViewportSize({width,height:844});
  const v=await d.evaluate(()=>{
   const rect=sel=>document.querySelector(sel).getBoundingClientRect();
   return {width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,guideGap:Math.round(rect('#filter').left-rect('#rota-guide summary').right),header:rect('.masthead').height};
  });assert.equal(await d.locator('#save-status button').isVisible(),true);
  stats.push(v);if(width===320||width===768)await photo(d,'screen-'+width);
 }
 log('Widths',stats);assert.ok(stats.every(s=>s.overflow===0&&s.guideGap>=0));assert.deepEqual(errors,[]);
 log('Pass',{pageErrors:errors});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
