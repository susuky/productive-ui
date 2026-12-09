const s=sessions['candidate-run'];await setSize(s,1440,900);
const original=JSON.parse(fs.readFileSync(path.join(evidence,'original-native-records.json'),'utf8'));const records=[],seen=new Set(),nativeDownloads=[];
for(const [i,n] of original.notes.entries()){
 await s.page.goto(s.origin+'/?note='+n.id);await s.page.locator('.bn-editor').waitFor();
 const rec={id:n.id,title:n.title,uiText:await s.page.locator('.bn-editor').innerText(),scroll:[],versions:[]};
 await capture(s,'original-note-'+String(i+1).padStart(2,'0')+'-top');
 const pane=s.page.locator('.note-workspace').first();await pane.hover();
 for(let step=0;step<100;step++){const before=await pane.evaluate(e=>({top:e.scrollTop,height:e.scrollHeight,client:e.clientHeight}));rec.scroll.push(before);if(before.top+before.client>=before.height-2)break;await s.page.mouse.wheel(0,650);await sleep(50);const top=await pane.evaluate(e=>e.scrollTop);if(top===before.top)break;}
 await capture(s,'original-note-'+String(i+1).padStart(2,'0')+'-end');
 const links=await s.page.locator('.bn-editor a[download]').evaluateAll(es=>es.map(e=>({name:e.download,href:e.href})));
 for(const link of links){const id=link.href.split('/attachments/')[1]?.split('/')[0]||link.href;if(seen.has(id))continue;seen.add(id);const loc=s.page.locator('.bn-editor a[download]').filter({hasNotText:'never-match'}).locator('xpath=self::a').filter({});const target=s.page.locator('.bn-editor a[download="'+link.name+'"]').first();await target.scrollIntoViewIfNeeded();const receipt=await download(s,'original-'+id,()=>target.click());nativeDownloads.push({attachmentId:id,name:link.name,filePath:receipt.event.filePath,bytes:receipt.bytes});}
 await s.page.getByRole('button',{name:'版本歷史',exact:true}).click();await sleep(150);const rows=s.page.locator('.version-row');const count=await rows.count();
 for(let v=0;v<count;v++){const row=rows.nth(v);await row.scrollIntoViewIfNeeded();const label=await row.innerText();await row.click();await s.page.locator('.version-preview').waitFor();await sleep(70);const pages=[];
 for(let k=0;k<80;k++){pages.push(await s.page.locator('.version-preview').innerText());const next=s.page.getByRole('button',{name:'下一頁版本內容',exact:true});if(!await next.count()||await next.isDisabled())break;await next.click();await sleep(30);}
 rec.versions.push({label,pages});}
 records.push(rec);fs.writeFileSync(path.join(evidence,'original-ui-complete-reading.json'),JSON.stringify({records,nativeDownloads},null,2));console.log(JSON.stringify({originalRead:i+1,id:n.id,characters:rec.uiText.length,versions:rec.versions.length,versionPages:rec.versions.reduce((t,v)=>t+v.pages.length,0),downloads:nativeDownloads.length}));
}
return {notes:records.length,versions:records.reduce((t,n)=>t+n.versions.length,0),downloads:nativeDownloads};