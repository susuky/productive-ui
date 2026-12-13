const {run,photo,read}=require('./browser.cjs')
const label=process.argv[2]||'first'
run(async ({page})=>{
 for(const [w,h,t] of [[1366,768,false],[320,480,true]]){
  const p=await page(w,h,t)
  const screen=state=>photo(p,label+'-'+state+'-'+w)
  const act=selector=>p.locator(selector)[t?'tap':'click']()
  await p.locator('#fileInput').setInputFiles('input/announcement.md')
  await p.waitForFunction(()=>document.title==='North Quay release')
  await p.waitForTimeout(200)
  await screen('editor')
  await act('#versions-button')
  await screen('empty')
  const draft=read('input/announcement.md').replace('Friday','Sunday').replace('west door','east door').replace('list.  ','list.').replace('previous handoff.','new handoff.')+'\n'
  for(let i=0;i<2;i++) {
   await p.locator('#version-name').fill('Approved')
   await act('#save-version button')
   await p.evaluate(x=>editor.setValue(x), i?draft:read('input/announcement.md').replace('Friday','Saturday'))
   await act('#versions-button')
  }
  await screen('list')
  await act('.version:first-child')
  await screen('compare')
  console.log(label,w,await p.evaluate(()=>({hasDictionary:!!CodeMirrorSpellChecker.typo,change:document.getElementById('changes').textContent,viewport:[innerWidth,innerHeight,document.body.scrollWidth],editor:editor.getOption('inputStyle')})))
  await act('#restore')
  await screen('restored')
  await p.keyboard.press('Control+z')
  console.log('undo',await p.evaluate(()=>editor.getValue())===draft)
  await p.context().close()
 }
})
