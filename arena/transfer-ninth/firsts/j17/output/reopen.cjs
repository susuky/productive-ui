const {run,assert,stored,size,openFile,download,original,fs}=require('./work.cjs')
run(async({base,page})=>{
 const p=await page()
 await p.goto(base);await p.waitForSelector('#target')
 console.log('list size',await p.evaluate(()=>{const list=document.getElementById('rows');return [list.clientHeight,list.scrollHeight]}))
 await openFile(p,'open','output/native-zh-Hant-catalog.json')
 await p.waitForFunction(()=>document.getElementById('key').textContent==='guide.intro')
 assert.deepEqual(await stored(p),JSON.parse(fs.readFileSync('output/native-zh-Hant-catalog.json')))
 console.log('original editor copy restored exactly')
 const data=original('fr')
 data.edition='winter-27'
 data.credits={editor:'Florence'}
 const entry=data.entries[3]
 entry.source='Stop {index} of {total}. Your next stop is {index}.'
 entry.context={page:2}
 await openFile(p,'open',{name:'edition.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 await p.waitForFunction(()=>document.getElementById('target').lang==='fr')
 await p.click('#approve')
 assert.match(await p.textContent('#problem'),/Missing.*index/)
 const text='Sur {total} : étape {index}. Votre prochain arrêt est {index}.'
 await p.fill('#target',text);await p.click('#approve')
 Object.assign(entry,{target:text,status:'approved'})
 const cat=await download(p,'copy','extended')
 assert.deepEqual(cat.data,data)
 console.log('repeated placeholders, metadata, neighbor values and source order roundtrip OK')
})
