from pathlib import Path
s=Path('focused.mjs').read_text().replace("chromium.launch({headless:true","chromium.launch({channel:'chrome',headless:true")
s=s.replace("for(const mode of ['discard','revert','edit-again','note-discard','note-edit-again','note-replace']){","for(let i=1;i<=Number(process.env.N||12);i++){ const mode='revert';")
s=s.replace("'resumed-'+mode+'-'+suffix", "'resumed-'+mode+'-'+i+'-'+suffix")
s=s.replace("   await press(a,(note?", """   for(const page of pages){
    await page.evaluate(()=>{window.records=[];for(const type of ['change','input','click','storage','focus','blur','beforeinput'])window.addEventListener(type,e=>{if(type!=='storage'||e.key.includes('drafts'))window.records.push({t:Date.now(),type,id:e.target.id,v:e.target.value,new:e.newValue,old:e.oldValue})},true)})
   }
   await press(a,(note?""")
s=s.replace("   assert.deepEqual(await get('withdrawn'),{...original,...remaining});", """   const actual=await get('withdrawn');
   const trace=await Promise.all(pages.map(page=>page.evaluate(()=>({events:window.records,station:document.querySelector('#station').value}))));
   await writeFile(out+'/'+i+'-trace.json',JSON.stringify(trace,null,2));
   try{assert.deepEqual(actual,{...original,...remaining});console.log('PASS',i)}catch(e){console.log('FAIL',i,JSON.stringify(actual.sessionDrafts),trace[1].station);process.exitCode=1}
   await c.close();continue;""")
Path('inspect.mjs').write_text(s)
