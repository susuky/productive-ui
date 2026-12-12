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

 await wait(620);
 const log=async label=>console.log(label,(await body()).slice(0,195));
 const point=(desktop,phone)=>size==='desktop'?desktop:phone;
 const play=button(''),pause=button('');await act(play); await wait(640);await log('playing');await act(pause);await wait(190);await log('paused');await wait(380);await log('still');
 const x1=point(221,81),x2=point(479,129), y=point(352,186);
 await p.mouse.move(x1,y);await p.mouse.down();await p.mouse.move(x2,y,{steps:12});await p.mouse.up();await wait(180);await log('selected');
 await key('Shift+x');await wait(470);await log('cut');await key('Shift+z');await wait(440);await log('undo');
 await button(/^File$/).click();await wait(160);await text('Export / Download').click();await wait(230);console.log('export', (await body()).slice(-560));await snap('export');
 await p.getByText(/^wav\s*\(44100hz\)/i).last().click();
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:8500}),text('Export').last().click()]);
 console.log('Audio download',d.suggestedFilename(),fs.statSync(await d.path()).size);
})
