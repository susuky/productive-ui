const actions=require('./actions.cjs');
require('./host.cjs')(async start=>{await Promise.all([320,390,1440].map(async width=>{
 const {p,click,hit,shot,snap,wait,drag,nativeOpen,dl,menuSave,phone}=await actions(start,width)
 try{
 await snap('entry');
 await nativeOpen('input/fixtures/harbor-draft.json');
 await snap('open');
 await click('#pin-before');await snap('pinned');
 await drag('#canvas_minipaint',.04,.23,.94,.43);
 await snap('painted');await click('#compare');await snap('split');
 await drag('#art',.5,.5,.32,.5);await snap('moved');
 await dl(()=>click('#export-proof'),'client.png');
 await dl(()=>click('#save-project'),'project.json');
 await click('#back-editor');
 if(phone)await click('#mobile_menu_button');
 await snap('layers');await hit(p.locator('#layers .visibility').first());await snap('hide');
 if(phone)await click('#mobile_menu_button');
 await menuSave(false,'native.png');await menuSave(true,'native.json');
 }catch(e){console.error('Failed',width,e);await shot('failed')}
}))})
