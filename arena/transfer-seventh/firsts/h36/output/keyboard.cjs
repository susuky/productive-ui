const {run,assert,fs}=require('./host.cjs');
run(async make=>{
 const {p,tap,choose,shot,record,drag,errors}=await make(1440);
 const odd=await p.evaluate(()=>{
  const a=document.createElement('canvas');a.width=181;a.height=113;
  const c=a.getContext('2d');c.fillStyle='#5a94cf'; c.fillRect(0,0,181,113);
  c.fillStyle='#ffc965';c.fillRect(42,17,80,44);c.clearRect(80,12,7,75);return a.toDataURL().split(',')[1]
 });
 fs.writeFileSync('output/odd.png',Buffer.from(odd,'base64'));
 const key=k=>p.keyboard.press(k),focus=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.view);
 const tab=async target=>{for(let i=0;i<18;i++) {if(await focus()===target)return; await key('Tab')}throw Error('Cannot tab to '+target)};
 const use=async target=>{await tab(target);await key('Enter')};
 const val=()=>p.locator('#proof-slider').getAttribute('aria-valuenow');
 try{
 await tab('proof-open');await choose(()=>key('Enter'),'output/odd.png');
 const initial=await record();assert.deepEqual(initial.canvas,[181,113]);await use('proof-toggle');
 const before=await p.evaluate(()=>FileSave.export_as_json());
 const {rect}=initial;
 await drag(rect.x+18,rect.y+39,rect.x+165,rect.y+39);
 await tap('#tools_container .pencil');await tap('#layers .item:last-child button.layer_name');await p.waitForTimeout(200);
 console.log('before compare',await record());
 await tap('#proof-toggle');await key('Escape');await p.waitForTimeout(200);
 const state=await record();assert.equal(state.tool,'pencil');assert.equal(state.active,initial.active);
 await key('Enter');await p.waitForTimeout(120);console.log('focus on opening',await focus());await tab('proof-slider');
 await key('Home');assert.equal(await val(),'0');
 await key('End');assert.equal(await val(),'181');
 await key('Shift+ArrowLeft');assert.equal(await val(),'171');
 await key('ArrowRight');assert.equal(await val(),'172');
 await shot('kbd-edge');
 await key('Control+z');await key('b');await p.waitForTimeout(100);assert.deepEqual(await record(),state);
 await key('Shift+Tab');console.log('reverse focus',await focus());
 await key('Enter');await p.waitForTimeout(100);
 if(await focus()==='proof-cancel'){await key('Escape');assert(await p.locator('#proof').isVisible())}
 await key('Escape');await p.waitForTimeout(200);assert.equal(await focus(),'proof-toggle');assert.deepEqual(await record(),state);
 console.log('edge pixels, tool and selection, isolation, Escape passed');
 await key('Enter');await p.waitForTimeout(200);
 await tab('proof-save');await key('Shift+Tab');await key('Enter');console.log('nudge',await val());
 await use('proof-edit');await p.waitForTimeout(120);
 const snapshot=await p.evaluate(()=>FileSave.export_as_json());
 const bad=JSON.parse(before);bad.comparison.before='data:image/png;base64,';fs.writeFileSync('output/missing-image.json',JSON.stringify(bad));
 await choose(()=>tap('#proof-open'),'output/missing-image.json');
 assert.equal(await p.evaluate(()=>FileSave.export_as_json()),snapshot);await shot('invalid');
 await choose(()=>tap('#proof-open'),'output/final-320-harbor-project.json');assert.deepEqual((await record()).canvas,[240,160]);
 assert.deepEqual(errors,[]);console.log('invalid before preserved previous work, retry passed')
 }catch(e){console.log('FAIL',e.stack?.slice(0,600));await shot('kbd-failed')}
}).catch(console.error)
