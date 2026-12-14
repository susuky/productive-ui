const drive=require('./use.cjs');
require('./harness.cjs')(async visit=>{
 await Promise.all([1440].map(async w=>{
 const p=await visit(w);
 try{
 const {phone,key,menu,open,swipe,tabs,select,view,saveAs,sleep}=await drive(p,w);
 await p.shot('desk-editor');
 await open('input/fixtures/harbor-draft.json');
 console.log('snap pre',w,await p.snap());
 await select('pin-before');
 await p.shot('desk-pin');
 await swipe('#canvas_minipaint',.05,.27,.91,.27);console.log('after brush',w,await p.snap());
 await select('review-proof');
 await p.shot('desk-split');
 console.log('proof focus',w,await p.snap());
 await swipe('#proof-art',.5,.5,.3,.5);console.log('split',w,await p.locator('#proof-precision').innerText());
 await view('before');await p.shot('desk-before');
 await view('after');await p.shot('desk-after');
 await view('split');await p.shot('desk-30');
 await p.dl(()=>select('proof-export'),'desk-split-'+w+'.png');
 await p.dl(()=>select('proof-project'),'desk-project-'+w+'.json');
 await select('proof-back');await sleep(100);console.log('review close',w,await p.snap());
 await saveAs('desk-native','PNG');await saveAs('desk-native-layers','JSON');
 }catch(e){console.log(w,e.stack);await p.shot('desk-error')}finally{await p.context().close()}
 }))
})
