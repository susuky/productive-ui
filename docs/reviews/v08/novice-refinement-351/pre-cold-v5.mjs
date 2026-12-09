const result=[];
for(const name of ['restore1v5']){
 const p=pages[name];
 await p.setViewportSize(name==='restore1v5'?{width:1440,height:1000}:{width:390,height:844});
 if(await p.locator('#dialog[open]').count()){await p.getByRole('button',{name:'關閉',exact:true}).click();await p.locator('#dialog').waitFor({state:'hidden'});}
 const assets=[];
 for(const file of ['index.html','app.js','style.css','workspace.js','handoff.js','sw.js']){
  const actual=await p.evaluate(file=>fetch('./'+file).then(r=>r.text()),file);
  assets.push({file,fullSourceEqual:actual===fs.readFileSync(PRIV+'/working/final-source/'+file,'utf8')});
 }
 await capture(p,'v5-pre-cold-'+name);
 await p.getByRole('button',{name:'工作室資料',exact:true}).click();
 const [download]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'匯出完整工作室',exact:true}).click()]);
 await download.saveAs(EV+'/v5-pre-cold-'+name+'-native.json');
 await p.getByRole('button',{name:'關閉',exact:true}).click();
 const native=JSON.parse(fs.readFileSync(EV+'/v5-pre-cold-'+name+'-native.json','utf8'));
 result.push({name,assets,orders:native.state.orders.length,drafts:Object.keys(native.state.drafts).length,history:native.state.history.length,files:native.files.length});
}
write('v5-pre-cold-full-sources-and-native-counts.json',result);
return result;
