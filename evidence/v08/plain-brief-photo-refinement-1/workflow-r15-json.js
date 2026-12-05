globalThis.grab=async(p,control,name)=>{
 const [d]=await Promise.all([p.waitForEvent('download'),control.click()]);
 const file=path.join(dir,'downloads',name);await d.saveAs(file);
 return {file,suggested:d.suggestedFilename(),bytes:fs.statSync(file).size};
};
page=after.page;
await page.locator('summary[aria-label="資料選單"]').click();
const downloaded=await grab(page,page.getByRole('button',{name:'匯出備份',exact:true}),'refined-workspace.json');
const exported=JSON.parse(fs.readFileSync(downloaded.file,'utf8'));
globalThis.round=await openApp('json-roundtrip',afterURL);
page=round.page;
await page.locator('summary[aria-label="資料選單"]').click();
const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.getByRole('button',{name:'匯入備份',exact:true}).click()]);
await chooser.setFiles(downloaded.file);
await page.getByRole('button',{name:'匯入 '+exported.projects.length+' 件',exact:true}).click();
await settled(page);await page.locator('#form-dialog').waitFor({state:'hidden'});
if(await page.getByRole('button',{name:'關閉訊息',exact:true}).count())await page.getByRole('button',{name:'關閉訊息',exact:true}).click();
await page.locator('.project-row[data-id="'+fixture.id+'"]').click();
await page.reload();await page.waitForSelector('#stage-select');
await capture(page,'json-roundtrip-original-case');
const recovered=await projectState(page);
const interior=fixture.photos.find(x=>x.name.includes('室內'));
await page.getByRole('button',{name:'開啟照片 '+interior.name,exact:true}).click();
const originalDownload=await grab(page,page.getByRole('button',{name:'↓ 下載原檔',exact:true}),'from-roundtrip-003.jpg');
await page.getByRole('button',{name:'關閉照片',exact:true}).click();
await page.locator('summary[aria-label="資料選單"]').click();
const reexport=await grab(page,page.getByRole('button',{name:'匯出備份',exact:true}),'roundtrip-workspace.json');
const reimported=JSON.parse(fs.readFileSync(reexport.file,'utf8'));
const metadata=projects=>projects.map(p=>({...p,photos:p.photos.map(({src,...v})=>v),deliveries:p.deliveries.map(d=>({...d,photos:d.photos.map(({src,...v})=>v)}))}));
const initial=JSON.parse(fs.readFileSync(inputBackup,'utf8'));
const initialMetadata=metadata(initial.projects);
const finalOriginalMetadata=metadata(reimported.projects.filter(p=>initial.projects.some(q=>q.id===p.id)));
const result={
 downloaded,reexport,originalDownload,
 format:{app:reimported.app,version:reimported.version},
 beforeProjects:exported.projects.length,afterProjects:reimported.projects.length,
 allRecordMetadataPreserved:JSON.stringify(metadata(exported.projects))===JSON.stringify(metadata(reimported.projects)),
 allOriginalRecordMetadataPreserved:JSON.stringify(initialMetadata)===JSON.stringify(finalOriginalMetadata),
 projects:reimported.projects.map(p=>({id:p.id,title:p.title,photos:p.photos.length,feedback:p.feedback.map(f=>({id:f.id,photoId:f.photoId})),deliveries:p.deliveries.map(d=>({id:d.id,photoIds:d.photos.map(im=>im.id)}))})),
 recovered
};
fs.writeFileSync(path.join(dir,'json-roundtrip.json'),JSON.stringify(result,null,2));
return result;