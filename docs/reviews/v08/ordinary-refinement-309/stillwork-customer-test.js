await use('stillwork');await page.getByRole('button',{name:'Documents',exact:true}).filter({visible:true}).click();
const all=[];
for(const note of inputs.stillwork.workspace.notes){
 if(!await page.locator('[data-note="'+note.id+'"]').isVisible())await page.locator('#documents-toggle').click();
 await page.locator('[data-note="'+note.id+'"]').click();await screen('stillwork-document-'+note.id+'-1440');await observe('stillwork-document-'+note.id+'-full');
 await page.getByLabel('Document actions',{exact:true}).click();
 const d=await nativeDownload('stillwork-client-'+note.id,()=>page.locator('#download-document').click());saved['stillwork-client-'+note.id]=d;
 const app=page,client=await context.newPage();page=client;await page.setViewportSize({width:1440,height:1000});await page.goto('file://'+d.filePath);await screen('stillwork-client-'+note.id+'-1440');await observe('stillwork-client-'+note.id+'-full');
 const pieces=await page.locator('article').evaluate(el=>[...el.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li')].map(e=>e.textContent));
 const expected=note.body.split('\n').filter(s=>s.trim()).map(s=>s.replace(/^#{1,6} /,'').replace(/^- /,''));
 const photos=[];for(let i=0;i<(note.attachments||[]).length;i++){
  const image=note.attachments[i],link=page.locator('figcaption a[download]').nth(i);const a=await nativeDownload('stillwork-client-original-'+note.id+'-'+i,()=>link.click());
  const actualBytes=fs.readFileSync(a.filePath),originalBytes=Buffer.from(image.dataURL.split(',')[1],'base64');
  photos.push({name:image.name,filePath:a.filePath,actualBytes:actualBytes.length,originalBytes:originalBytes.length,allBytesEqual:actualBytes.equals(originalBytes)});
 }
 await page.setViewportSize({width:320,height:568});await screen('stillwork-client-'+note.id+'-320x568');const clientLayout=await layout();await client.close();page=app;
 all.push({id:note.id,title:note.title,filePath:d.filePath,expected,pieces,fullTextEqual:diffValues(expected,pieces).length===0,photos,clientLayout});
}
fs.writeFileSync(path.join(E,'stillwork-customer-documents.json'),JSON.stringify(all,null,2));return all;