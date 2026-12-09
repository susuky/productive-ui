const results=[];
for(const [label,port] of [['raceBefore',26903],['raceAfter',26904]]){
  const p=await launch(label,{width:1440,height:1000});
  await p.goto('http://127.0.0.1:'+port+'/',{waitUntil:'networkidle'});
  await p.locator('.order-row[data-act=select]').filter({hasText:'SR-0045'}).click();
  const peer=await launch(label+'Peer',{width:390,height:844},true);
  await peer.goto('http://127.0.0.1:'+port+'/',{waitUntil:'networkidle'});
  if(await peer.getByRole('button',{name:'回到接件',exact:true}).isVisible())await peer.getByRole('button',{name:'回到接件',exact:true}).click();
  await peer.getByRole('button',{name:'全部',exact:true}).click();
  await peer.locator('.order-row[data-act=select]').filter({hasText:'SR-0045'}).click();
  const record={label,port,input:'complete-345-native.json',incomingFile:'race-matched-request.txt',before:await p.locator('.roll-actions').innerText()};
  let gate;
  await contexts[label].route('**/api/file/**',async route=>{
    if(gate){await route.continue();return}
    gate={url:route.request().url(),release:null,done:false};
    await new Promise(ok=>gate.release=ok);
    try{await route.continue()}catch(e){gate.error=String(e)}
    gate.done=true;
  });
  await peer.locator('input[data-upload]').setInputFiles(PRIV+'/inputs/race-matched-request.txt');
  for(let n=0;n<150&&!gate;n++)await sleep(100);
  record.gateReady=!!gate;
  if(!gate)throw Error(label+': incoming original request did not start');
  await p.getByRole('button',{name:'完成收件 → 沖片',exact:true}).click();
  await p.getByRole('button',{name:'完成沖片 → 掃描',exact:true}).waitFor({timeout:5000});
  record.afterLocalAction=await p.locator('.roll-actions').innerText();
  write(label+'-local-commit-before-remote-arrival.json',record);
  gate.release();
  for(let n=0;n<100&&!gate.done;n++)await sleep(20);
  await sleep(500);
  record.route={done:gate.done,error:gate.error};
  record.afterRemoteArrival=await p.locator('.roll-actions').innerText();
  record.state=await p.evaluate(()=>new Promise(ok=>{const r=indexedDB.open('silver-room-317',1);r.onsuccess=()=>{const q=r.result.transaction('work').objectStore('work').get('state');q.onsuccess=()=>{ok(q.result);r.result.close()}}}));
  record.actualStage=record.state.orders.find(o=>o.number==='SR-0045').rolls[0].stage;
  record.expectedStage='沖片';
  record.passed=record.actualStage===record.expectedStage&&!gate.error;
  await capture(p,label+'-after-remote-arrival');
  write(label+'-complete-result.json',record);
  await contexts[label].unroute('**/api/file/**');
  await p.getByRole('button',{name:'工作室資料',exact:true}).click();
  const dl=p.waitForEvent('download');
  await p.getByRole('button',{name:'匯出完整工作室',exact:true}).click();
  await(await dl).saveAs(EV+'/'+label+'-full-native.json');
  results.push({label,expectedStage:record.expectedStage,actualStage:record.actualStage,passed:record.passed,route:record.route});
  await close(label);await close(label+'Peer');
}
write('matched-concurrent-arrival-benchmark.json',results);
return results;
