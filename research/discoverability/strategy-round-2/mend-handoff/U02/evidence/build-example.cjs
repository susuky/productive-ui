const {chromium}=require('playwright'), fs=require('fs'), assert=require('assert/strict');
const root='site/productive-ui/apps/mend/', seed=JSON.parse(fs.readFileSync(root+'sample.json'));
const log=(...items)=>console.log(new Date().toISOString(),...items);
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768},locale:'en-GB'});
 page.setDefaultTimeout(3500);page.on('pageerror',err=>log(err));
 const res=await page.goto(process.env.URL);log(res.status(),await page.title());await page.screenshot({path:root+'mend.png'});
 const download=async(id,path)=>{await page.click('.export summary');const [d]=await Promise.all([page.waitForEvent('download'),page.click(id)]);await d.saveAs(path);log('Saved',d.suggestedFilename(),path)};
 await download('#export-workspace','evidence/clean.json');assert.deepEqual(JSON.parse(fs.readFileSync('evidence/clean.json')),seed);
 await page.click('#conflict-filter');
 for(const [id,keep] of [['p1','s1'],['p4','s4']]){
 await page.locator('[data-overlap-person='+id+']').first().click();assert.equal(await page.locator('[name=keep-session]:checked').inputValue(),keep);
 await page.click('#overlap-apply');log('Saved',id,keep,await page.innerText('#conflict-filter'),await page.innerText('#coverage'))}
 await page.click('#clear-filter');
 await page.click('[data-note-edit=s4]');await page.fill('#note-text','Clamps at bench two. Collect the oak stool at 13:15.');await page.click('#note-form .primary');
 await page.click('[data-note-edit=s6]');await page.fill('#note-text','Check the green box before closing.');await page.click('#close-note');
 await page.click('#conflict-filter');
 await download('#export-workspace',root+'handover.json');
 const x=JSON.parse(fs.readFileSync(root+'handover.json'));
 const expected=structuredClone(seed);
 expected.history.push(structuredClone(expected.sessions));expected.sessions[1].volunteers=['p3'];
 expected.history.push(structuredClone(expected.sessions));expected.sessions[4].volunteers=['p1'];
 expected.history.push(structuredClone(expected.sessions));expected.sessions[3].notes='Clamps at bench two. Collect the oak stool at 13:15.';
 expected.noteDrafts=[['s6','Check the green box before closing.']];expected.view.overlapsOnly=true;
 assert.deepEqual(x,expected);log('Matched six sessions, saved note, unsaved draft, overlap filter and four snapshots');
 await page.click('#clear-filter');await download('#export-html','evidence/rota.html');await download('#export-csv',root+'rota.csv')
 for(const width of [320,360,390,768]){
 const p=await browser.newPage({viewport:{width,height:568},locale:'en-GB'});await p.goto(process.env.URL);await p.screenshot({path:'evidence/layout-'+width+'.png'})
 log(width,await p.locator('.masthead,.context-strip,.export summary,#save-status').evaluateAll(els=>els.map(e=>[e.className,e.offsetHeight,e.innerText])),await p.evaluate(()=>document.body.scrollWidth));
 await p.click('.export summary');await p.screenshot({path:'evidence/files-'+width+'.png'})
 }
 }finally{await browser.close()}
})();
