const {aliases,sizes,wait,write,read,time,withBrowser,fs,path}=require('./common.cjs'),controls=require('./controls.cjs')
const first='Attendance — 木刻',q1='SELECT person_id, name, paid_twd FROM confirmed_roster WHERE workshop_id = 11 ORDER BY person_id;',note1='Morning roster';
const second='Unpaid seats',q2='SELECT booking_id, person_id, status FROM bookings WHERE paid_twd = 0 ORDER BY booking_id;',note2='Call back',corrected=q1.replace('11','12')
const alias=process.argv[2],settle=3550;
async function visual(fresh,v){
 const dir='visual/'+alias+'/'+v.join('x')+'/';fs.mkdirSync(dir,{recursive:true});
 if(fs.existsSync(dir+'observed.json')) throw Error('Existing observation '+dir);
 let log=['Open site/#fixtures/workshop.sqlite'],step=1,b=await fresh(v),ui=controls(b,log),file=dir+'workspace.json';
 const obs={alias,start:time(),configuredViewport:v,...await b.metrics(),locale:'en-US',deviceScaleFactor:1,isMobile:v[0]<500,hasTouch:v[0]<500,serviceWorkers:'block',settleMs:settle,steps:[]}
 const flush=()=>write(dir+'observed.json',obs)
 async function expectSQL(sql){if((await ui.text()).trim()!==sql)throw Error('Observed SQL differs: '+await ui.text())}
 async function capture(){
 if(v[0]>500)await b.p.mouse.move(1,v[1]-1);await wait(settle);
 let screenshot='step-'+step+'.png';await b.snap(dir+screenshot);
 const s={step,status:'observed',actions:log.splice(0),screenshot,time:time(),...await b.metrics(),editor:await ui.text(),result:await ui.result(),visibleText:(await b.L('body').innerText()).slice(0,1150)};
 obs.steps.push(s);flush();console.log(alias,v,step,s.editor.slice(0,22),s.result.slice(0,45));step++}
 try {
 await capture();
 await ui.editor(q1);await ui.save(first,note1);await expectSQL(q1);await ui.run();await capture();
 await ui.add(second,note2,q2);await expectSQL(q2);
 await ui.choose(first);await expectSQL(q1);await ui.editor(corrected);await ui.choose(second);await expectSQL(q2);await ui.choose(first);await expectSQL(corrected);await capture();
 await ui.send(file);await b.close();log.push('Clean receiver site/index.html');b=await fresh(v,'index.html');ui=controls(b,log);await ui.receive(file);await ui.choose(second);await expectSQL(q2);await ui.run();await capture();
 }catch(e){console.log('BLOCK',alias,v,step,e.message.slice(0,400),(await b.L('body').innerText()).slice(-500));await b.snap(dir+'first-blocked.png');obs.steps.push({step,status:'blocked',actions:log.splice(0),reason:e.message,time:time(),screenshot:'first-blocked.png',...await b.metrics()});while(++step<=4)obs.steps.push({step,status:'unobserved',actions:[],reason:'Earlier step blocked',screenshot:null});flush()}
 finally {await b.close()}
}
withBrowser(alias,async (fresh,browser)=>{await Promise.all(sizes.map(v=>visual(fresh,v)))})

