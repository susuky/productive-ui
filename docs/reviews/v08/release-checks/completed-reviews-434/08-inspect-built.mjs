export async function inspectBuilt(){
 const built=path.join(A,'pages');
 const mount=path.join(A,'public-root');fs.mkdirSync(mount,{recursive:true});
 const alias=path.join(mount,'productive-ui');if(!fs.existsSync(alias))fs.symlinkSync(built,alias,'dir');
 const output=fs.openSync(path.join(E,'20-built-server.log'),'w');
 const server=cp.spawn('python3',['-m','http.server','29602','--bind','127.0.0.1','--directory',mount],{cwd:root,stdio:['ignore',output,output]});fs.closeSync(output);children.push(server);globalThis.builtServer434=server;
 for(let i=0;i<20;i++){try{const response=await fetch('http://127.0.0.1:29602/productive-ui/');if(response.ok)break;}catch{}await sleep(250);}
 const browser=await chromium.launch({channel:'chrome',headless:true});globalThis.builtBrowser434=browser;
 const report={observedAt:new Date().toISOString(),sourceRevisionForRewrittenArchiveLinks:'main',prepublication:true,serverPid:server.pid,pages:[],checks:[]};
 try{
  for(const width of [1440,320])for(const slug of ['training-atlas','kanso']){
   const context=await browser.newContext({javaScriptEnabled:false,viewport:{width,height:width===1440?1000:640}});
   const page=await context.newPage();const failed=[];page.on('response',r=>{if(r.status()>=400)failed.push({url:r.url(),status:r.status()});});
   const response=await page.goto('http://127.0.0.1:29602/productive-ui/cases/'+slug+'/',{waitUntil:'networkidle'});
   await page.locator('.study-hero img').evaluate(el=>el.decode());await page.evaluate(()=>document.fonts.ready);
   const data=await page.evaluate(()=>{
    const text=document.querySelector('main').innerText;
    const schema=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
    const anchors=[...document.querySelectorAll('a[href]')].map(a=>a.href);
    const image=document.querySelector('.study-hero img');
    return {title:document.title,text,robots:document.querySelector('meta[name="robots"]').content,canonical:document.querySelector('link[rel="canonical"]').href,description:document.querySelector('meta[name="description"]').content,overflow:document.documentElement.scrollWidth>innerWidth,visibleCitations:schema.citation.every(x=>anchors.includes(x)),citationCount:schema.citation.length,image:{url:image.currentSrc,width:image.naturalWidth,height:image.naturalHeight},comparison:[...document.querySelectorAll('.study-action')].filter(a=>getComputedStyle(a).display!=='none').map(a=>a.href)};
   });
   const expected=slug==='training-atlas'?'8.87/10':'89.7/100';
   const rec={slug,width,status:response.status(),failed,...data,hasCurrentReview:data.text.includes(expected)};
   await page.screenshot({path:path.join(E,'20-built-'+slug+'-'+width+'.png'),fullPage:width===1440});report.pages.push(rec);await context.close();
  }
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();await page.goto('http://127.0.0.1:29602/productive-ui/evidence/');
  report.evidence=await page.evaluate(()=>{const main=document.querySelector('main');const schema=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);const anchors=[...document.querySelectorAll('a[href]')].map(a=>a.href);return {hasSoleAdoption:main.innerText.includes('sole standing design Skill Yes'),hasAllNine:main.innerText.includes('all nine named standing packages'),visibleCitations:schema.citation.every(x=>anchors.includes(x)),citations:schema.citation.length};});await context.close();
  const sitemap=fs.readFileSync(path.join(built,'sitemap.xml'),'utf8');
  report.sitemap={trainingAtlas:sitemap.includes('https://susuky.github.io/productive-ui/cases/training-atlas/'),kanso:sitemap.includes('https://susuky.github.io/productive-ui/cases/kanso/')};
  report.passed=report.pages.every(x=>x.status===200&&!x.overflow&&x.failed.length===0&&x.visibleCitations&&x.hasCurrentReview&&x.image.width>0&&x.robots.startsWith('index,')&&x.comparison.length===1)&&Object.values(report.evidence).every(Boolean)&&Object.values(report.sitemap).every(Boolean);
  save('20-built-routes.json',report);
 }finally{await browser.close();}
 const final=await run('21-final-project-check','python3',['scripts/check.py']);
 save('21-final-project-check-result.json',final);
 return {builtPassed:report.passed,pages:report.pages.map(({text,...p})=>({...p,textCharacters:text.length})),evidence:report.evidence,sitemap:report.sitemap,projectCheck:final,serverPid:server.pid};
}
