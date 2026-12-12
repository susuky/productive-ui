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

 const region=()=>p.getByRole('region',{name:'Review regions'}).ariaSnapshot();
 const dr=async (x1,x2,y)=>{await p.mouse.move(x1,y); await p.mouse.down();await p.mouse.move(x2,y,{steps:10});await p.mouse.up();await wait(250)};
 if(size==='desktop')await dr(221,479,350);else await dr(81,129,170);
 console.log('drag',await body());
 if(side==='A')await act(button(/^Regions/));else if(await button(/^Add region/).isEnabled())await act(button(/^Add region/));else {await key('Control+a');await act(button(/^Add region/))}
 await wait(350);console.log('region',await region());await snap('drag');
 const name=p.getByRole('textbox',{name:'Region name'});await name.fill('Intro');await name.press('Enter');await wait(450);console.log('region after',await region());await snap('added');
 await act(button(/Rename/));console.log('rename',await region(),await focus());await key('Control+a');await p.keyboard.type('Act I');await key('Enter');await wait(250);console.log('renamed',await region());await act(button(/Delete/));await wait(270);console.log('deleted',await region(),(await body()).slice(-270));
 if(side==='B') {await act(button(/Set selection range/));console.log('range',await region())}
})
