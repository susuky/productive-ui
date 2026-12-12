const {chromium}=require('playwright'), fs=require('fs')
const log=(...a)=>{console.log(...a);fs.appendFileSync('evidence/before2.jsonl',JSON.stringify([new Date().toISOString(), ...a])+'\n')}
;(async()=>{
const b=await chromium.launch({headless:true,args:['--disable-gpu']})
try {
for(const width of [1366,360]){
const p=await b.newPage({viewport:{width,height:width===360?600:768},locale:'en-GB'})
p.setDefaultTimeout(3500);const r=await p.goto(process.env.URL);log(width,r.status(),await p.locator('body').innerText())
await p.screenshot({path:'evidence/before2-'+width+'.png'})
await p.click('#conflict-filter')
for(const who of ['p1','p4']){await p.locator('[data-overlap-person='+who+']').first().click();log(who,await p.locator('#overlap-editor').innerText());await p.click('#overlap-apply')}
log(width,await p.locator('body').innerText())
await p.click('#clear-filter');if(await p.isVisible('[data-notes=s4]'))await p.click('[data-notes=s4]');await p.click('[data-note-edit=s4]');await p.fill('#note-text','Clamps at bench two');await p.click('#close-note')
await p.click('#conflict-filter');await p.click('.export summary');log(width,'files',await p.locator('.export').innerText())
const [d]=await Promise.all([p.waitForEvent('download'),p.click('#export-workspace')]);let file='evidence/before2-'+width+'.json';await d.saveAs(file)
const phone=await b.newPage({viewport:{width:360,height:600},locale:'en-GB'})
await phone.goto(process.env.URL);await phone.click('.export summary');const [fc]=await Promise.all([phone.waitForEvent('filechooser'),phone.click('#open-workspace')]);await fc.setFiles(file);await phone.click('#workspace-open');log(width,'on phone',await phone.locator('body').innerText(),'resume',await phone.locator('.resume-draft').count());await phone.screenshot({path:'evidence/before2-phone-'+width+'.png'});await phone.click('#clear-filter');await phone.click('.resume-draft');log(width,'after clear',await phone.inputValue('#note-text'))
}
}finally{await b.close()}
})()
