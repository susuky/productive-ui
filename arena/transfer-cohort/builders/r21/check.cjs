const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url='file://'+process.cwd()+'/app/index.html';
const err=[];
const nl='\n';
const sample=[
'# Field workshop','','An introduction to observational practice.','','## Equipment','','1. Prepare a sketchbook.','2. Charge the camera.','','### Exercise','','Talk through the goals in pairs.','','```markdown','# Fake heading','## Example','```','','~~~','# Another fake','~~~','','    # Indented','','Observations','------------','','Read the example before you begin.','',
...Array.from({length:14},(_,i)=>'## Station '+(i+1)+'\n\n### Exercise\n\nDiscuss **what changed** near the water.\n\nRecord your findings here.\n\n### Notes\n\nChoose a partner and compare.\n'),
'## Retrospective','','### Exercise','','Wrap up.','','###### A *small* [link](#test)','','End.',''
].join(nl);
const chapter=(sample.indexOf('## Station 9'));
const line=sample.slice(0,sample.indexOf('### Exercise',chapter)).split(nl).length-1;
async function page(browser,width,height=780) {
 const p=await browser.newPage({viewport:{width,height}});
 p.setDefaultTimeout(2400);
 p.on('pageerror',e=>{console.log('pageerror',e.message);err.push(e.message)});
 await p.goto(url);
 return p;
}
async function file(p,name,data) {
 await p.locator('#fileInput').setInputFiles({name,mimeType:'text/plain',buffer:Buffer.from(data)});
 await p.waitForTimeout(120);
}
async function download(p,id) {
 if (await p.locator('#savebutton').isHidden()) await p.click('#more');
 await p.click('#savebutton');
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#saveas-'+id)]);
 const content=fs.readFileSync(await d.path(),'utf8');
 console.log(id, d.suggestedFilename(),content.length);
 return content;
}
async function inspect(p) {
 await p.waitForTimeout(140);
 const result=await p.evaluate(()=>({
 pos:position,cur:editor.getCursor(),mode:reading,
 active:document.querySelector('#entries [aria-current]')?.ariaLabel,cm:editor.getScrollInfo().top,preview:out.scrollTop,
 offset:atOrBefore(blocks,position.line)?.node.getBoundingClientRect().top,
 viewport:document.body.scrollWidth,marks:marks.map(m=>[m.name,m.line,m.ch])}));
 console.log(JSON.stringify(result));return result;
}
async function desktop(browser) {
 const p=await page(browser,1376);
 await p.evaluate(src=>localStorage.setItem('content',src),sample);
 await p.reload();
 const loaded=await p.evaluate(()=>editor.getValue());
 assert.equal(loaded===sample,true,'legacy content');
 const names=await p.locator('#entries .name').allTextContents();
 console.log('headings',names.length,names.slice(0,9),names.slice(-5));
 assert(!names.some(n=>/fake|Indented|Example/i.test(n)));
 assert(names.includes('Observations')&&names.includes('A small link'));
 await p.screenshot({path:'workshop.png'});
 await p.keyboard.press('Alt+o');
 await p.keyboard.type('exercise');
 await p.keyboard.press('ArrowDown');
 await p.keyboard.press('ArrowDown');
 await p.keyboard.press('Enter');
 assert.equal((await inspect(p)).cur.line,sample.slice(0,sample.indexOf('### Exercise',sample.indexOf('## Station 1'))).split(nl).length-1);
 await p.click('#chapters');
 await p.locator('.jump').filter({hasText:'Exercise'}).nth(9).click();
 let r=await inspect(p);assert.equal(r.pos.line,line);assert.equal(r.cur.line,line);assert(r.offset>=54&&r.offset<200);
 await p.click('#readbutton');
 r=await inspect(p);assert.equal(r.pos.line,line);assert(r.offset>52&&r.offset<180);
 await p.click('#nightbutton');await p.waitForTimeout(190);await p.screenshot({path:'reader.png'});
 await p.click('#readbutton');
 r=await inspect(p);assert.equal(r.cur.line,line);
 await p.evaluate(l=>editor.setCursor(l+2,10),line);
 await p.keyboard.press('Alt+m');await p.fill('#markname','Riverbank – 觀察');await p.keyboard.press('Enter');
 r=await inspect(p);assert.deepEqual(r.marks,[['Riverbank – 觀察',line+2,10]]);
 await p.evaluate(()=>editor.replaceRange('Intro\n\n',{line:0,ch:0}));
 r=await inspect(p);assert.equal(r.marks[0][1],line+4);
 await p.click('.modify[title^=Rename]');await p.fill('#markname','Water level');await p.keyboard.press('Enter');
 await p.click('.jump');await p.keyboard.press('Control+s');await p.reload();
 await p.click('#bookmarks');r=await inspect(p);assert.deepEqual(r.marks,[['Water level',line+4,10]]);
 assert.equal(r.cur.line,line+4);
 const data=await download(p,'workspace');
 assert.equal(JSON.parse(data).markdown,'Intro\n\n'+sample);
 assert.equal(await download(p,'markdown'),'Intro\n\n'+sample);
 const rendered=await download(p,'html');
 assert(rendered.includes('Field workshop')&&!rendered.includes('data-location'));
 const p2=await page(browser,1200);
 await file(p2,'example.workspace.json',data);
 r=await inspect(p2);assert.deepEqual(r.marks,[['Water level',line+4,10]]);
 await p2.click('#bookmarks');await p2.click('.jump');r=await inspect(p2);assert.equal(r.cur.ch,10);
 await file(p2,'invalid.json','{bad');r=await inspect(p2);assert.equal(r.marks.length,1);
 await p2.click('.modify[title^=Remove]');await p2.click('#cancelmark');await p2.click('.modify[title^=Remove]');await p2.click('#confirmmark');
 await p2.reload();r=await inspect(p2);assert.equal(r.marks.length,0);
 const raw=sample.replaceAll('\n','\r\n');
 await file(p2,'duplicate.md',raw);
 assert.equal(await download(p2,'markdown'),raw);
 await p2.evaluate(()=>{editor.focus();editor.setSelection({line:2,ch:0},{line:2,ch:2})});
 await p2.keyboard.press('Control+b');
 assert.equal(await p2.evaluate(()=>editor.getLine(2).startsWith('**An**')),true);
 assert.equal(await p2.locator('#out strong').first().textContent(),'An');
 await p2.evaluate(()=>editor.setValue('An empty outline.'));assert.equal(await p2.locator('.jump').count(),0);
 await p2.evaluate(()=>editor.setValue('# Title\n\nOne\n\n## Two\n\nThree'));
 await p2.click('#chapters');await p2.locator('.jump').last().click();
 await p2.keyboard.press('Alt+m');await p2.fill('#markname','Above section');await p2.keyboard.press('Enter');
 await p2.evaluate(()=>editor.replaceRange('Preamble\n\n',{line:4,ch:0}));
 assert.equal((await inspect(p2)).marks[0][1],6);
 await p2.keyboard.press('Alt+o');await p2.keyboard.press('Escape');
 await p2.keyboard.press('Alt+r'); assert.equal((await inspect(p2)).mode,true);
 await p2.keyboard.press('Alt+r');
 await p2.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('storage full')}});
 await p2.click('#browsersavebutton');
 assert.equal(await p2.textContent('#saveState'),'Unsaved');
 console.log('DESKTOP PASS');
}
async function mobile(browser,width) {
 const p=await page(browser,width,670);
 await file(p,'workshop.md',sample);
 await p.click('#navtoggle');await p.screenshot({path:'drawer'+width+'.png'});
 await p.locator('.jump').filter({hasText:'Exercise'}).nth(9).click();
 let r=await inspect(p);assert.equal(r.cur.line,line);assert.equal(r.viewport,width);
 await p.click('#addbookmark');
 await p.fill('#markname','Long bookmark to review with the workshop group tomorrow');
 await p.screenshot({path:'add'+width+'.png'});await p.click('#confirmmark');
 await p.screenshot({path:'marks'+width+'.png'});
 await p.click('.jump');
 await p.click('#readbutton');
 r=await inspect(p);assert.equal(r.pos.line,line);assert(r.offset>=52&&r.offset<200);assert.equal(r.viewport,width);
 await p.click('#navtoggle');await p.click('#chapters');
 await p.locator('.jump').filter({hasText:'Station 5'}).click();
 let r2=await inspect(p);
 await p.click('#readbutton');r=await inspect(p);assert.equal(r.cur.line,r2.pos.line);
 await p.click('#more');await p.click('#nightbutton');assert(await p.locator('.nightmode').count());
 await download(p,'workspace');
 await p.click('#navtoggle');await p.click('#bookmarks');await p.click('.modify[title^=Rename]');
 await p.fill('#markname','Review');await p.click('#confirmmark');await p.click('.modify[title^=Remove]');await p.click('#confirmmark');
 assert.equal((await inspect(p)).marks.length,0);
 console.log('MOBILE PASS',width);
}
(async()=>{let b=await chromium.launch({args:['--no-sandbox']});try{
 const tests=await Promise.allSettled([desktop(b),mobile(b,390),mobile(b,320)]);
 for(const result of tests)if(result.status==='rejected'){console.error(result.reason);process.exitCode=1}
 assert.deepEqual(err,[]);
}finally{await b.close()}})();
