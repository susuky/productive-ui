const K=pages.kanso;
await K.setViewportSize({width:1440,height:900});
await K.getByRole('button',{name:'kanso 筆記總覽'}).click();
await K.getByRole('textbox',{name:'搜尋全部知識'}).fill('');
await K.getByRole('list',{name:'筆記總覽'}).waitFor();
const rows=await K.locator('#desk-results .desk-record-open').evaluateAll(ns=>ns.map(n=>({id:n.dataset.deskNote,title:n.querySelector('.desk-record-title')?.textContent})));
const chosen=rows.filter(r=>/春季修繕課程｜六月工作方案|明天路過工作室|入口觀察｜十二月七日|回程補記｜下一場工具清單/.test(r.title));
const originals=JSON.parse(fs.readFileSync(path.join(out,'inputs/kanso-originals.json'),'utf8'));
const dir=path.join(out,'downloads/after/kanso');fs.mkdirSync(dir,{recursive:true});
const results=[];
for(const row of chosen){
 await K.locator('#desk-results .desk-record-open').filter({has:K.locator('[title="'+row.title.replaceAll('"','\"')+'"]')}).filter({hasText:row.title}).all().then(async()=>{await K.locator('[data-desk-note="'+row.id+'"]').click()});
 await K.waitForURL(url=>url.searchParams.get('note')===row.id);
 await K.getByRole('textbox',{name:'筆記標題'}).waitFor();
 await K.locator('.bn-editor:visible').waitFor();
 const links=K.locator('.bn-editor:visible a[download]');
 const urls=await links.evaluateAll(ns=>ns.map(n=>({url:n.getAttribute('href'),label:n.getAttribute('aria-label')})));
 for(const entry of urls){
  const original=originals.find(o=>entry.url.includes('/'+o.id+'/'));
  if(!original)throw Error('Unexpected original '+entry.url);
  const link=K.locator('.bn-editor:visible a[download]').filter({hasText:''}).and(K.locator('[href="'+entry.url+'"]'));
  await link.scrollIntoViewIfNeeded();
  const [download]=await Promise.all([K.waitForEvent('download'),link.click()]);
  const file=path.join(dir,original.id+'-'+download.suggestedFilename());await download.saveAs(file);
  const equal=fs.readFileSync(file).equals(fs.readFileSync(path.join(root,original.file)));
  if(!equal)throw Error('Original bytes changed: '+original.name);
  const image=K.locator('.bn-editor:visible img').filter({hasText:''});
  const imageData=await image.evaluateAll((ns,id)=>ns.filter(n=>n.getAttribute('src')?.includes(id)).map(n=>({width:n.naturalWidth,height:n.naturalHeight,alt:n.alt})),entry.url.split('/')[2]);
  let opened=null;
  const open=K.locator('.bn-editor:visible a').filter({hasText:original.name}).and(K.locator('[href="'+entry.url+'"]:not([download])'));
  if(await open.count()){
   const outcomePromise=Promise.race([K.waitForEvent('popup',{timeout:10000}).then(popup=>({popup})).catch(()=>null),K.waitForEvent('download',{timeout:10000}).then(download=>({download})).catch(()=>null)]);
   await open.first().click();
   const outcome=await outcomePromise;
   if(outcome?.popup){const popup=outcome.popup;try{await popup.waitForLoadState('domcontentloaded',{timeout:10000});opened={url:popup.url(),text:(await popup.locator('body').innerText()).slice(0,4000)};}catch(error){opened={url:popup.url(),message:String(error)};}await popup.close();}
   else if(outcome?.download){opened={download:outcome.download.suggestedFilename(),text:fs.readFileSync(file,'utf8')};}
   else throw Error('Original open produced no native page or download');
  }
  results.push({note:row.title,id:original.id,name:original.name,bytes:fs.statSync(file).size,equal,image:imageData,opened,file:path.relative(root,file)});
  fs.writeFileSync(path.join(out,'kanso-originals-progress.json'),JSON.stringify(results,null,2));
 }
 await snap('kanso','all-originals-note-'+row.id);
 await K.getByRole('button',{name:'kanso 筆記總覽'}).click();
 await K.getByRole('list',{name:'筆記總覽'}).waitFor();
}
const ids=[...new Set(results.map(x=>x.id))];
fs.writeFileSync(path.join(out,'kanso-all-originals.json'),JSON.stringify({rows:chosen,results,unique:ids.length,expected:originals.length},null,2));
if(ids.length!==10)throw Error('Expected all 10 originals; opened '+ids.length);
return{rows:chosen.length,originals:ids.length,bytes:results.map(x=>({name:x.name,bytes:x.bytes,equal:x.equal})),report:'evidence/v08/actual-refinement-262/kanso-all-originals.json'};