const {run,assert,fs}=require('./run.cjs');
const {execFileSync}=require('node:child_process');
const sample=JSON.parse(fs.readFileSync('site/sample.json'));
async function getDownload(page,id,filename) {
  const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#'+id).click()]);
  await dl.saveAs('output/'+filename);
  return fs.readFileSync('output/'+filename,'utf8');
}
async function exportData(p,filename){
  await p.locator('summary').click();
  return JSON.parse(await getDownload(p,'export',filename));
}
async function importData(p,file,ok=true) {
  await p.locator('summary').click();
  const [pick]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#import').click()]);
  await pick.setFiles(file);
  await p.getByText(ok?'Project imported':'Choose a Paperform project JSON file.',{exact:true}).waitFor();
}
async function printPage(p,name,include,exclude) {
  const f='output/'+name+'.pdf';
  await p.pdf({path:f,preferCSSPageSize:true,printBackground:true});
  const info=execFileSync('pdfinfo',[f],{encoding:'utf8'});
  const text=execFileSync('pdftotext',['-layout',f,'-'],{encoding:'utf8'});
  assert.match(info,/Pages:\s+1\b/);
  const [,w,h]=info.match(/Page size:\s+([0-9.]+) x ([0-9.]+)/);
  assert.ok(Math.abs(w*25.4/72-210)<0.5 && Math.abs(h*25.4/72-297)<0.5);
  for(const word of include)assert.ok(text.includes(word),'Missing '+word+' '+text);
  for(const word of exclude)assert.ok(!text.includes(word),'Extra '+word);
  console.log('PASS print',name,w,h,'pt, one A4 page, matching labels, no other sheet/UI');
}
async function inspectSVG(p,expected,file){
  const svg=await getDownload(p,'download',file);
  const data=await p.evaluate(xml=>{
    const root=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
    return {unit:[root.getAttribute('width'),root.getAttribute('height'),root.getAttribute('viewBox')],
      rows:[...root.children].map(g=>[g.getAttribute('transform'),g.firstChild.getAttribute('width'),g.firstChild.getAttribute('height'),g.firstChild.getAttribute('fill'),[...g.querySelectorAll('text')].map(n=>n.textContent)])};
  },svg);
  assert.deepEqual(data.unit,['210mm','297mm','0 0 210 297']);
  assert.deepEqual(data.rows,expected.stickers.map(s=>['translate('+s.x+' '+s.y+') rotate('+s.rotation+' '+s.width/2+' '+s.height/2+')',String(s.width),String(s.height),s.color,[s.text,s.date].filter(Boolean)]));
  assert.doesNotMatch(svg,/stroke-dasharray|data-id|aria-pressed|#344aff|#db3913/);
  console.log('PASS SVG',file,'dimensions, order, transforms, colors, text, no guides');
}
async function edit(p,field,value){
  const f=p.locator('[name='+field+']');
  await f.fill(String(value));
  await f.press('Enter');
}
run(async build=>{
  const p=await build(390,844,true);
  const state=()=>p.evaluate(()=>[...document.querySelectorAll('#edit input')].map(i=>i.value));
  const tap=sel=>p.locator(sel).tap();
  assert.equal(await p.locator('#paper [data-id]').count(),9);
  await tap('#show-list');
  const rows=p.locator('#list button');
  assert.match(await rows.nth(0).innerText(),/2027-03-20/);
  assert.match(await rows.nth(1).innerText(),/2027-03-21/);
  for(const [i,s] of sample.pages[0].stickers.entries()){
    assert.equal(await rows.nth(i).locator('svg rect').first().getAttribute('fill'),s.color);
  }
  await rows.nth(1).tap();
  assert.ok(!await p.locator('#inventory').isVisible());
  assert.deepEqual(await state(),['Studio pass','2027-03-21','108','12','90','50','0']);
  await tap('#prev');assert.equal((await state())[1],'2027-03-20');
  await tap('#next');assert.equal((await state())[1],'2027-03-21');
  console.log('PASS matching names, different dates and artwork, touch drawer and step navigation');
  const box=await p.locator('#paper [data-id="studio-21"]').boundingBox();
  const session=await p.context().newCDPSession(p);
  const touch=async(type,dx=0,dy=0)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x:box.x+box.width/2+dx,y:box.y+box.height/2+dy}]});
  await touch('touchStart');await touch('touchMove',1,1);await touch('touchEnd');
  assert.ok(await p.locator('#undo').isDisabled());
  await touch('touchStart');await touch('touchMove',-14,30);await touch('touchMove',-30,66);await touch('touchEnd');
  const after=await state();
  assert.ok(Number(after[2])<95 && Number(after[3])>45,JSON.stringify(after));
  assert.match(await p.locator('#warning').innerText(),/Overlaps/);
  const snap=()=>p.evaluate(()=>[historyStack.length,!!gesture,item.x,item.y,document.querySelector('#undo').disabled]);
  await p.evaluate(()=>{window.events=[];for(const key of ['pointerdown','pointerup','touchstart','touchend','click'])document.addEventListener(key,e=>events.push([key,e.target.tagName,e.target.closest('button')?.id,e.clientX,e.clientY]),true)});
  console.log('preundo',await snap());
  await p.waitForTimeout(300);
  await tap('#undo');console.log('postundo',await snap(),await p.evaluate(()=>events));
  await p.waitForFunction(()=>document.querySelector('#undo').disabled,null,{timeout:500});
  assert.ok(await p.locator('#undo').isDisabled());
  assert.deepEqual((await state()).slice(2,4),['108','12']);
  await touch('touchStart');await touch('touchMove',-15,24);await touch('touchCancel');
  assert.deepEqual((await state()).slice(2,4),['108','12']);
  assert.ok(await p.locator('#undo').isDisabled());
  console.log('PASS touchscreen jitter, continuous drag',after.slice(2,4),'overlap, single undo, pointer cancel');
  await edit(p,'x',102);
  assert.equal(await p.locator('#warning').innerText(),'');
  await tap('[aria-label="Move left 1 mm"]');
  assert.match(await p.locator('#warning').innerText(),/Overlaps #1/);
  await tap('[aria-label="Move right 1 mm"]');
  assert.equal(await p.locator('#warning').innerText(),'');
  await tap('[aria-label="Move up 1 mm"]');await tap('[aria-label="Move down 1 mm"]');
  assert.equal((await state())[3],'12');
  await edit(p,'y',4.99);assert.match(await p.locator('#warning').innerText(),/safe area/);
  await edit(p,'y',5);assert.equal(await p.locator('#warning').innerText(),'');
  await tap('#right');assert.equal((await state())[6],'90');
  assert.match(await p.locator('#warning').innerText(),/safe area/);
  await tap('#left');assert.equal((await state())[6],'0');
  await edit(p,'width',0);
  assert.equal((await state())[4],'90');
  console.log('PASS safe inset, exact contact and overlap, all 1 mm controls, rotations, invalid dimension');
  const expected=structuredClone(sample);
  const delta={text:'Studio & desk <21>',date:'21 Mar 2027',x:109.5,y:12.2,width:84.5,height:48.1,rotation:3};
  for(const [field,val] of Object.entries(delta))await edit(p,field,val);
  Object.assign(expected.pages[0].stickers[1],delta);
  await p.locator('#text').focus();await p.keyboard.type('more');await p.keyboard.press('Control+z');
  assert.equal((await state())[0],delta.text);
  assert.equal(await p.locator('#preview text').first().textContent(),delta.text);
  await tap('#pages button:nth-child(2)');
  await tap('#paper [data-id="staff"]');
  await edit(p,'text','Desk staff');
  expected.pages[1].stickers[4].text='Desk staff';
  await tap('#save');await p.reload();await p.waitForSelector('#paper [data-id]');
  assert.equal(await p.locator('#pages [aria-pressed=true]').innerText(),'Spare');
  assert.equal((await state())[0],'Desk staff');
  assert.equal(await p.locator('#number').innerText(),'#5');
  assert.deepEqual(await exportData(p,'transfer.json'),expected);
  console.log('PASS phone all fields, keyboard undo, browser save/reload, correct sheet and selection, all 14 stickers deep-equal');
  await inspectSVG(p,expected.pages[1],'spare.svg');
  await p.close();
  const d=await build(1366,768);
  await d.locator('#list button').nth(6).click();
  await edit(d,'text','Original');
  await importData(d,'output/transfer.json');
  await d.locator('#undo').click();
  assert.equal(await d.locator('#text').inputValue(),'Original');
  assert.equal(await d.locator('#number').textContent(),'#7');
  await importData(d,'output/transfer.json');
  assert.deepEqual(await exportData(d,'roundtrip.json'),expected);
  await importData(d,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":1,"name":"x","pages":[]}')},false);
  assert.deepEqual(await exportData(d,'after-reject.json'),expected);
  console.log('PASS real file chooser import, undo import restoring selection, two-sheet JSON roundtrip and invalid JSON rejection');
  await inspectSVG(d,expected.pages[0],'front.svg');
  await d.evaluate(()=>{window.print=()=>window.printClicks=(window.printClicks||0)+1});
  await d.locator('#print').click();
  assert.equal(await d.evaluate(()=>window.printClicks),1);
  await printPage(d,'front',['Host','Studio pass','Print workshop','Café'],['Desk staff','Paperform','safe area','Sticker #']);
  await d.locator('#pages button').nth(1).click();
  await printPage(d,'spare',['Welcome','Thank you','Desk staff'],['Studio pass','Paperform','safe area','Print workshop']);
  await d.locator('#pages button').nth(0).click();
  const crew=await d.locator('#paper [data-id="crew"]').boundingBox();
  const x=crew.x+crew.width/2,y=crew.y+crew.height/2;
  await d.mouse.move(x,y);await d.mouse.down();await d.mouse.move(x+24,y+80,{steps:8});await d.mouse.up();
  assert.notEqual(await d.locator('#y').inputValue(),'69');
  await d.keyboard.press('Control+z');
  assert.deepEqual(await exportData(d,'after-undo.json'),expected);
  await d.keyboard.press('Control+s');
  await d.reload();await d.waitForSelector('#paper [data-id]');
  assert.equal(await d.locator('#text').inputValue(),'Crew');
  console.log('PASS control+s reload, mouse drag, undo, complete project unchanged after export & print');
  await d.close();
});
