Object.assign(globalThis,{
 present:async a=>{
  let run=a==='baseline'?'original/product':a,stem=a+'/1440x900/present',report={}
  for(let [k,flags] of [['locked','hide-options'],['editable','editable,hide-options,show-engine,show-download,show-share'],['normal','editable']]){
   let ct=await browser.newContext({viewport:{width:1440,height:900}}),pg=await ct.newPage();pg.setDefaultTimeout(3000);let s={p:pg,q:a,w:1440,h:900,stage:'present'}
   try{
    await pg.goto(url+'/'+run+'/index.html?presentation='+flags+'&engine=dot&raw='+encodeURIComponent(dot));await stable(pg,900)
    await rec(s,k,true);let out=await recordGraph(s)
    let vis=async sel=>await pg.locator(sel).first().isVisible()
    let seen=report[k]={engine:await vis('#engine select'),format:await vis('#format select'),download:await vis('#download'),share:await vis('#share'),toggle:await vis('#toggle-btn'),editorFrame:await pg.locator('#editor').boundingBox(),actualDOT:await actualText(s)===dot,flags,graph:out}
    if(seen.toggle){await pg.locator('#toggle-btn').press('Enter');await delay(650);seen.editorAfter=await pg.locator('#editor').boundingBox();await rec(s,k+'-editor',true)}
    log(a,k,[seen.engine,seen.format,seen.download,seen.share,seen.toggle],seen.editorFrame?.width,seen.editorAfter?.width,seen.actualDOT,out.nodes.length,out.edges.length)
   }finally{await ct.close()}
  }
  put(stem+'/comparison.json',report)
 },
 reimportDesktop:async a=>{
  let s=await direct(a,sizes[0],'import')
  try{
   await importUI(s,a+'/1440x900/desktop/handoff.json');await confirmUI(s)
   await rec(s,'imported',true);let v=await readView(s);put(folder(s)+'/view.json',v)
   let before=JSON.parse(read(a+'/1440x900/desktop/before.json'));log(a,'reimport size',v.position?.width,'original',before.position?.width,'note',v.note===before.note)
   await share(s,'after-import');await down(s,a==='Q31'?s.p.getByRole('link',{name:'Export workspace'}):btn(s,/Export workspace|Download workspace/),a+'/1440x900/desktop/after-import.json');await closeShare(s)
   await act(s,btn(s,'Zoom in'));await delay(330);let zoom=await readView(s)
   await act(s,btn(s,'Zoom out'));await delay(360);let back=await readView(s)
   await act(s,btn(s,/^Fit/));await delay(420);let fit=await readView(s)
   let ctr=btn(s,/^Center/);if(await ctr.count()){await act(s,ctr);await delay(330)}else await select(s,'review_design')
   let centered=await readView(s);put(folder(s)+'/zoom.json',{zoom,back,fit,centered});await rec(s,'position',true)
  }finally{await s.ctx.close()}
 }
})
for(let a of ['baseline',...qs])await runOne(a==='baseline'?all.baseline:all[a+'desktop'],'presentation',()=>present(a))
for(let a of qs)await runOne(all[a+'desktop'],'desktop-import',()=>reimportDesktop(a))
