const {chromium}=require('playwright'), assert=require('assert/strict'), fs=require('fs');
(async()=>{const b=await chromium.launch({headless:true,args:['--disable-gpu']});try{
const p=await b.newPage({viewport:{width:360,height:568},locale:'en-GB',isMobile:true,hasTouch:true});
p.setDefaultTimeout(4000);const r=await p.goto(process.env.URL+'handover.html#phone');console.log(new Date(),r.status(),p.url());
const [d]=await Promise.all([p.waitForEvent('download'),p.click('#phone a[download]')]);await d.saveAs('evidence/from-guide.json');
await p.click('#phone .start');const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#open-workspace')]);await fc.setFiles('evidence/from-guide.json');await p.waitForSelector('#workspace-open:enabled');
console.log(await p.innerText('#workspace-dialog'));await p.click('#workspace-open');await p.click('#resume-draft');assert.equal(await p.inputValue('#note-text'),'Check the green box before closing.');await p.fill('#note-text','Box checked on another phone');await p.click('#note-form .primary');await p.reload();await p.click('[data-notes=s6]');assert.equal(await p.innerText('[data-note-edit=s6]'),'Box checked on another phone');console.log('direct download and resume PASS');
const img=await p.request.get(process.env.URL+'mend.png');console.log(img.status(),img.headers()['content-type'])
}finally{await b.close()}})()
