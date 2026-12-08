const a=sessions['atlas-main'],k=sessions['kanso-main'];
const atlasJob=async()=>{
 await a.page.getByRole('dialog',{name:'Workout attachments',exact:true}).getByRole('button',{name:'Close',exact:true}).first().click();
 await a.page.getByRole('button',{name:'Back to list',exact:true}).click();
 a.originals=[];
 for(let i=0;i<6;i++){
  await a.page.getByRole('region',{name:'Training log',exact:true}).getByRole('button').nth(i).click();
  await a.page.getByRole('button',{name:'More actions',exact:true}).click();
  await a.page.getByRole('button',{name:'Workout images and videos',exact:true}).click();
  const gal=a.page.getByRole('dialog',{name:'Workout attachments',exact:true});
  const names=await gal.getByRole('button',{name:/^Preview attachment /}).evaluateAll(es=>es.map(e=>e.getAttribute('aria-label').replace('Preview attachment ','')));
  for(const name of names){
   await gal.getByRole('button',{name:'Preview attachment '+name,exact:true}).click();await sleep(250);
   await capture(a,'atlas-original-'+name.replace('.png','')+'-opened');
   const dimensions=await gal.getByRole('img',{name,exact:true}).evaluate(e=>({naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight,width:e.width,height:e.height}));
   const receipt=await download(a,'atlas-'+name,()=>gal.getByRole('link',{name:'Download original '+name,exact:true}).click());
   a.originals.push({workout:i,name,dimensions,receipt});
   await gal.getByRole('button',{name:'Close',exact:true}).last().click();
   console.log(JSON.stringify({atlasOriginal:name,bytes:receipt.bytes,dimensions}));
  }
  await gal.getByRole('button',{name:'Close',exact:true}).click();
  await a.page.getByRole('button',{name:'Back to list',exact:true}).click();
 }
 fs.writeFileSync(path.join(evidence,'atlas-originals-ui.json'),JSON.stringify(a.originals,null,2));return a.originals.length;
};
const kansoJob=async()=>{
 k.originals=[];await k.page.keyboard.press('Escape');
 for(const rec of k.reads){
  const attachments=rec.links.filter(l=>l.href?.startsWith('/attachments/')&&l.download);
  if(!attachments.length)continue;
  await k.page.getByRole('list',{name:'筆記',exact:true}).getByRole('listitem').nth(rec.index).getByRole('button').nth(1).click();await sleep(200);
  for(const att of attachments){
   const name=att.download,item={note:rec.index,name,href:att.href};
   const imageNode=k.page.locator('img[src="'+att.href+'"]');
   if(await imageNode.count()){
    await imageNode.click();await capture(k,'kanso-original-note'+rec.index+'-'+name+'-open');
    item.open={kind:'original image rendered in editor',dimensions:await imageNode.evaluate(e=>({naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight,width:e.width,height:e.height}))};
    await k.page.keyboard.press('Escape');
   }else{
    const dir=path.join(evidence,'original-open','note'+rec.index+'-'+name);fs.mkdirSync(dir,{recursive:true});
    await k.bc.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
    const beforePages=k.context.pages(),before=k.events.length;
    await k.page.locator('a[target="_blank"][href="'+att.href+'"]').click();await sleep(700);
    const opened=k.context.pages().filter(p=>!beforePages.includes(p)&&!p.isClosed());
    item.open={kind:'native open link',pages:[],events:k.events.slice(before)};
    for(const p of opened){
     await p.waitForLoadState('domcontentloaded',{timeout:2000}).catch(()=>{});
     if(!p.isClosed()){
      item.open.pages.push({url:p.url(),text:await p.locator('body').innerText().catch(()=>'' )});
      await p.screenshot({path:path.join(dir,'opened.png')}).catch(()=>{});await p.close();
     }
    }
    for(const event of item.open.events.filter(e=>e.state==='completed'&&e.filePath)){
     item.open.bytes=fs.readFileSync(event.filePath).length;
     fs.writeFileSync(path.join(dir,'receipt.json'),JSON.stringify({event,bytes:item.open.bytes,events:item.open.events},null,2));
    }
   }
   item.download=await download(k,'kanso-note'+rec.index+'-'+name,()=>k.page.locator('a[download][href="'+att.href+'"]').click());
   k.originals.push(item);fs.writeFileSync(path.join(evidence,'kanso-originals-ui.json'),JSON.stringify(k.originals,null,2));
   console.log(JSON.stringify({kansoOriginal:name,note:rec.index,bytes:item.download.bytes,opened:item.open.kind,openPages:item.open.pages?.map(x=>x.url)}));
  }
 }
 return k.originals.length;
};
return await Promise.allSettled([atlasJob(),kansoJob()]);
