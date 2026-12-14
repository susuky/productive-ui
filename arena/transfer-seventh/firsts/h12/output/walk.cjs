const run=require('./host.cjs'),actions=require('./actions.cjs'),fs=require('fs'),assert=require('assert/strict');
const widths=[320,390,1440];
async function journey(start,width) {
 const t=await actions(start,width);
 const {click,hit,p,shot,nativeOpen,drag,key,wait,phone,state,dl,menuSave}=t;
 const log=(...x)=>console.log(width,...x);
 const anchor='output/'+width+'-';
 const pic=async (name,proof=false)=>{const url=await p.evaluate(test=>(test?document.getElementById('proof-pixels'):FileSave.build_save_canvas('PNG','All').canvas).toDataURL('image/png'),proof);fs.writeFileSync(anchor+name+'.png',Buffer.from(url.split(',')[1],'base64'));return url};
 const view=async m=>{await click('[data-view="'+m+'"]');await wait(35)};
 const snapshot=async()=>{const {focus,notice,...x}=await state();const y=await p.evaluate(()=>{const {comparison,...editable}=JSON.parse(FileSave.export_as_json()); return editable});return {x,y}};
 const advance=async id=>{for(let n=0;n<55;n++){if(await p.evaluate(()=>document.activeElement.id)===id)return;await key('Shift+Tab')}throw Error('tab to '+id+' failed')};
 const back=async()=>{await (phone?click('#back-editor'):key('Escape'));await wait(80)};
 const stroke=(y1,y2)=>drag('#canvas_minipaint',.05,y1,.94,y2);
 try{
 await shot('initial');await nativeOpen('input/fixtures/harbor-draft.json',!phone);await shot('draft');
 await stroke(.12,.25);
 const base=await pic('base'), pinnedState=await snapshot();
 if(phone)await click('#pin-before');else{await advance('pin-before');await key('Enter')}
 await wait();await shot('pin');assert.deepEqual(await snapshot(),pinnedState);
 await stroke(.68,.78);const changed=await pic('changed'),afterState=await snapshot();
 assert.notEqual(changed,base,'paint after pin');
 await shot('working');log('paint',afterState.x)
 if(phone)await click('#compare');else{await advance('compare');await key('Enter')}
 await wait();
 await shot('compare');
 await view('before');assert.equal(await pic('before-view',true),base,'pinned view');
 await view('after');assert.equal(await pic('after-view',true),changed,'after view');await view('split');
 await drag('#art',.5,.5,.92,.5);await shot('near-edge');
 await drag('#art',.92,.5,.34,.5);
 if(!phone){await key('ArrowRight');await key('Shift+ArrowRight');await key('ArrowLeft')}
 await shot('split-export');
 const percent=Number(await p.locator('#seam').getAttribute('aria-valuenow'));
 log('split',percent);
 assert(Math.abs(percent-(phone?34:38.2))<1,'moved split');
 await dl(()=>click('#export-proof'),'proof.png');
 const project=await dl(()=>click('#save-project'),'proof.json');
 await shot('transfer-help');const data=JSON.parse(fs.readFileSync(project));
 assert.equal(Math.round(data.comparison.split * 240),Math.round(percent/100*240));
 await back();assert.deepEqual(await snapshot(),afterState);log('pin and review preserved entire project, history, zoom, tool, selection');
 // Undo, review pinned raster & redo from the unchanged branch.
 if(phone)await click('#undo_button');else await key('Control+z');await wait();
 assert.equal(await pic('undo'),base,'undo');
 await click('#compare');await view('after');assert.equal(await pic('undo-view',true),base,'undo after');await back();
 if(phone)await click('#redo-button');else await key('Control+y');await wait();
 assert.equal(await pic('redo'),changed,'redo');
 await click('#compare');await view('after');assert.equal(await pic('redo-view',true),changed,'redo after');await back();
 log('undo redo roundtrip');
 if(phone)await click('#mobile_menu_button');
 await hit(p.locator('#layers .visibility').first());await wait();await shot('hidden');
 const hidden=await pic('hidden-layer');assert.notEqual(hidden,changed);
 await click('#compare');await view('before');assert.equal(await pic('fixed',true),base);
 await view('after');assert.equal(await pic('hidden-view',true),hidden);
 await back();
 await hit(p.locator('#layers .visibility').first());await wait();assert.equal(await pic('visible-layer'),changed);
 if(phone)await click('#mobile_menu_button');
 await click('#compare');await view('after');assert.equal(await pic('visible-view',true),changed);
 await back();log('toggle visibility preserved pin and updated after');
 await menuSave(false,'editor.png');await menuSave(true,'editor.json');
 const native=JSON.parse(fs.readFileSync(anchor+'editor.json'));assert.equal(native.comparison.split,data.comparison.split);assert.deepEqual(native.layers,data.layers);
 await click('#pin-before');await click('[value=cancel]');await wait();await click('#compare');await view('before');assert.equal(await pic('cancelled',true),base);
 await click('#new-pin');await shot('repin');await click('[value=replace]');await wait();await view('before');assert.equal(await pic('repinned',true),changed);await back();
 log('repin, cancel, native files passed');
 // Fresh incognito client with no storage or browser state from the first.
 const u=await actions(start,width);
 await u.nativeOpen(project);await u.shot('restored');await u.click('#compare');await u.shot('restored-split');
 assert.equal(Number(await u.p.locator('#seam').getAttribute('aria-valuenow')),percent);
 const read=async mode=>{await u.click('[data-view="'+mode+'"]');return u.p.evaluate(()=>document.querySelector('#proof-pixels').toDataURL())};
 assert.equal(await read('before'),base,'reloaded pin');assert.equal(await read('after'),changed,'reloaded current');
 await u.click('#back-editor');await u.wait();
 const edit=await u.state();assert.deepEqual(edit.layers,afterState.x.layers);assert.equal(edit.layer,afterState.x.layer);
 await u.drag('#canvas_minipaint',.08,.82,.93,.93);await u.click('#compare');await u.shot('continued');
 assert.equal(await read('before'),base);assert.notEqual(await read('after'),changed);
 await u.dl(()=>u.click('#export-proof'),'continued.png');
 log('PASS fresh client restored project, pin, split, selection; further paint');
 }catch(e){log('FAILED',String(e.stack).slice(0,1300));await shot('failure');console.log(width,await state());process.exitCode=1}
}
(async()=>{await run(async start=>{await journey(start,1440);await Promise.all([390,320].map(width=>journey(start,width)))})})()
