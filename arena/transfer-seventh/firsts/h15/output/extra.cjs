const {run,gesture,compare,equalPixels,save,snapshot,readState,sameState,proofCut,proofImage,asPNG,showLayers,keyTo,openByMenu}=require('./check.cjs');
const fs=require('fs'),assert=require('node:assert/strict');
const tag=process.argv[2]||'extra1';
const folder='output/'+tag;
fs.mkdirSync(folder,{recursive:true});
async function check(open,width){
  const h=await open(width),{page:p,mobile,click,menu,choose,pause}=h;
  const shot=name=>p.screenshot({path:folder+'/'+width+'-'+name+'.png'});
  const key=k=>p.keyboard.press(k);
  const result={width,actualCSS:h.viewport,checks:[],errors:h.errors,outside:h.outside,failures:[]};
  const log=(step,info)=>{result.checks.push({step,info});console.log(width,step,info||'')};
  let step='PNG';
  try{
    await choose(()=>click('#proof-open'),'input/fixtures/harbor.png');
    await equalPixels(p,await snapshot(p),asPNG('input/fixtures/harbor.png'),'plain png');
    log('Local PNG as first image');
    await gesture(h,'#canvas_minipaint',.08,.68,.92,.68);
    const before=await snapshot(p);
    const atPin=await readState(p);
    await click('#proof-pin');await pause(100);
    log('Pin after brush edit',await sameState(p,atPin));await shot('pin-feedback');
    step='hide original foreground';
    await showLayers(h);
    await click(p.locator('#layers .visibility').first());
    await click(p.locator('#layers button.layer_name').last());
    await pause();
    await click('#zoom_more');await pause();
    await showLayers(h);
    step='switch to select';
    if(mobile){await click('#left_mobile_menu_button');await shot('tools')}
    await click('#tools_container #select');
    await pause();
    const after=await snapshot(p),state=await readState(p);
    assert.equal(state.tool,'select');assert.ok(state.zoom>1);
    assert.notEqual(after===before,true);
    await shot('selection-editor');
    step='editor state after zoom, select and hide';
    await click('#proof-review');
    await click('[data-view="before"]');
    await equalPixels(p,await proofImage(p),before,'pinned includes edit');
    await click('[data-view="after"]');
    await equalPixels(p,await proofImage(p),after,'hidden after');
    await click('[data-view="split"]');
    const drag=await gesture(h,'#proof-image',.5,.5,.231,.65);
    const cut=await proofCut(p);
    assert.equal(cut,Math.round(240*(drag.to.x-drag.box.x)/drag.box.width));
    await shot('split-selected');
    if(!mobile){
      await key('ArrowRight');assert.equal(await proofCut(p),cut+1);
      await key('ArrowLeft');assert.equal(await proofCut(p),cut);
      await key('Delete');await key('Control+z');
      await key('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'proof-project');
      await key('Shift+Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'proof-divider');
    }
    await click('#proof-back');await pause();
    log('Preserved selected image, active select tool, zoom, hidden stroke and history',await sameState(p,state));
    step='clean split from full mode';
    await click('#proof-review');
    await click('[data-view="before"]');
    const file=folder+'/'+width+'-split.png';
    await save(h,'#proof-png',file);
    const pixels=await compare(p,asPNG(file),before,after,cut);assert.equal(pixels.badPixels,0);
    log('Export while viewing full Before uses last split',pixels);
    await click('#proof-back');await pause();
    if(mobile){
      step='menu swipe';
      await gesture(h,'#main_menu .menu_bar',.88,.50,.08,.50);
      await pause(300);
      await shot('menu-scrolled');
      const scrolled=await p.locator('.menu_bar').evaluate(el=>el.scrollLeft);
      assert.ok(scrolled>0);
      log('Touch scroll native menu',scrolled);
    }
  }catch(e){result.failures.push({step,error:e.stack.slice(0,1600)});console.log(width,step,e.message.slice(0,700));await shot('failure')}
  finally{await h.ctx.close();fs.writeFileSync(folder+'/'+width+'-result.json',JSON.stringify(result,null,2))}
}
async function alpha(open){
  const h=await open(1440),{page:p,choose,click,pause,menu}=h;
  let step='transparency';
  const result={actualCSS:h.viewport,errors:h.errors,outside:h.outside};
  try{
    await menu('Tools','Settings');
    await click('#pop_data_transparency');await click('#popups [data-id="popup_ok"]');await pause();
    assert.ok(await p.evaluate(()=>AppConfig.TRANSPARENCY));
    const data=await p.evaluate(()=>{
      const el=document.createElement('canvas');el.width=197;el.height=111;
      const g=el.getContext('2d');
      g.fillStyle='#32c498';g.fillRect(10,10,174,24);
      g.fillStyle='#ff8116';g.fillRect(46,16,80,60);
      return el.toDataURL();
    });
    fs.writeFileSync(folder+'/odd.png',Buffer.from(data.split(',')[1],'base64'));
    await choose(()=>click('#proof-open'),folder+'/odd.png');
    await click('#proof-pin');
    const before=await snapshot(p);
    await click(p.locator('#layers .visibility').first());await pause();
    const after=await snapshot(p);
    await click('#proof-review');
    const drag=await gesture(h,'#proof-image',.5,.5,.392,.5);
    const cut=await proofCut(p);
    await p.screenshot({path:folder+'/transparent.png'});
    const file=folder+'/transparent-split.png';
    await save(h,'#proof-png',file);
    const stats=await compare(p,asPNG(file),before,after,cut);
    assert.equal(stats.badPixels,0);assert.ok(stats.changedOnLeft>0&&stats.changedOnRight>0);
    result.stats=stats;result.drag=drag;
    await save(h,'#proof-project',folder+'/alpha.json');
    step='restore transparency';
    const next=await open(390);
    try{
      await next.choose(()=>next.click('#proof-open'),folder+'/alpha.json');
      await next.click('#proof-review');
      result.restored=await compare(next.page,await proofImage(next.page),before,after,cut);
      result.freshCSS=next.viewport;
      assert.equal(result.restored.badPixels,0);
      await next.page.screenshot({path:folder+'/transparent-restored.png'});
    }finally{await next.ctx.close()}
    console.log('transparent',result.stats,result.restored);
  }catch(e){result.failure={step,error:e.stack.slice(0,1600)};console.log('alpha',step,e.message.slice(0,500));await p.screenshot({path:folder+'/alpha-failure.png'})}
  finally{await h.ctx.close();fs.writeFileSync(folder+'/alpha-check.json',JSON.stringify(result,null,2))}
}
run(async open=>{await Promise.all([320,390,1440].map(w=>check(open,w)));await alpha(open)});
