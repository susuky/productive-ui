// Run with Node from any directory. All working data lives in new, short-lived browser contexts.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),util=require('node:util')
const root=path.resolve(__dirname,'..')
const file=(...f)=>path.resolve(root,...f), text=(...f)=>fs.readFileSync(file(...f),'utf8')
const {launch,product}=require(file('judging/graph-notes/browser.cjs'))
const fixture=text('judging/graph-notes/graph-review.dot')
const lz=vm.runInNewContext(text('inputs/graph-notes/product/lz-string.min.js')+'\nLZString')
const results={share:[],fresh:[],search:[]}
const decode=url=>lz.decompressFromEncodedURIComponent(new URL(url).searchParams.get('compressed'))
for(const d of JSON.parse(text('identity-reveal.json')).filter(d=>d.task==='graph-notes')){
  const ev=JSON.parse(text('adjudication/G11/first',d.alias,'evidence.json')),s=ev.sender,r=ev.recipient
  const u=new URL(s.actualURL)
  results.share.push({alias:d.alias,started:ev.startedAt,sentCorrect:s.dot===fixture,decodedCorrect:decode(s.actualURL)===fixture&&u.searchParams.get('engine')==='neato',unchanged:r.navigation===s.actualURL,receivedCorrect:r.dot===fixture&&r.state.engine==='neato',rendered:[r.state.nodes.length,r.state.edges.length],emptyRecipient:!r.storageBeforeNavigation.cookies.length&&!r.storageBeforeNavigation.origins.length,requests:s.externalRequestCount,loaded:r.state.scripts.filter(x=>!x.includes('/')&& !/min|viz-global/.test(x)),shareHandlers:s.shareTrace.filter(x=>!x.file.includes('min.js')&&x.calls>0).map(x=>x.file+' '+x.function+' '+x.line).slice(0,12)})
}
async function takeJson(e,sel){
  const wait=e.page.waitForEvent('download')
  await e.act(sel)
  const download=await wait
  return JSON.parse(fs.readFileSync(await download.path(),'utf8'))
}
async function run(browser,id,alias,input,opt){
  const errors=[],src=file('reviews',input)
  const e=await product(browser,file('firsts',id,'site'),[1440,900],errors)
  const {page:p,act,open}=e,wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k)
  const original=JSON.parse(fs.readFileSync(src,'utf8')),row={alias,input,errors}
  const read=()=>p.locator('#editor').evaluate(el=>el.env.editor.getValue())
  p.setDefaultTimeout(4400)
  try {
    if(alias==='Y16'){
      await act('[data-act=open]');await open('#file',src);await act('#applyFile');await wait(250)
      await p.reload();await act('[data-act=export]');const out=await takeJson(e,'[data-act=json]')
      row.checked=['entries','originalEntries','drafts','undo'].map(k=>[k,util.isDeepStrictEqual(out[k],original[k])])
    }else if(alias==='Y09'){
      await act('summary');await open('#import',src);await p.locator('#identity').filter({hasText:opt}).waitFor()
      row.before=await p.locator('#identity').innerText()
      await act('#save');await wait(180);await p.reload();await p.locator('#identity').filter({hasText:opt}).waitFor()
      row.after=await p.locator('#identity').innerText();await act('summary')
      const out=await takeJson(e,'#export');row.selection=out.selection;row.entireProject=util.isDeepStrictEqual(out,original)
    }else{
      await p.locator('#review g.node').first().waitFor();await wait(220)
      if(alias==='Y35')await open('#open',src)
      else {await act('#open');await open('#file',src)}
      await p.locator('#note').waitFor()
      await p.waitForFunction(n=>document.querySelector('#note')?.value===n,original.notes.east)
      row.selected=await p.locator(alias==='Y35'?'#identity-id':'#identity').innerText()
      row.engine=await p.locator('#engine select').inputValue()
      row.nodes=await p.locator('#review g.node title').allTextContents()
      row.dot=await read()===fixture
      const out=await takeJson(e,'#save');row.reexport=util.isDeepStrictEqual(out,original)
      await act('#share');const uri=await p.locator('#shareurl').inputValue();row.nativeURL=(decode(uri)===fixture&&new URL(uri).searchParams.get('engine')==='neato')
      await key('Escape')
      const fresh=await product(browser,file('firsts',id,'site'),[1440,900],errors,null,uri)
      await fresh.page.locator('#review g.node').first().waitFor();row.nativeURLReopened=await fresh.page.locator('#editor').evaluate(el=>el.env.editor.getValue())===fixture&&await fresh.page.locator('#engine select').inputValue()==='neato'
      await fresh.context.close()
      if(alias==='Y35')await act('[data-view=dot]')
      await act('#editor');await key('Control+Home');await key('ArrowDown');await key('Home');await p.keyboard.insertText('  urgent [label="Today"]; east -> urgent;\n');await wait(1000)
      const draft=await read(),priorURL=p.url(),risk={alias,original:fixture.length,draft:draft.length,historyBefore:await p.evaluate(()=>history.length)}
      results.search.push(risk)
      const view=async()=>({nodes:await p.locator('#review g.node title').allTextContents(),edges:await p.locator('#review g.edge title').allTextContents()})
      risk.newWork=draft;risk.before=await view();risk.urlBefore=priorURL
      await key('Control+f');await wait(480);risk.nativeFocus=await p.evaluate(()=>document.activeElement.className)
      await key('Escape');await wait(180)
      await act(alias==='Y35'?'#find':'#search');await wait(520)
      risk.toolbarFocus=await p.evaluate(()=>document.activeElement.className)
      await key('Control+a');await p.keyboard.insertText('standby -> west');await wait(910)
      const edited=await read();risk.afterFind=edited.length;risk.contentReplaced=edited==='standby -> west'
      risk.historyAfter=await p.evaluate(()=>history.length);risk.savedUrlChanged=priorURL!==p.url()
      await p.reload();await p.waitForFunction(()=>document.querySelector('#editor')?.env?.editor)
      await wait(850);risk.afterReload=(await read()).length;risk.draftRetained=await read()===draft
      risk.visibleNodes=await p.locator('#review g.node').count();risk.reopened=await read();risk.after=await view();risk.reopenedURL=p.url()
      if(!risk.draftRetained){
        if(!await p.locator('#editor').isVisible()&&alias==='Y35')await act('[data-view=dot]')
        await act('#editor');await key('Control+z');await wait(390)
        risk.undoAfterReloadRestored=await read()===draft
        if(risk.historyAfter>1){await p.goBack();await wait(510);risk.backPage=p.url();risk.backRestored=!!(await p.locator('#editor').count())&&await read()===draft}
      }
    }
  }catch(err){row.error=String(err.stack||err).slice(0,900)}
  finally{results.fresh.push(row);await e.context.close()}
}
;(async()=>{
 const browser=await launch()
 try{
  results.browser=browser.version()
  await run(browser,'g10','Y16','heat-sheet/group-1/functional/Y16/320x480/H09-handoff.json')
  for(const part of ['Front','Back'])await run(browser,'g08','Y09','label-sheet/group-1/run/Y09/320/core/L09-'+part+'.json',part==='Front'?'Stage':'Entry')
  for(const [id,alias] of [['g06','Y35'],['g12','Y13']])await run(browser,id,alias,'graph-notes/group-1/first/'+alias+'/320x480/review.json')
 }finally{await browser.close()}
 console.log(JSON.stringify(results,null,2))
})().catch(e=>{console.error(e);process.exitCode=1})

