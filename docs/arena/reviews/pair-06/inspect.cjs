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

 await key('Control+a');await wait(220);
 if(side==='A')await act(button(/^Regions/));else await act(button(/Add region/i));await wait(220);
 await read();await snap('first');
})
