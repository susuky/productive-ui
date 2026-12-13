const run=require('./runner.cjs')
const tag=process.argv[2]||'v1'
const at=name=>'output/'+tag+'-'+name
run(async({open,sample,fs,assert})=>{
let p
const tap=(s)=>p.locator(s)[p.viewportSize().width<500?'tap':'click']()
const node=id=>'g.node[data-node-id="'+id+'"]'
const wait=(ms=150)=>p.waitForTimeout(ms)
const type=async v=>p.keyboard.insertText(v)
const shot=async name=>{await wait(100);await p.screenshot({path:at(name+'.png')})}
const pick=async(id)=>{
 await tap(node(id))
 await wait(50)
 assert.equal(await p.locator('#selected-id').textContent(),id)
 assert.equal(await p.locator('.node.selected > title').textContent(),id)
 console.log('node:',id,'in',await p.locator('#in-list code').allTextContents(),'out',await p.locator('#out-list code').allTextContents())
}
const checkIn=async ids=>assert.deepEqual((await p.locator('#in-list code').allTextContents()).sort(),ids.sort())
const checkOut=async ids=>assert.deepEqual((await p.locator('#out-list code').allTextContents()).sort(),ids.sort())
const read=async (expected)=>assert.equal(await p.locator('#note').inputValue(),expected)
const download=async (s,name)=>{
 const event=p.waitForEvent('download')
 await tap(s)
 const file=await event
 await file.saveAs(at(name))
 const bytes=fs.readFileSync(at(name))
 console.log('downloaded',file.suggestedFilename(),bytes.length)
 return bytes
}
const val=async(id,engine,text)=>{
 assert.equal(await p.locator('#engine select').inputValue(),engine)
 assert.equal(await p.locator('#selected-id').textContent(),id)
 assert.equal(await p.locator('g.selected title').textContent(),id)
 assert.equal(await p.locator('.node').count(),5)
 await read(text)
}
const note1='East desk\nConfirm 16:30\n圖表 🕒'
const note2='West request\nOrder #4 — twice?'
const edit=async text=>{await tap('#note');await p.keyboard.press('Control+a');await type(text); await read(text)}
const share=async(name)=>{
 await tap('#share')
 await shot(name+'-share')
 const url=await p.locator('#shareurl').inputValue()
 assert.ok(url.includes('compressed=')&&url.includes('#review='))
 fs.writeFileSync(at(name+'-link.txt'),url)
 const doc=JSON.parse(await download('#download-review',name+'.json'))
 await tap('#transfer form button')
 return {url,doc}
}
try{
 p=await open()
 await shot('desktop')
 await pick('intake'); await checkIn([]);await checkOut(['check_east','check_west'])
 await pick('check_east');await checkIn(['intake']);await checkOut(['records'])
 await edit(note1)
 await pick('check_west');await read('');await edit(note2)
 await pick('records');await checkIn(['check_east','check_west']);await checkOut(['publish'])
 await shot('records')
 await tap('#in-list button:has(code:text-is("check_east"))');await read(note1)
 await p.locator(node('check_west')).press('Enter');await read(note2)
 console.log('keyboard select + direct neighbors PASS')
 await tap('#zoom-in');await wait()
 const transform=async()=>p.locator('.svg-pan-zoom_viewport').getAttribute('transform')
 const before=await transform()
 await tap('#dot-btn')
 await p.keyboard.press('Control+End')
 await type('// local correction')
 await wait(460)
 await p.keyboard.press('Control+z')
 await wait(500)
 await tap('#toggle-btn');await wait(240)
 await read(note2)
 console.log('zoom',before,await transform())
 await tap('#fit')
 await p.locator('#engine select').selectOption('neato')
 await wait(350)
 await val('check_west','neato',note2)
 await shot('active')
 const first=await share('one')
 assert.deepEqual(first.doc,{dot:sample,engine:'neato',notes:{check_east:note1,check_west:note2},selected:'check_west'})
 console.log('desktop native graph Undo + first file PASS')
 await p.reload();await wait(450);await val('check_west','neato',note2)
 console.log('reload PASS')
 p=await open(390,first.url)
 await val('check_west','neato',note2)
 await shot('phone390-handoff')
 await pick('check_east');await read(note1)
 await pick('check_west');await read(note2)
 await tap('#dot-btn');await shot('phone390-dot');await tap('#diagram-btn')
 await val('check_west','neato',note2)
 const note3=note2+'\n03:45 ✓'
 await tap('#note');await p.keyboard.press('Control+End');await type('\n03:45 ✓')
 await read(note3)
 const second=await share('two')
 assert.deepEqual(second.doc,{...first.doc,notes:{check_east:note1,check_west:note3}})
 console.log('fresh 390 link + continued writing PASS')
 p=await open(320)
 await shot('phone320')
 await tap('#tools');await shot('phone320-tools')
 const fc=p.waitForEvent('filechooser')
 await tap('#open-review')
 await (await fc).setFiles(at('two.json'))
 await wait(430)
 await val('check_west','neato',note3)
 await shot('phone320-handoff')
 await pick('check_east');await read(note1)
 await tap('#dot-btn');await shot('phone320-dot')
 await tap('#diagram-btn');await read(note1)
 await tap('#tools');await p.locator('#engine select').selectOption('dot')
 await wait(430);await val('check_east','dot',note1)
 await pick('records');await shot('phone320-branches')
 await pick('check_west');await read(note3)
 const note4='Checked with scheduler\nOK to publish.'
 await edit(note4);await shot('phone320-write')
 const third=await share('three')
 assert.deepEqual(third.doc,{...first.doc,engine:'dot',notes:{check_east:note1,check_west:note4}})
 console.log('fresh 320 file + third review PASS')
 p=await open(1440,third.url)
 await val('check_west','dot',note4)
 await pick('check_east');await read(note1)
 await shot('desktop-return')
 console.log('return to new desktop from phone PASS')
}catch(e){if(p) await shot('journey-failure');throw e}
})
