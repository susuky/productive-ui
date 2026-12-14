const {main,pause,shot,snap,save,brief}=require('./base.cjs');
main(async ({base,setup})=>{
 const {page:p,context:c}=await setup(320),cdp=await c.newCDPSession(p);
 await p.goto(base);await pause(270);await p.touchscreen.tap(277,280);await pause(250);
 for (const mode of ['tap','cdp','synth','native-with-key']){
 await p.touchscreen.tap(121,201);await pause(260);const opened=await p.evaluate(()=>[document.activeElement.id,document.activeElement.matches(':open')]);
 if(mode==='tap')await p.touchscreen.tap(107,373);
 if(mode==='cdp'){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:107,y:373}]}); await pause(150);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 if(mode==='synth')await cdp.send('Input.synthesizeTapGesture',{x:107,y:373,gestureSourceType:'touch',duration:100});
 if(mode==='native-with-key'){await p.keyboard.press('m');await pause(120);await p.keyboard.press('Enter')};
 await pause(330);await shot(p,'picker-'+mode);const s=await snap(p);save('picker-'+mode,s);console.log(mode,opened,s.url,s.focus.label,s.items.filter(i=>i.tag==='SELECT').map(i=>i.value),s.scroll);
 if(s.url.includes('seventh-image'))break;
 }
 await p.touchscreen.tap(130,293);await pause(300);await shot(p,'picker-skill');await p.keyboard.press('i');await p.keyboard.press('n');await pause(110);await p.keyboard.press('Enter');await pause(300);
 let s=await snap(p);save('picker-new',s);console.log(s.url,s.items.slice(10,16));await p.touchscreen.tap(109,22);await pause(330);
 s=await snap(p);save('picker-empty',s);await shot(p,'picker-empty');console.log(s.url,s.scroll,s.items.slice(10,15),s.text.slice(0,650));
},'picker')
