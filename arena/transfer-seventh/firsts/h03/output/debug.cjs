require('./harness.cjs')(async visit=>{
 const p=await visit(1440),{open,select,swipe,sleep,key}=await require('./use.cjs')(p,1440);
 await open('input/fixtures/harbor-draft.json');await select('pin-before');await swipe('#canvas_minipaint',.06,.33,.92,.33);
 const snap=async()=>p.evaluate(()=>({png:FileSave.build_save_canvas('PNG','All').canvas.toDataURL(),active:document.activeElement.id,zoom:AppConfig.ZOOM,layer:AppConfig.layer,actions:State.action_history.map(h=>h.action_id)}));
 let current=await snap();
 async function read(label) {let now=await snap();let keys=Object.keys(current.layer).filter(k=>JSON.stringify(current.layer[k])!==JSON.stringify(now.layer[k]));
 if(label||keys.length||now.png!==current.png) console.log(label,current.active,now.active,now.zoom,keys.map(k=>[k,current.layer[k],now.layer[k]]),current.png===now.png,now.actions);
 current=now}
 await read('after stroke');
 await p.act('#zoom_more');await sleep(150);await read('zoom');
 for(let i=0;i<70;i++){if(current.active==='review-proof')break;await key('Tab');await read()}
 await key('Enter');await sleep(200);await read('review');
 await p.shot('debug-review');
 console.log(await p.snap())
})
