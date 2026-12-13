const {run,shot,paste,out,download}=require('./run.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const stage=process.argv[2]||'first'
const dir=part=>stage+'/'+part
fs.mkdirSync(out(stage),{recursive:true})
const saved='# Pinned copy\n\nBrowser Save only.\n'
const a='# Release notes\n\nShipping on Thursday.  \n\n團隊通過。✅\n'
const b='# Release notes\n\nShipping on Friday.  \n\n團隊通過。✅\n'
const current='# Rewrite ✨\n\nShipping on Monday.  \n\n先試用，週一開始。\n\n'
const ok=label=>console.log('PASS',label)
const click=(p,sel)=>p.locator(sel).click()
const open=p=>click(p,'#versionsButton')
const close=p=>click(p,'#closeVersions')
const add=async(p,val)=>{await p.locator('#versionName').fill(val);await p.locator('#versionName').press('Enter')}
const saveBrowser=async p=>{await click(p,'#browsersavebutton');await click(p,'button.confirm');await p.locator('.sweet-overlay').waitFor({state:'hidden'})}
const take=(p,name)=>shot(p,dir(name))
const json=async(p,label)=>JSON.parse(await download(p,'#exportJSON',dir(label+'.json')))
const md=async(p,value,label)=>{
  await click(p,'#savebutton')
  assert.equal(await download(p,'#saveas-markdown',dir(label+'.md')),value)
}
const choose=async(p,file,trigger='#importJSON')=>{
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click(p,trigger)])
  await chooser.setFiles(out(dir(file)))
  if(file.endsWith('.json'))await p.locator('#transfer').waitFor()
}
const fixture=(name,payload)=>fs.writeFileSync(out(dir(name)),typeof payload==='string'?payload:JSON.stringify(payload))
run(async({page})=>{
  const p=await page()
  await paste(p,saved);await saveBrowser(p)
  await paste(p,a);await open(p);await add(p,'  ');assert(await p.locator('#versionError').isVisible())
  await add(p,'Approved');await close(p)
  await paste(p,b);await open(p);await add(p,'Approved');await add(p,'Approved')
  assert.equal(await p.locator('#versionList button').count(),3)
  assert.match(await p.locator('#changes').innerText(),/Matches/)
  await take(p,'matches')
  ok('Blank name, duplicate names and identical repeated save')
  await close(p);await paste(p,current);await open(p)
  const data=await json(p,'transfer-original')
  assert.equal(data.draft,current)
  assert.deepEqual(data.versions.map(v=>[v.name,v.text]),[['Approved',a],['Approved',b],['Approved',b]])
  assert.equal(new Set(data.versions.map(v=>v.id)).size,3)
  assert(data.versions.every(v=>v.id.trim()))
  ok('Native JSON, exact Markdown with Unicode, blank lines, two trailing spaces, terminal newlines, stable distinct IDs and creation order')
  await click(p,'.versionRow:last-child')
  const removed=await p.locator('.remove code').allTextContents(),added=await p.locator('.add code').allTextContents()
  assert(removed.some(v=>v.includes('Thursday')) && added.some(v=>v.includes('Monday')))
  assert.equal(await p.title(),'Rewrite ✨');assert.deepEqual(await json(p,'after-compare'),data)
  await take(p,'compare')
  ok('Correct removed vs added lines, comparison leaves editor and list untouched')
  await click(p,'#restoreVersion');assert.equal(await p.title(),'Release notes')
  assert((await p.locator('#out').innerText()).includes('Thursday'))
  await take(p,'restored')
  await p.keyboard.press('Control+z')
  assert.equal(await p.title(),'Rewrite ✨')
  await md(p,current,'after-undo')
  await take(p,'undo')
  await p.locator('.CodeMirror').click();await p.keyboard.press('Control+y')
  await md(p,a,'after-redo')
  await p.reload();assert.equal(await p.title(),'Pinned copy');await md(p,saved,'browser-after-reload')
  await open(p);assert.deepEqual((await json(p,'opened-again')).versions,data.versions)
  ok('Preview and title follow Restore, Ctrl+Z restores exact draft, Ctrl+Y restores selected version, normal reload uses Browser Save')
  const q=await page(320,460)
  const pin='# Other browser\n\nMy earlier work.\n'
  await paste(q,pin);await saveBrowser(q)
  await paste(q,'# Not saved\n');await open(q);await add(q,'Local only')
  const old=await json(q,'other-before')
  await choose(q,'transfer-original.json');await take(q,'replace-dialog')
  assert.match(await q.locator('#transferDescription').innerText(),/Browser Save/)
  await click(q,'#cancelTransfer');assert.deepEqual(await json(q,'after-cancel'),old)
  ok('Cancel keeps current draft and prior version list in independent browser context')
  const bad=[
    '{"draft":',
    JSON.stringify({draft:5,versions:[]}),
    JSON.stringify({draft:'oops',versions:{}}),
    JSON.stringify({draft:'oops',versions:[null]}),
    JSON.stringify({draft:'oops',versions:[{id:'',name:'name',text:''}]}),
    JSON.stringify({draft:'oops',versions:[{id:'x',name:'   ',text:'test'}]}),
    JSON.stringify({draft:'oops',versions:[{id:'x',name:'ok',text:false}]}),
    JSON.stringify({draft:'oops',versions:[data.versions[0],data.versions[0]]}),
    JSON.stringify({draft:'oops'})
  ]
  for(const [i,c] of bad.entries()){
    fixture('invalid-'+i+'.json',c)
    await choose(q,'invalid-'+i+'.json')
    assert(await q.locator('#replace').isHidden())
    if(i===7)await take(q,'invalid-duplicate')
    await click(q,'#cancelTransfer')
    assert.deepEqual(await json(q,'after-invalid-'+i),old)
  }
  ok('Nine malformed or invalid files rejected, same native JSON re-export after each')
  await choose(q,'transfer-original.json');await click(q,'#replace')
  await md(q,current,'imported-markdown');await open(q)
  assert.deepEqual(await json(q,'other-browser-export'),data)
  await click(q,'.versionRow:last-child');await click(q,'#restoreVersion')
  await md(q,a,'imported-restored');await click(q,'#undoRestore')
  await md(q,current,'touch-undo')
  await q.reload();await md(q,pin,'other-browser-reload')
  await open(q);assert.deepEqual((await json(q,'other-list-reloaded')).versions,data.versions)
  ok('Accepted transfer replaces all, preserves IDs, native phone restore and touch Undo, prior Browser Save survives import')
  await close(q);await choose(q,'transfer-original.json','#openbutton');await q.keyboard.press('Escape');await md(q,pin,'after-escape')
  ok('Open from Disk routes JSON to confirmation and Escape cancels')
  fixture('exact.md','# Opened from disk\n\nA sample with typooooo.\n')
  await choose(q,'exact.md','#openbutton');await q.waitForFunction(()=>document.title==='Opened from disk')
  await md(q,fs.readFileSync(out(dir('exact.md')),'utf8'),'roundtrip')
  await click(q,'#savebutton');const html=await download(q,'#saveas-html',dir('download.html'))
  assert.match(html,/<h1>Opened from disk<\/h1>/)
  await click(q,'#readbutton');await take(q,'reading')
  await click(q,'#readbutton');await click(q,'#moreButton')
  await take(q,'tools')
  await click(q,'#spellbutton');assert.equal(await q.locator('#spellbutton').getAttribute('aria-pressed'),'false')
  await click(q,'#moreButton');await click(q,'#nightbutton');await take(q,'night')
  await click(q,'#moreButton');await click(q,'#sharebutton')
  const shared=q.url().split('#')[1];assert(shared)
  const r=await page(390,540,'site/#'+shared)
  assert.equal(await r.title(),'Opened from disk')
  await take(r,'shared')
  ok('Existing file open, Markdown, HTML, reading, spell check toggle, night mode and fresh-context shared link')
  const edge={draft:'one\n\ntwo   \n',versions:[{id:'識別-A',name:'<b>Approved</b>',text:'one\n\ntwo   '},{id:'v3',name:'Empty',text:''}]}
  fixture('edge.json',edge);await choose(p,'edge.json');await click(p,'#replace');await open(p)
  assert.deepEqual(await json(p,'re-export-edge'),edge)
  await click(p,'.versionRow:last-child');assert.equal(await p.locator('#comparedName b b').count(),0)
  assert(await p.locator('.eof').isVisible())
  await take(p,'final-newline')
  await click(p,'.versionRow:first-child');await click(p,'#restoreVersion')
  assert.equal(await p.title(),'Markdown Editor');await md(p,'','empty-restored')
  await p.keyboard.press('Control+z');await md(p,edge.draft,'one-undo')
  await open(p);await add(p,'Third');const after=await json(p,'append')
  assert.equal(new Set(after.versions.map(v=>v.id)).size,3)
  assert.deepEqual(after.versions.slice(0,2),edge.versions)
  ok('Exact foreign IDs, safe literal names, empty restore and Undo, final newline-only difference, append after ID collision')
  const over={draft:'not loaded',versions:[{id:'large',name:'Too large',text:'m'.repeat(5400000)}]}
  fixture('over-quota.json',over)
  await choose(p,'over-quota.json');await click(p,'#replace')
  assert(await p.locator('#transferError').isVisible());await take(p,'write-error')
  await click(p,'#cancelTransfer')
  assert.deepEqual(await json(p,'after-write-error'),after)
  await choose(p,'edge.json');await click(p,'#replace');await open(p)
  assert.deepEqual(await json(p,'after-retry'),edge)
  ok('Actual quota failure retains existing work and accepts smaller retry')
  const cr={draft:'# CRLF\r\n\r\nTrailing  \r\n',versions:[{id:'q',name:'CR',text:'# Hello\r\n'}]}
  fixture('crlf.json',cr);await choose(p,'crlf.json');await click(p,'#replace');await open(p)
  assert.deepEqual(await json(p,'crlf-saved'),cr)
  await click(p,'#restoreVersion');await md(p,cr.versions[0].text,'crlf-restored')
  await p.keyboard.press('Control+z');await md(p,cr.draft,'crlf-reverted')
  ok('CRLF retained through import, download, restore and one Undo')
})
