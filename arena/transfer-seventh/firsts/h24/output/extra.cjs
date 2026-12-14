const {actions,out}=require('./flows.cjs'), assert=require('assert/strict');
require('./host.cjs')(async open=>{
 for (const width of [320,390,1440]){
  const p=await open(width);
  try {
   const a=await actions(p,width),mobile=width<700;
   await a.openFile(width===320?'input/fixtures/harbor-draft.json':'input/product/images/preview.jpg');
   await a.shot('alternate-open');
   if (mobile) {
    await a.act('#other-menus');await a.shot('more');
    await a.act(a.button('View'));await a.shot('view');
    await a.act(a.button('Zoom'));await a.shot('zoom');
    await a.act(a.button('Zoom In'));
    await a.act('#left_mobile_menu_button');await a.shot('tools');
    await a.act('.sidebar_left .pencil');
    await a.act('#left_mobile_menu_button');
    await a.act('.sidebar_left .brush');
   } else await a.act('#zoom_more');
   await a.wait();
   const state=await a.state('Alternate zoom');
   const before=await a.pixels('alternate-initial');
   await a.act('#proof-access');await a.shot('alt-pin');
   await a.drag('#canvas_minipaint',.12,.2,.87,.85);
   const after=await a.pixels('alternate-edited');
   assert.ok(before!==after);
   if(mobile)await a.act('#left_mobile_menu_button');
   await a.act('.sidebar_left .select');
   if(mobile)await a.act('#mobile_menu_button');
   await a.act('.layers_list .item:last-of-type .layer_name');
   if(mobile)await a.act('#mobile_menu_button');
   await a.wait();
   const start=await a.state('Selected image');
   await a.checkReview('alt',before,after);
   await a.act('#proof-access');
   await a.drag('#proof-slider',.5,.5,.71,.5);
   const x=Number(await p.locator('#proof-slider').getAttribute('aria-valuenow'));
   console.log(width,'cut',x);
   await a.shot('alternate-drag');
   await a.download('alternate-client.png','#export-split');
   await a.download('alternate-portable.json','#save-proof');
   await a.act('#resume');await a.wait();
   assert.deepEqual(await a.state('Alternate resumed'),start);
   console.log(width,'ALTERNATE PASS');
  }catch(err){console.error(width,err.message.slice(0,900),err.stack.split('\n').slice(-5));await p.screenshot({path:out+'/'+width+'-extra-failed.png'});process.exitCode=1}
  finally {await p.context().close()}
 }
});
