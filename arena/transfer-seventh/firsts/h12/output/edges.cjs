const run=require('./host.cjs'),actions=require('./actions.cjs'),fs=require('fs'),assert=require('assert/strict');
run(async start=>{
 const {p,nativeOpen,shot,state,drag,wait,click,dl}=await actions(start,320)
 const src=fs.readFileSync('input/fixtures/harbor.png').toString('base64')
 const url=await p.evaluate(async s=>{let i=new Image(); i.src='data:image/png;base64,'+s;await i.decode();
 let c=document.createElement('canvas'); c.width=213;c.height=111; c.getContext('2d').drawImage(i,-14,-15);return c.toDataURL()},src);
 fs.writeFileSync('output/odd.png',Buffer.from(url.split(',')[1],'base64'));
 fs.writeFileSync('output/invalid.json','{"info":null');
 await nativeOpen('output/invalid.json');console.log('invalid file',await state());await shot('invalid');
 await nativeOpen('output/odd.png');console.log('recovered',await state());
 await click('#pin-before');await drag('#canvas_minipaint',.05,.75,.95,.2);
 await click('#left_mobile_menu_button');await click('#tools_container .pencil');await wait(150);await shot('pencil');
 const config=await state();console.log('selected',config.tool);
 await click('#compare');await wait();
 const r=await p.locator('#art').boundingBox();const handle=await p.locator('.grip').boundingBox();
 await drag('.grip',.5,.5,.5+.46*r.width/handle.width,.5);await shot('grip-edge');
 const at=Number(await p.locator('#seam').getAttribute('aria-valuenow'));console.log('grip moved to',at);assert(at>94&&at<98);
 await drag('.grip',.5,.5,.5-.76*r.width/handle.width,.5);await shot('grip-left');
 const now=Number(await p.locator('#seam').getAttribute('aria-valuenow'));console.log('grip corrected to',now);assert(now>18&&now<22);
 await dl(()=>click('#export-proof'),'odd.png');
 await click('#back-editor');await wait();const back=await state();
 assert.equal(config.tool,back.tool);assert.equal(config.layer,back.layer);assert.equal(config.index,back.index);
 await drag('#canvas_minipaint',.18,.92,.83,.92);console.log('continued',await state());await shot('odd-continued')
})
