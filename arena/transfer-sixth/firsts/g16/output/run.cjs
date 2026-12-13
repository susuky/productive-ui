const run=require('./env.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root='output/'+process.argv[2]+'/';
fs.mkdirSync(root,{recursive:true});
const reports=[];
const all50=['010','006','003','011','007','012','008','002','004','009','001','005'];
const all100=[null,null,'006','014',null,null,'013','001','004','002','005','003'];
function write(){fs.writeFileSync(root+'flow.json',JSON.stringify(reports,null,2))}
function actions(browser,width){
  const {page,press}=browser;
  const click=sel=>press(page.locator(sel)), row=id=>'button[data-id="'+id+'"]', ev=id=>'button[data-event="'+id+'"]';
  const time=id=>page.locator(row(id)+' .seed').innerText();
  const layout=()=>page.locator('.heat .row').evaluateAll(els=>els.map(e=>e.dataset.id?.split('-S')[1]??null));
  const editTime=async(id,s)=>{await click(row(id));await page.getByLabel('Seed time',{exact:true}).fill(s);await click('#editor button[type=submit]')};
  const move=async(id,destination)=>{await click(row(id));await click('#move');await click(destination)};
  const shot=async label=>{await page.waitForTimeout(230);await page.screenshot({path:root+width+'-'+label+'.png'})};
  const download=async(id,file)=>{
    const [download]=await Promise.all([page.waitForEvent('download'),click('#'+id)]);
    assert.equal(await download.failure(),null);await download.saveAs(root+width+'-'+file);
    return download.suggestedFilename();
  };
  const choose=async file=>{
    const [chooser]=await Promise.all([page.waitForEvent('filechooser'),click('#import')]);
    await chooser.setFiles(file);
  };
  return {click,row,ev,time,layout,editTime,move,shot,download,choose};
}
run(async open=>{
  for(const width of [1440,390,320]){
    const r={width,steps:[]};reports.push(r);
    const log=s=>{r.steps.push(s);write();console.log(width,s)};
    let owner=await open(width);
    try{
      const {page,context,errors}=owner;
      const {click,row,ev,time,layout,editTime,move,shot,download}=actions(owner,width);
      r.geometry=await page.evaluate(()=>({url:location.pathname,viewport:[innerWidth,innerHeight],body:document.body.scrollWidth,dpr:devicePixelRatio,maxTouchPoints:navigator.maxTouchPoints}));
      assert.equal(r.geometry.body,width);
      assert.deepEqual(await layout(),all50);
      await click(ev('E100'));assert.deepEqual(await layout(),all100);await shot('100');
      await click(ev('E50'));log('Cold open on nested path, both lane orders and vacant positions');
      if(width===1440){
        await page.keyboard.press('Tab');
        for(let i=0;i<24;i++){
          if(await page.evaluate(()=>document.activeElement?.dataset?.id==='E50-S007'))break;
          await page.keyboard.press('Tab');
        }
        assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.id),'E50-S007');
        await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'clock');
        await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),'E50-S007');
        log('Keyboard Tab, Enter, Escape, focus return');
      }else{
        const edge=page.locator(row('E50-S005'));
        await edge.scrollIntoViewIfNeeded();const box=await edge.boundingBox();
        await page.touchscreen.tap(box.x+box.width-6,box.y+box.height-8);
        assert.equal(await page.locator('#panelTitle').innerText(),'Emma Chen');
        await page.locator('label[for=clock]').tap();assert.equal(await page.evaluate(()=>document.activeElement.id),'clock');
        await click('#close');log('Touch near bottom-right edge and label focus');
      }
      await editTime('E50-S007','00:67.55');
      assert.match(await page.locator('#error').textContent(),/seconds/);await shot('invalid');
      await page.locator('#clock').fill('00:30.21');
      if(width===1440)await page.keyboard.press('Enter');else await click('#editor button[type=submit]');
      assert.equal(await time('E50-S007'),'00:30.21');assert.equal(await time('E50-S001'),'00:32.40');assert.deepEqual(await layout(),all50);
      await click(ev('E100'));assert.equal(await time('E100-S001'),'01:12.30');assert.deepEqual(await layout(),all100);
      await click(ev('E50'));log('Invalid time rejected, exact hundredths saved in place, other Ava and event unchanged');
      const moved=all50.slice();[moved[0],moved[10]]=[moved[10],moved[0]];
      await move('E50-S010',row('E50-S001'));assert.deepEqual(await layout(),moved);await shot('swap');
      if(width===1440)await page.keyboard.press('Control+z');else await click('#undo');
      assert.deepEqual(await layout(),all50);
      await editTime('E50-S007','00:30.21');await page.reload();await click('#redo');assert.deepEqual(await layout(),moved);
      await click('#undo');assert.deepEqual(await layout(),all50);
      log('Cross-heat occupied swap, Undo and Redo across no-op Save and reload');
      await click('#seed');await click('#reseed');assert.equal((await layout())[8],'007');
      await click('#undo');assert.deepEqual(await layout(),all50);
      await editTime('E50-S003','');assert.equal(await time('E50-S003'),'Unseeded');
      await click('#undo');assert.equal(await time('E50-S003'),'00:34.20');
      await editTime('E50-S012','00:30.90');await click('#seed');await click('#reseed');
      assert.deepEqual((await layout()).slice(7,10),['012','007','004']);
      await click('#undo');await click('#undo');assert.deepEqual(await layout(),all50);
      log('Explicit reseed, empty time, tie breaks by entry ID, undo restores placements and seed');
      await click(row('E50-S001'));await click('#scratch');
      assert.match(await page.locator(row('E50-S001')).innerText(),/Scratched/);await shot('scratch');
      await move('E50-S006',row('E50-S001'));
      assert.equal((await layout())[10],'006');assert.equal((await layout())[1],null);
      assert.match(await page.locator('.rest').innerText(),/Ava Chen.*S001/);
      await click('[data-restore="E50-S001"]');await click('#reinstate');assert.equal((await layout())[1],'001');
      await click('#undo');await click('#undo');
      assert.match(await page.locator(row('E50-S001')).innerText(),/Scratched/);
      await move('E50-S010',row('E50-S009'));
      await click(ev('E100'));await move('E100-S014','[data-h="1"][data-l="1"]');assert.equal((await layout())[0],'014');
      await click('#undo');assert.deepEqual(await layout(),all100);
      await click(ev('E50'));assert.equal((await layout())[0],'009');
      log('Scratch retained, vacancy reused, reinstatement, undo, independent second-event vacancy move and undo');
      await click(row('E50-S012'));await page.locator('#clock').fill('00:39.');await click('#close');
      await page.reload();await click(row('E50-S012'));assert.equal(await page.locator('#clock').inputValue(),'00:39.');
      await click('#close');await shot('reopened');
      await page.evaluate(()=>{window.print=()=>{document.body.dataset.printRequested='yes'}});
      await click('#print');assert.equal(await page.locator('body').getAttribute('data-print-requested'),'yes');
      await page.pdf({path:root+width+'-heats.pdf',format:'A4',printBackground:true});
      await click('#files');
      r.csv=await download('csv','current.csv');r.json=await download('export','current.json');
      assert.equal(errors.length,0);
      log('Draft reopened, Print control invoked, Chromium A4 PDF, native CSV and JSON downloads');
      await context.close();
      owner=await open(width);
      const other=owner.page;const dest=actions(owner,width);
      assert.deepEqual(await dest.layout(),all50);await dest.click('#files');
      await dest.choose({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from('{"entries":[]}')});
      await other.locator('#fileError:not(:empty)').waitFor();
      await dest.choose(root+width+'-current.json');await dest.click('#openMeet');
      await other.reload();assert.equal((await dest.layout())[0],'009');
      assert.equal(await dest.time('E50-S007'),'00:30.21');
      assert.match(await other.locator(dest.row('E50-S001')).innerText(),/Scratched/);
      await dest.click('#files');await dest.download('export','received.json');await dest.click('#close');
      assert.deepEqual(JSON.parse(fs.readFileSync(root+width+'-received.json')),JSON.parse(fs.readFileSync(root+width+'-current.json')));
      await dest.click(dest.row('E50-S012'));assert.equal(await other.locator('#clock').inputValue(),'00:39.');
      await other.locator('#clock').fill('00:39.28');await dest.click('#editor button[type=submit]');
      await other.reload();assert.equal(await dest.time('E50-S012'),'00:39.28');await dest.shot('received');
      await dest.click('#undo');assert.equal(await dest.time('E50-S012'),'Unseeded');
      await dest.click('#undo');assert.deepEqual(await dest.layout(),all50);
      await dest.click('#undo');assert.doesNotMatch(await other.locator(dest.row('E50-S001')).innerText(),/Scratched/);
      assert.equal(owner.errors.length,0);log('Fresh context, invalid import rejected, exact re-export after reload, draft continued, imported history usable');
      await owner.context.close();
    }catch(error){
      r.error=String(error.stack);console.error(r.error);
      await owner.page.screenshot({path:root+width+'-failure.png'}).catch(()=>{});
      await owner.context.close();write();process.exitCode=1;
    }
  }
});
