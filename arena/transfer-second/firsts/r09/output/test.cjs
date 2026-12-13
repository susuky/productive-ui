const fs=require('node:fs'), assert=require('node:assert/strict'), cp=require('child_process');
const {chromium}=require('playwright');
const sample=JSON.parse(fs.readFileSync('input/sample.json','utf8'));
const checks=[];
function pass(check){ checks.push(check); console.log('PASS',check) }
async function tests(url){
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']});
 const errors=[];
 try{
 const newPage=async(width,height,phone=false)=>{
   const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,acceptDownloads:true});
   p.setDefaultTimeout(3000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('requestfailed',req=>errors.push(req.url()));
   await p.goto(url); await p.waitForSelector('#paper [data-id]');
   return p;
 };
 const get=async(p,id)=>await p.locator('[name='+id+']').inputValue();
 const edit=async(p,id,value)=>{
   const field=p.locator('[name='+id+']');await field.fill(value); await field.press('Enter');
 };
 const dl=async(p,selector,filename)=>{
   const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
   await d.saveAs('output/'+filename);
   return fs.readFileSync('output/'+filename,'utf8');
 };
 const imp=async(p,project)=>{
   await p.click('summary');
   const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#import')]);
   await fc.setFiles({name:'sheet.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
   await p.waitForFunction(()=>document.querySelector('#file').value==='');
 };
 const screenshot=(p,name)=>p.screenshot({path:'output/'+name+'.png',animations:'disabled'});
 const m=await newPage(390,844,true);
 assert.equal(await m.locator('#paper [data-id]').count(),9);
 await m.tap('#paper [data-id="studio-21"]');
 assert.equal(await get(m,'date'),'2027-03-21');
 await m.tap('#open-list');
 await m.waitForTimeout(200);await screenshot(m,'picker');
 assert.equal(await m.locator('#list [aria-pressed=true] .detail').textContent(),'2027-03-21');
 await m.tap('#list button:first-child');
 assert.equal(await get(m,'date'),'2027-03-20');
 await m.tap('#open-list');await m.tap('#list button:nth-child(2)');
 assert.equal(await m.locator('#number').textContent(),'#2');
 pass('Phone · both Studio pass dates selected via paper and list, with corresponding artwork and number.');
 await m.tap('.nudge [data-dx="1"]');assert.equal(await get(m,'x'),'109');
 await m.tap('#undo');assert.equal(await get(m,'x'),'108');
 const cdp=await m.context().newCDPSession(m);
 const a=await m.locator('[data-id="studio-21"]').boundingBox();
 const b=await m.locator('#paper').boundingBox();
 const x=a.x+a.width/2,y=a.y+a.height/2;
 async function touch(type,dx,dy){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y:y+dy}]})}
 await touch('touchStart',0,0);
 for(let n=1;n<=6;n++) await touch('touchMove',-n*3,n*3);
 await touch('touchEnd');await m.waitForTimeout(100);
 const expectedX=108-18*210/b.width;
 console.log('drag target',expectedX,'actual',await get(m,'x'),await get(m,'y'));
 assert(Math.abs(+await get(m,'x')-expectedX)<0.2);
 assert.equal(await m.evaluate(()=>window.scrollY),0);
 assert.match(await m.textContent('#warning'),/Overlaps #1/);
 await screenshot(m,'overlap');
 await m.tap('#undo'); assert.equal(await get(m,'x'),'108');
 assert.equal(await get(m,'y'),'12');
 pass('Phone · 1 mm tap and touch drag follow the sheet scale. Overlap is flagged and one undo restores the drag.');
 await edit(m,'x','102');assert.equal(await m.textContent('#warning'),'');
 await edit(m,'x','101.9');assert.match(await m.textContent('#warning'),/Overlaps #1/);
 await edit(m,'x','110.5');await edit(m,'y','5');assert.equal(await m.textContent('#warning'),'');
 await edit(m,'y','4.9');assert.match(await m.textContent('#warning'),/Outside/);
 await edit(m,'y','15.3');await edit(m,'width','88.7');await edit(m,'height','46.8');
 await m.tap('#right');assert.equal(await get(m,'rotation'),'90');assert.match(await m.textContent('#warning'),/Outside/);
 await m.tap('#left');assert.equal(await get(m,'rotation'),'0');await edit(m,'rotation','-3.75');
 pass('Phone · edge contact, fractional overlap, 5 mm inset, resizing, both quarter turns and a negative angle.');
 await edit(m,'text','Sunday & friends');await edit(m,'date','21 Mar 2027');
 await m.tap('#pages button:last-child');
 assert.equal(await m.locator('#paper [data-id]').count(),5);
 await m.tap('[data-id="staff"]');await edit(m,'text','Floor host');
 await m.tap('#pages button:first-child');assert.equal(await get(m,'text'),'Sunday & friends');
 await screenshot(m,'edited-mobile');
 await m.tap('#save');await m.reload();await m.waitForSelector('#paper [data-id]');
 assert.equal(await get(m,'text'),'Sunday & friends');assert.equal(await get(m,'date'),'21 Mar 2027');
 assert.equal(await get(m,'rotation'),'-3.75');assert.equal(await m.textContent('#number'),'#2');
 await m.tap('summary');await screenshot(m,'project');
 const full=JSON.parse(await dl(m,'#export','transfer.json'));
 const expected=structuredClone(sample);
 Object.assign(expected.pages[0].stickers[1],{x:110.5,y:15.3,width:88.7,height:46.8,rotation:-3.75,text:'Sunday & friends',date:'21 Mar 2027'});
 expected.pages[1].stickers[4].text='Floor host';
 assert.deepEqual(full,expected);
 pass('Phone · page-specific selection, save/reload and JSON compare all 14 stickers with exactly two edited.');
 const d=await newPage(1360,768);
 await imp(d,full);await d.click('#list button:nth-child(2)');assert.equal(await get(d,'text'),'Sunday & friends');
 await d.keyboard.press('Control+z');assert.equal(await get(d,'text'),'Studio pass');assert.equal(await get(d,'date'),'2027-03-20');
 await imp(d,full);await d.click('#pages button:last-child');await d.click('#list button:last-child');
 assert.equal(await get(d,'text'),'Floor host');await d.keyboard.press('Control+s');await d.reload();await d.waitForSelector('#paper [data-id]');
 assert.equal(await get(d,'text'),'Floor host');
 await imp(d,{...full,pages:[]});assert.match(await d.textContent('#toast'),/Choose a Paperform project/);
 assert.equal(await get(d,'text'),'Floor host');await d.click('summary');assert.deepEqual(JSON.parse(await dl(d,'#export','returned.json')),expected);
 pass('Desktop · import from phone, undo import, save and reload Spare with selected label. Invalid JSON project rejected, both pages preserved.');
 const xml=await dl(d,'#download','spare.svg');
 assert(xml.includes('width="210mm"')&&xml.includes('height="297mm"')&&xml.includes('Floor host')&&!xml.includes('Sunday')&&!xml.includes('stroke-dasharray'));
 await d.click('#pages button:first-child');
 const front=await dl(d,'#download','front.svg');
 assert(front.includes('Sunday &amp; friends')&&front.includes('rotate(-3.75')&&!front.includes('Floor host'));
 pass('Standalone A4 SVG downloads for Front and Spare contain only the selected sheet, with escaped text, transforms and no guides.');
 await d.evaluate(()=>window.print=()=>{window.printClicked=true});
 await d.click('#print');assert(await d.evaluate(()=>window.printClicked));
 const pdf=async(name,expectedText,exclude)=>{
   const path='output/'+name+'.pdf';
   await d.pdf({path,printBackground:true,preferCSSPageSize:true});
   const info=cp.execFileSync('pdfinfo',[path],{encoding:'utf8'});console.log(info.match(/Page size:.*/)[0]);
   assert(/Pages:\s+1\b/.test(info));assert(/Page size:\s+59[3-7].* x 84[0-4]/.test(info));
   const txt=cp.execFileSync('pdftotext',[path,'-'],{encoding:'utf8'});
   assert(txt.includes(expectedText)&&!txt.includes(exclude)&&!txt.includes('Paperform')&&!txt.includes('Ready to print'));
 };
 await pdf('front','Print workshop','Floor host');
 await d.click('#pages button:last-child');await pdf('spare','Floor host','Print workshop');
 pass('Print button invoked. Chrome printed each page separately as a one-page A4 PDF with artwork only.');
 await d.evaluate(()=>Storage.prototype.setItem=()=>{throw new Error('full')});await d.click('#save');assert.match(await d.textContent('#toast'),/Export JSON/);
 pass('Simulated storage failure shows the Export JSON recovery action.');
 const wideName='Very long name / '.repeat(12);
 const long=structuredClone(sample); long.name=wideName; long.pages[0].name=wideName;long.pages[0].stickers[0].text=wideName; long.pages[0].stickers[0].date='';long.pages[0].stickers[1].text='';
 await imp(m,long);
 for (const [w,h] of [[320,568],[360,640],[390,460],[680,560],[768,1024],[931,660],[1280,720]]){
  await m.setViewportSize({width:w,height:h});await m.waitForTimeout(80);
  const dim=await m.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);console.log('widths',dim);
  assert(dim[0]<=dim[1]);if(w===320||w===768||w===931)await screenshot(m,'narrow-'+w);
 }
 pass('Long project, sheet and sticker names at 320–1280 px with no document overflow, including reduced viewport height.');
 assert.deepEqual(errors,[]);pass('No browser errors or failed requests while running offline from a nested static path.');
 }finally{await browser.close();fs.writeFileSync('output/checks.json',JSON.stringify(checks,null,2))}
}
require('./server.cjs')('site',tests).catch(e=>{console.error(e);process.exitCode=1});
