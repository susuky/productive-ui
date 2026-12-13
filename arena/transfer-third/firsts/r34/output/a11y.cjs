const {run,fs}=require('./runtime.cjs');
const {AxeBuilder}=require('@axe-core/playwright');
const tag=process.argv[2]||'audit1';
run(async(b,url)=>{
  const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
  const ctx=await b.newContext({viewport:{width:1366,height:768}});
  const p=await ctx.newPage();
  await p.goto(url);
  const out={};
  async function audit(key,axe=true) {
    const report=await p.evaluate(auditInterface);
    const geometry=await p.evaluate(()=>[...document.querySelectorAll('input,button,#title,.name,.quantity,.inspect')].filter(e=>e.getBoundingClientRect().width && (e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>window.innerWidth+1)).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]));
    const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])})):[];
    out[key]={report,violations,geometry};
    console.log(key,'audit',report.findings.length,JSON.stringify(report.findings.slice(0,2)), 'axe',violations.map(v=>v.id),JSON.stringify(geometry).slice(0,320));
    fs.writeFileSync('output/'+tag+'.json',JSON.stringify(out,null,2));
  }
  await audit('initial');
  await p.setViewportSize({width:320,height:568});
  await audit('smallInitial');
  await p.locator('#workFile').setInputFiles('output/run1-work.json');
  await p.locator('#portions').waitFor();
  const cdp=await ctx.newCDPSession(p);
  await cdp.send("DOM.enable");await cdp.send("CSS.enable");
  const {root}=await cdp.send('DOM.getDocument');
  for(const selector of ['#title','.item .name','.item .value','#portions']){
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector});
    out['font-'+selector]=(await cdp.send('CSS.getPlatformFontsForNode',{nodeId})).fonts;
    console.log(selector,out['font-'+selector].map(f=>f.familyName));
  }
  await audit('smallActive');
  await p.locator('#choose').click();
  await p.locator('.entry').nth(1).locator('.inspect').click();
  await audit('notPlanned');
  await p.locator('#choose').click();
  await p.locator('.entry').nth(3).locator('.inspect').click();
  await p.locator('#choose').click();await audit('drawer');await p.keyboard.press('Escape');
  await p.locator('#detail').click();await audit('details');await p.locator('#detail').click();
  for(const [width,height] of [[320,568],[390,760],[1366,768]]){
    await p.setViewportSize({width,height});
    if(width!==320) await audit('active-'+width);
    for(const includeRoot of [true,false]) {
      const key='twice-'+width+'-'+includeRoot;
      await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot:false});
      await audit(key,false);
      await p.screenshot({path:'output/'+tag+'-'+key+'.png',fullPage:true});
      await p.evaluate(restoreText);
    }
  }
  await ctx.close();
});
