const {chromium}=require('playwright'), fs=require('node:fs'), assert=require('node:assert/strict');
const root='site/productive-ui/apps/mend/', url=process.env.URL, dir='evidence/';
const load=p=>JSON.parse(fs.readFileSync(p)), seed=load(root+'sample.json'), example=load(root+'handover.json');
const log=(...a)=>console.log(new Date().toISOString(),...a);
const names={p1:'Priya Shah',p2:'Tom Bennett',p3:'Marta Silva',p4:'Elliot Green'};
async function download(p,selector,filename){
 const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)]); await d.saveAs(dir+filename); log('download',d.suggestedFilename(),filename)
}
async function exportFile(p,filename,id='#export-workspace'){await p.click('.export summary');await download(p,id,filename)}
async function open(p,file,ok=true){
 if(!await p.isVisible('#open-workspace'))await p.click('.export summary');
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#open-workspace')]);await fc.setFiles(dir+file);
 await p.waitForSelector('#workspace-open:enabled');log('preview',await p.innerText('#workspace-message'));await p.click(ok?'#workspace-open':'#workspace-cancel')
}
async function verifyRows(p,expected){
 assert.equal(await p.locator('article.session').count(),6)
 for(const s of expected.sessions){
  const row=p.locator('[data-id='+s.id+']');
  assert((await row.innerText()).includes(s.title))
  assert.equal(await row.locator('.station').innerText(),s.station)
  assert.deepEqual(await row.locator('.person').evaluateAll(els=>els.map(el=>el.dataset.person)),s.volunteers)
  if(!await row.locator('.note-edit').isVisible())await row.locator('.note-toggle').click()
  assert.equal(await row.locator('.note-edit').innerText(),s.notes)
  assert.equal((await row.locator('.time .start').textContent()),s.start.replace(/^0/,''))
  assert((await row.locator('.time .end').textContent()).includes(s.end.replace(/^0/,'')))
 }
 log('matched all 6 visible titles, stations, volunteers, times, notes')
}
(async()=>{
const browser=await chromium.launch({headless:true,args:['--disable-gpu']}); const errors=[];
const page=async(width,extra={})=>{const p=await browser.newPage({viewport:{width,height:width<800?568:800},locale:'en-GB',...(width<600?{isMobile:true,hasTouch:true}:{}),...extra});p.setDefaultTimeout(4000);p.on('pageerror',err=>errors.push(String(err)));return p};
try{
log('Chromium',browser.version(),url)
for(const width of [360,1366]){
 const p=await page(width);const r=await p.goto(url);assert.equal(r.status(),200);await p.click('.guide-link');
 assert.equal(p.url(),url+'handover.html');log('guide',width,await p.title());await p.screenshot({path:dir+'guide-'+width+'.png'});
 await download(p,'a[href="sample.json"]','input-'+width+'.json');assert.deepEqual(load(dir+'input-'+width+'.json'),seed);
 await download(p,'.actions a[href="handover.json"]','worked-'+width+'.json');assert.deepEqual(load(dir+'worked-'+width+'.json'),example);
 await download(p,'.actions a[href="rota.csv"]','worked-'+width+'.csv')
 await p.click('nav .start');assert.equal(await p.innerText('#conflict-count'),'2')
 for (const [who,id,count] of [['p1','s1','1'],['p4','s4','0']]){
  await p.locator('[data-overlap-person='+who+']').first().click()
  assert.equal(await p.locator('[name=keep-session]:checked').inputValue(),id)
  await p.click('#overlap-apply');assert.equal(await p.innerText('#conflict-count'),count);assert.equal(await p.innerText('#coverage'),'6/6 covered')
 }
 await p.click('#clear-filter');
 for(const [id,note,submit] of [['s4','Clamps at bench two. Collect the oak stool at 13:15.',true],['s6','Check the green box before closing.',false]]){
 if(!await p.isVisible('[data-note-edit='+id+']'))await p.click('[data-notes='+id+']')
 await p.click('[data-note-edit='+id+']');await p.fill('#note-text',note);await p.click(submit?'#note-form .primary':'#close-note')
 }
 await p.click('#conflict-filter')
 const file='transfer-'+width+'.json';await exportFile(p,file);
 const exp=structuredClone(example);if(width<600)exp.view.openNotes=['s4','s6'];assert.deepEqual(load(dir+file),exp);
 const q=await page(320);await q.goto(url+'handover.html#phone');await q.click('#phone .start');assert(await q.isVisible('#open-workspace'));
 await open(q,file,false);assert.equal(await q.innerText('#conflict-count'),'2');await open(q,file);
 await q.screenshot({path:dir+'incoming-'+width+'.png'});assert(await q.isVisible('#resume-draft'));assert.equal(await q.innerText('#conflict-count'),'0');
 await exportFile(q,'roundtrip-'+width+'.json');assert.deepEqual(load(dir+'roundtrip-'+width+'.json'),exp)
 await q.click('#resume-draft');assert.equal(await q.inputValue('#note-text'),exp.noteDrafts[0][1]);await q.screenshot({path:dir+'resumed-'+width+'.png'});
 const changed='Check the green box before closing. Box checked. ✓';await q.fill('#note-text',changed);await q.click('#note-form .primary');await q.reload();
 const updated=structuredClone(exp);updated.sessions[5].notes=changed;await verifyRows(q,updated);await q.click('#undo');await verifyRows(q,exp);log('full transfer, resume, save, reload, undo',width)
}
const p=await page(360);await p.goto(url);await p.click('[data-edit=s2]');await p.click('#use-slot');assert.equal(await p.inputValue('#start'),'10:45');assert.equal(await p.inputValue('#end'),'12:15');await p.click('#session-form .primary');assert.equal(await p.innerText('#conflict-count'),'1');log('move Clothes',await p.locator('[data-id=s2]').innerText());
await p.locator('[data-overlap-person=p4]').first().click();await p.check('[name=keep-session][value=s5]');log('cover',await p.innerText('#overlap-editor'));await p.click('#overlap-apply');assert.equal(await p.innerText('#coverage'),'5/6 covered');assert.equal(await p.innerText('#conflict-count'),'0');await p.click('#undo')
await p.locator('[data-overlap-person=p4]').first().click();await p.check('[name=keep-session][value=s5]');await p.selectOption('#cover-s4','p2');await p.click('#overlap-apply');assert.equal(await p.innerText('#coverage'),'6/6 covered');assert.equal(await p.innerText('#conflict-count'),'0');log('cover applied',await p.locator('[data-id=s4]').innerText())
await p.click('[data-edit=s3]');await p.click('#session-details summary');await p.fill('#station','New courtyard');await p.click('#close-editor');await p.selectOption('#filter','p1');await exportFile(p,'mine.json')
const tablet=await page(768);await tablet.goto(url);await open(tablet,'mine.json');assert(await tablet.isVisible('#resume-draft'));await tablet.click('#resume-draft');assert.equal(await tablet.inputValue('#station'),'New courtyard');await tablet.click('#session-form .primary');await tablet.reload();await exportFile(tablet,'updated.json');const u=load(dir+'updated.json');assert.equal(u.sessions[2].station,'New courtyard');assert.deepEqual(u.sessions[3].volunteers,['p2']);assert.deepEqual(u.sessions[1].volunteers.slice().sort(),['p1','p3']);log('session draft saved',u.sessions[2])
const nojs=await page(360,{javaScriptEnabled:false});await nojs.goto(url);await nojs.click('.worked summary');log('no scripts',await nojs.innerText('body'));await nojs.click('.guide-link');assert((await nojs.innerText('body')).includes('45 min overlap'));await nojs.screenshot({path:dir+'noscript.png'})
const view=await page(360);await view.goto(require('node:url').pathToFileURL(process.cwd()+'/evidence/rota.html').href);assert.equal(await view.locator('article').count(),6);for(const [i,s] of example.sessions.entries()){const row=await view.locator('article').nth(i).innerText();for(const item of [s.title,s.station,s.notes,s.start.replace(/^0/,''),s.end.replace(/^0/,''),...s.volunteers.map(id=>names[id])])assert(row.includes(item),item)}log('HTML opened, all rows correct')
assert.deepEqual(errors,[]);log('PASS')
}finally{await browser.close()}
})()
