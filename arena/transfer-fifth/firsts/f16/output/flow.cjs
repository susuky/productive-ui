const fs=require('fs'),assert=require('node:assert/strict'),run=require('./runner.cjs');
const reference=JSON.parse(fs.readFileSync('input/cover.json'));
const odd={id:'brkt-10',name:'Frame, "north" 北',dimensions:[
 {id:'X-"a"',name:'Seat, "bearing"',direction:1,nominal:1.2,lower:.03,upper:.05,unit:'mm'},
 {id:'Y',name:'Seat, "bearing"',direction:-1,nominal:1050,lower:20,upper:70,unit:'µm'},
 {id:'Z',name:'Spacer',direction:-1,nominal:30,lower:-20,upper:-2,unit:'µm'}]};
fs.writeFileSync('output/odd-input.json',JSON.stringify(odd,null,2));
run(async(b,url)=>{
const errors=[];
async function setup(viewport,hasTouch=false){
 const ctx=await b.newContext({viewport,isMobile:hasTouch,hasTouch});
 const p=await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)});
 p.setDefaultTimeout(3500);
 await p.goto(url);
 const loc=s=>p.locator(s);
 const click=async s=>hasTouch?loc(s).tap():loc(s).click();
 const op=key=>click('[data-do="'+key+'"]');
 const close=()=>click('dialog .dialogtop button');
 const fill=(k,v)=>loc('#'+k).fill(String(v));
 const submit=()=>click('dialog [type=submit]');
 const expectGaps=async (v,root='#gap')=>{
   const values=await loc(root+' [data-gap]').evaluateAll(els=>els.map(x=>x.firstChild.textContent));
   assert.deepEqual(values,v);
 };
 const verify=async (key,s)=>assert((await loc(key).innerText()).includes(s),key+' should include '+s+'; saw '+await loc(key).innerText());
 const save=async name=>{await op('version');await fill('version-name',name);await submit()};
 const choose=async data=>loc('#upload').setInputFiles({name:'drawing.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))});
 const imported=async data=>{await op('import');await choose(data);await submit()};
 const download=async (kind,file)=>{
   const [dl]=await Promise.all([p.waitForEvent('download'),op(kind)]);
   await dl.saveAs('output/'+file);
   assert.equal(await dl.failure(),null);
 };
 const screenshot=name=>p.screenshot({path:'output/'+name+'.png'});
 return {ctx,p,loc,click,op,close,fill,submit,expectGaps,verify,save,choose,imported,download,screenshot};
}
{
 const {ctx,p,loc,click,op,close,fill,submit,expectGaps,verify,save,choose,imported,download,screenshot}=await setup({width:1366,height:840});
 const initial=['0.115','0.200','0.305'];
 await expectGaps(initial);
 assert.deepEqual(await loc('#rank strong').allInnerTexts(),['0.075','0.070','0.035','0.010']);
 await op('export');await download('json','initial.json');await close();
 assert.deepEqual(JSON.parse(fs.readFileSync('output/initial.json')),reference);
 console.log('PASS original nominal, extrema, contributor order and downloaded JSON');
 await save('Drawing A');
 await loc('.part[data-i="1"]').focus();await p.keyboard.press('Enter');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'nominal');
 await click('#unit [data-choice="µm"]');
 assert.deepEqual(await loc('#nominal,#lower,#upper').evaluateAll(els=>els.map(x=>x.value)),['31950','-40','30']);
 await submit();
 await expectGaps(initial);
 await op('undo');await verify('.part[data-i="1"]','mm');
 await op('redo');await verify('.part[data-i="1"]','µm');
 await click('.part[data-i="1"]');
 await fill('upper',120);await fill('lower',-60);
 await expectGaps(['0.025','0.200','0.325'],'#preview');
 await screenshot('adjusted-preview');
 await submit();
 await expectGaps(['0.025','0.200','0.325']);
 await verify('.contributor:first-child','Spindle shoulder');
 await save('Drawing B');
 await op('export');await download('project','two-versions.stackline.json');await close();
 const saved=JSON.parse(fs.readFileSync('output/two-versions.stackline.json'));
 assert.equal(saved.versions.length,2);assert.deepEqual(saved.versions[0].drawing,reference);
 assert.equal(saved.versions[1].drawing.dimensions[1].upper,120);
 assert.deepEqual(saved.drawing.dimensions[2],reference.dimensions[2]);
 await op('compare');await loc('#version-a').selectOption('0');await loc('#version-b').selectOption('1');
 await verify('#diff','-0.090');await verify('#diff','+0.020');await verify('#diff','spindle');
 await screenshot('comparison');
 await click('[data-do=restore][data-i="0"]');await expectGaps(initial);
 await p.keyboard.press('Control+z');await expectGaps(['0.025','0.200','0.325']);await p.keyboard.press('Control+Shift+z');await expectGaps(initial);
 await p.reload();await expectGaps(initial);await op('undo');await expectGaps(['0.025','0.200','0.325']);
 await op('undo');await expectGaps(initial);await op('undo');await verify('.part[data-i="1"]','mm');
 await click('.part[data-i="0"]');await submit();
 await op('redo');await verify('.part[data-i="1"]','µm');
 await op('compare');assert.equal(await loc('#version-a option').count(),3);await close();
 console.log('PASS keyboard edit, exact unit conversion, opposing deviations, 2 named snapshots, deltas, restore, no-op and undo/redo after reload');
 await op('import');
 for(const [data,expected] of [['bad json','Invalid JSON'],[{...odd,dimensions:[odd.dimensions[0],odd.dimensions[0]]},'unique ID'],[{...odd,dimensions:[{...odd.dimensions[0],lower:.0311}]},'whole µm'],[{...odd,dimensions:[{...odd.dimensions[1],direction:0}]},'Direction'],[{...odd,dimensions:[{...odd.dimensions[1],upper:-21}]},'Lower deviation'],[{...odd,dimensions:[{...odd.dimensions[0],lower:-2}]},'Nominal plus lower']]){
   await choose(data);await loc('#error').filter({hasText:expected}).waitFor({state:'visible'});
   assert.equal(await loc('dialog button[type=submit]').isDisabled(),true);
 }
 await close();await expectGaps(initial);
 await imported(odd);await expectGaps(['0.082','0.120','0.170']);
 await verify('#rank','X-"a"');await verify('#rank','Y');await verify('#title',odd.name);
 await op('export');await download('json','odd.json');await download('csv','odd.csv');await close();
 assert.deepEqual(JSON.parse(fs.readFileSync('output/odd.json')),odd);
 console.log('PASS invalid JSON and records rejected without overwriting work; same-side deviations, quoted text, duplicate labels, original units in actual download');
 await op('files');await click('dialog [data-do=open][data-i="0"]');await expectGaps(initial);
 await p.reload();await verify('#title','Rotor cover');await op('files');await click('dialog [data-do=open][data-i="1"]');await expectGaps(['0.082','0.120','0.170']);
 console.log('PASS separate saved assemblies and current record selection survive reload');
 await p.evaluate(()=>{window.actualSet=Storage.prototype.setItem; Storage.prototype.setItem=function(){throw new Error('test write failure')}});
 await op('rename');await fill('aname','Updated name');await submit();
 await verify('#problem','Local save failed');await verify('#saved','Unsaved changes');await verify('#title','Updated name');
 await p.evaluate(()=>Storage.prototype.setItem=window.actualSet);
 await op('retry');await p.reload();await verify('#title','Updated name');
 console.log('PASS simulated storage write failure, retry and reopened result');
 await ctx.close();
}
for(const width of [390,320]){
 const {ctx,p,loc,click,op,close,fill,submit,expectGaps,verify,save,choose,imported,download,screenshot}=await setup({width,height:width===390?750:568},true);
 await op('import');await loc('#upload').setInputFiles('output/two-versions.stackline.json');await submit();
 await expectGaps(['0.025','0.200','0.325']);await p.reload();
 await op('compare');await loc('#version-a').selectOption('0');await loc('#version-b').selectOption('1');
 await verify('#diff','Drawing A');await verify('#diff','Drawing B');await verify('#diff','-0.090');await verify('#diff','+0.020');
 await click('button[data-do=restore][data-i="0"]');await expectGaps(['0.115','0.200','0.305']);
 await op('undo');await expectGaps(['0.025','0.200','0.325']);
 console.log('PASS cold transfer of 2-version project to '+width+' with comparison, restore and undo');
 await op('import');await loc('#upload').setInputFiles('output/odd.json');await submit();await expectGaps(['0.082','0.120','0.170']);
 await op('µm');await expectGaps(['82','120','170']);await op('mm');
 await click('.part[data-i="2"]');await fill('lower','-40');await submit();await verify('#error','Nominal plus lower');
 await fill('lower','-20.2');await submit();await verify('#error','whole µm');
 await fill('lower','-10');await fill('upper','3');await click('#flip-upper');assert.equal(await loc('#upper').inputValue(),'-3');await submit();
 await expectGaps(['0.083','0.120','0.160']);await op('undo');await expectGaps(['0.082','0.120','0.170']);
 await op('files');await op('new');await fill('aname','Workshop');await fill('aid','axial-01');await submit();
 await click('.stack [data-do=add]');await fill('part-name','Rail');await fill('nominal','0.2');await submit();await expectGaps(['0.200','0.200','0.200']);
 await op('add');await fill('part-name','Rail');await click('#direction [data-choice="-1"]');await click('#unit [data-choice="µm"]');await fill('nominal','200');await submit();
 await expectGaps(['0.000','0.000','0.000']);await verify('#gap','Just touching');
 await save('Touch');
 await click('.part[data-i="1"]');await fill('nominal','210');await fill('lower','-20');await fill('upper','25');await submit();
 await expectGaps(['-0.035','-0.010','0.010']);await verify('#gap','Interference to clearance');await screenshot('mixed-'+width);
 await op('compare');await verify('#diff','-0.035');await verify('#diff','+0.010');await screenshot('delta-'+width);await close();
 await click('.part[data-i="1"]');await fill('nominal','300');await loc('#position').selectOption('0');await submit();
 await verify('.part:first-child','part-2');await verify('#gap','Interference');await expectGaps(['-0.125','-0.100','-0.080']);
 await click('.part:first-child');await op('remove');await expectGaps(['0.200','0.200','0.200']);
 await op('undo');await expectGaps(['-0.125','-0.100','-0.080']);await op('undo');await expectGaps(['-0.035','-0.010','0.010']);
 await p.reload();await expectGaps(['-0.035','-0.010','0.010']);await op('compare');await click('[data-do=restore]');await expectGaps(['0.000','0.000','0.000']);
 await op('export');await download('json','touch-'+width+'.json');await close();
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 console.log('PASS touch '+width+' cold transfer, validation recovery, sign toggle, unit switch, add, duplicate labels, zero, mixed, negative, reorder, delete, undo, save, reload, compare and restore');
 await ctx.close();
}
assert.deepEqual(errors,[]);console.log('PASS no runtime errors');
});
