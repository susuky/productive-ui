require('./browser.cjs')(async({p,side,size,button,act,body,read,root,key,focus,tab,snap,download,width,height})=>{
 const fs=require('node:fs'),path=require('node:path');
 const wait=n=>p.waitForTimeout(n), text=t=>p.getByText(t,{exact:true});
 const fileInput=async(trigger,source)=>{
   const [chooser]=await Promise.all([p.waitForEvent('filechooser'),trigger()]);
   await chooser.setFiles(source);
 };
 const audio=path.join(root,'sample.wav');
 const open=async(source=audio)=>{
   await button(/^File$/).click(); await wait(150);
   await fileInput(()=>text('Load from Computer').click(),source);await wait(750);
 };
 await text('OK').click();await wait(180);await open();console.log('Loaded',await body());

 const controls=p.getByRole('region',{name:'Review regions'}), name=p.getByRole('textbox',{name:'Region name'}), add=button(/^Add region/),imp=button(/^Import regions/),exp=button(/^Export regions/), del=button(/Delete region First/), undo=button(/^Undo /);
 const view=async label=>{await wait(130);console.log(label,(await controls.innerText()).replace(/\s+/g,' '),(await body()).match(/Selection:.+?Duration: [0-9.]+/)?.[0]||'')};
 const panel=async()=>{if(side==='A'&&!await controls.isVisible())await act(button(/^Regions/));await wait(150)};
 const go=async (locator,max=10)=>{for(let i=0;i<max;i++){if(await locator.evaluate(e=>e===document.activeElement)){await key('Enter');console.log('Enter after tabs',i);return}await key('Tab')}console.log('Pointer at',await focus());await act(locator)};
 const drag=async (x1,x2,y)=>{await p.mouse.move(x1,y);await p.mouse.down();await p.mouse.move(x2,y,{steps:10});await p.mouse.up();await wait(250)};
 const select=async t=>{const l=button(new RegExp('^(Select region )?'+t));await act(l);await view('reselected')};
 const save=async t=>{if(side==='B')await act(add);await name.fill(t);await key('Enter');await view('saved')};
 const getJson=async label=>{const raw=await download(exp,label+'.json');console.log(label,raw.replace(/\s+/g,' '));return JSON.parse(raw)};
 const loadJson=async data=>{await fileInput(()=>act(imp),{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await wait(300);console.log('imported', (await body()).slice(-420));};
 await panel();
 if(side==='A'){await name.fill('No range');console.log('No selection',await add.isEnabled());await name.fill('');await act(button(/^Close regions/));await wait(350)}else console.log('No selection',await add.isEnabled());
 const u=(width-64)/8;
 await drag(Math.round(49+u),Math.round(49+u*2.5),size==='desktop'?345:168);await panel();
 if(side==='B')await act(add);await name.fill('  ');await key('Enter');await view('Blank name');
 await name.fill('Intro');await key('Enter');await view('First saved');await snap('named');
 if(side==='A'){await act(button(/^Close regions/));await wait(340);await drag(Math.round(49+u*4),Math.round(49+u*6),size==='desktop'?340:162);await panel()}
 else{await act(button(/Set selection range/));const start=p.getByRole('spinbutton',{name:/Start/}),end=p.getByRole('spinbutton',{name:/End/});await start.fill('4');await end.fill('9');await key('Enter');await view('Invalid range');await end.fill('6');await key('Enter');await wait(220)}
 await save('Second');await snap('two');await select('Intro');await snap('reselect');
 await go(button(/Rename region Intro/));await wait(80);await key('Control+a');await p.keyboard.type('First');await key('Enter');await view('Rename');
 await go(del);await view('Delete');await snap('deleted');await act(undo);await view('Undo');await snap('undo');
 const list=await getJson('restored');
 await p.reload();await wait(450);await open();await panel();await view('Loaded again');await select('First');await snap('loaded');
 const original=await getJson('persisted');
 const invalid=structuredClone(original);const rows=Array.isArray(invalid)?invalid:invalid.regions;rows[0].name='Wrong';rows[1].end=10;await loadJson(invalid);await view('invalid');await snap('invalid');await getJson('after-invalid');
 await act(del);await view('removed');await loadJson(original);await view('reimport');await snap('reimport');
 if(await p.getByRole('dialog').isVisible())console.log('dialog',await p.getByRole('dialog').ariaSnapshot());
 await getJson('again');
 await p.reload();await wait(450);await open({name:'other.wav',mimeType:'audio/wav',buffer:fs.readFileSync(audio)});await panel();await view('Other clip');
 await p.reload();await wait(450);await open();await panel();await view('Return');await getJson('return');
})
