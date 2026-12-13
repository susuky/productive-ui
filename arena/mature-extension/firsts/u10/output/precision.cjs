const {source,snap,read,run}=require('./runner.cjs'),assert=require('node:assert/strict')
const records=[
 ['First\n\nA\nA\n\nB\n','First\n\nA\n\nB\n'],
 ['One  \n\nTwo\n','One\n\nTwo'],
 ['abc','abc\n'],
 ['','\n\n'],
 ['\n\n',''],
 ['# Before\n\t  \n\t\n🪴','\n# After\n\t\n🪴'],
 ['# Announcement\n\n'+source.repeat(9)+'\nLast line\n','# Announcement\n\n'+source.repeat(9)+'\nDifferent last line\n']
]
run(async({open})=>{
 const p=await open(1280,720,false)
 const importDoc=async data=>{
  await p.setInputFiles('#fileInput',{name:'records.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await p.click('#replace')
 }
 for(const [i,[saved,draft]] of records.entries()){
  await importDoc({draft,versions:[{id:'id-'+i,name:'Name '+i,text:saved}]})
  await p.click('#versionsbutton')
  const result=await p.evaluate(()=>{
   const strip=t=>{const el=t.cloneNode(true);el.querySelectorAll('em').forEach(e=>e.remove());return el.textContent}
   const rows=[...document.querySelectorAll('#diff .line')]
   const readColumn=c=>rows.filter(t=>t.querySelectorAll('.num')[c].textContent!=='').map(t=>strip(t.querySelector('.content')))
   const target=document.querySelector('#diff .minus,#diff .plus').getBoundingClientRect()
   const viewport=document.querySelector('#diff').getBoundingClientRect()
   return {a:readColumn(0),b:readColumn(1),top:target.y,visible:target.top>=viewport.top-1&&target.top<viewport.bottom,counts:document.getElementById('counts').textContent}
  })
  const lines=s=>(s.match(/[^\n]*\n|[^\n]+$/g)||[]).map(x=>x.replace(/\n$/,''))
  assert.deepEqual(result.a,lines(saved));assert.deepEqual(result.b,lines(draft))
  assert.ok(result.visible)
  assert.equal(await read(p),draft)
  if(i===1||i===records.length-1)await snap(p,'edge-'+i)
  await p.click('#restore');assert.equal(await read(p),saved);await p.keyboard.press('Control+z');assert.equal(await read(p),draft)
  console.log('PASS',i,result.counts,'first change visible, restore and undo')
 }
 await p.click('#versionsbutton')
 await p.fill('#version-name','In progress')
 await p.keyboard.press('Escape')
 await p.keyboard.press('Enter')
 assert.equal(await p.inputValue('#version-name'),'In progress')
 await p.keyboard.press('Shift+Tab')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'close-versions')
 await p.keyboard.press('Space')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'versionsbutton')
 console.log('PASS Escape preserved input and focus, Shift+Tab, Space returned focus')
 await p.click('.CodeMirror')
 await p.keyboard.press('Control+a');await p.keyboard.press('Backspace')
 await p.waitForFunction(()=>editor.getValue()==='')
 await p.keyboard.press('Control+s')
 await p.click('.sweet-alert.visible .confirm')
 await p.reload()
 assert.equal(await read(p),'')
 console.log('PASS empty Browser Save with Ctrl+S and reload')
}).catch(e=>{console.error(e);process.exitCode=1})
