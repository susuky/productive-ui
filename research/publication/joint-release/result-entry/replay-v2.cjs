const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('docs'),out=path.resolve(process.argv[2]||'research/publication/joint-release/result-entry/output');
fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true});const result=[];
try{for(const [width,height] of [[1440,900],[390,640],[320,480]]){
 const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1});
 await context.route('**/*',async route=>{const u=new URL(route.request().url());let file=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(u.origin==='http://site.test'&&file.startsWith(root+'/')&&fs.existsSync(file))await route.fulfill({path:file});else await route.abort();});
 const page=await context.newPage();
 for(const id of ['fifth-f03','fifth-f05','queue-v08-no-skill-1','queue-v08-productive-ui-converged-1']){
  await page.goto('http://site.test/arena/?view=results&run='+id);
  const a=page.locator('#run-content .summary h2 a');
  await a.waitFor({state:'visible'});
  const raw=JSON.parse(fs.readFileSync(path.join(root,'arena/runs',id+'.json'))); const expected=raw.source||(raw.candidate.replace(/^docs\/arena\//,'')+'/index.html');
  assert.equal(await a.getAttribute('href'),expected);
  const before=await page.evaluate(()=>({scrollY,overflow:document.documentElement.scrollWidth>innerWidth}));
  await a.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,width+'-'+id+'.png')});
  const position=await a.boundingBox();
  if(width<600)await a.tap();else{await a.focus();await page.keyboard.press('Enter');}
  await page.waitForURL('http://site.test/arena/'+expected);
  result.push({width,height,id,href:expected,before,position,url:page.url(),title:await page.title()});
 }
 await context.close();
}
fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2));assert.equal(result.length,12);assert(result.every(x=>!x.before.overflow));console.log('12 native heading-to-product journeys passed');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
