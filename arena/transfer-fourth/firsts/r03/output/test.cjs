
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const server=http.createServer((req,res)=>{
 let path=req.url.replace('/calibration/nested/','');
 if(!path)path='index.html';
 if(!['app.js','style.css','index.html','samples/unknowns.csv','samples/standards.csv'].includes(path)){res.writeHead(404).end();return}
 const ext=path.split('.').pop();
 res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',csv:'text/csv'})[ext]+';charset=utf-8');
 res.end(fs.readFileSync('site/'+path));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,args:['--disable-gpu','--use-mock-keychain','--password-store=basic']});
 const url='http://127.0.0.1:'+server.address().port+'/calibration/nested/';
 const errors=[],external=[];
 const go=async(width=1366,height=768)=>{
  const p=await browser.newPage({viewport:{width,height},acceptDownloads:true});
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url())});
  p.setDefaultTimeout(2600);await p.goto(url);
  return p;
 };
 const shot=async (p,name)=>{await p.waitForTimeout(140);await p.screenshot({path:'output/'+name+'.png',fullPage:true})};
 const dl=async(p,id,name)=>{
  const [d]=await Promise.all([p.waitForEvent('download'),p.click(id)]);
  await d.saveAs('output/'+name);
 };
 const values=p=>p.locator('#unknowns .value').allTextContents();
 const change=async(p,id,value)=>{const cell=p.locator(id);await cell.fill(value);await cell.press('Enter')};
 const load=async(p,key,content)=>{await p.setInputFiles(key,{name:'data.csv',mimeType:'text/csv',buffer:Buffer.from(content)});await p.waitForTimeout(65)};
 const last='#standards [data-row="5"] [type=checkbox]',resp='#standards [data-row="2"] .response';
 try{
  const p=await go();
  await shot(p,'desktop');
  assert.equal(await p.textContent('.r2'),'0.94937');
  assert.equal(await p.locator('#residual .point').count(),6);
  assert.deepEqual(await values(p),['18.666667','26.666667','6.666667']);
  await dl(p,'#export','initial-results.csv');
  console.log('PASS initial OLS, all unknowns, download and 6 residual points');
  await p.locator(last).uncheck();
  assert.equal(await p.textContent('.r2'),'1.00000');
  assert.equal(await p.locator('#residual .point').count(),5);
  assert.equal(await p.locator('#curve .out').count(),1);
  assert.deepEqual(await values(p),['20.000000','30.000000','5.000000']);
  await dl(p,'#exportS','excluded.csv');await dl(p,'#export','excluded-results.csv');
  await shot(p,'excluded');
  console.log('PASS exclude s5 updates fit, chart and results; both CSVs downloaded');
  await change(p,resp,'0.55555555555');
  const altered=await values(p);
  assert.notDeepEqual(altered,['20.000000','30.000000','5.000000']);
  await p.click('#undo');assert.equal(await p.inputValue(resp),'0.50');
  assert.equal(await p.isChecked(last),false);
  await p.click('#redo');assert.equal(await p.inputValue(resp),'0.55555555555');
  await change(p,'#unknowns [data-row="1"] .response','0.77777777');
  const current=await values(p);
  await p.reload();assert.deepEqual(await values(p),current);
  assert.equal(await p.isChecked(last),false);assert.equal(await p.inputValue(resp),'0.55555555555');
  await dl(p,'#save','work.json');await dl(p,'#exportS','edited.csv');await dl(p,'#export','edited-results.csv');
  console.log('PASS precision edit, undo, redo, second edit, reload, full work and both CSVs downloaded');
  const q=await go(1440,900);
  assert.notDeepEqual(await values(q),current);
  const [chooser]=await Promise.all([q.waitForEvent('filechooser'),q.click('#menuButton').then(()=>q.click('#open'))]);
  await chooser.setFiles('output/work.json');await q.waitForTimeout(80);
  assert.equal(await q.isChecked(last),false);assert.equal(await q.inputValue(resp),'0.55555555555');
  assert.deepEqual(await values(q),current);
  await q.click('#standards [data-row="2"] button');await q.click('#restore');await q.click('#ok');
  assert.equal(await q.inputValue(resp),'0.50');
  await q.click('#curve [data-point="5"]');
  await q.click('#pointAction');assert.equal(await q.isChecked(last),true);
  await q.click('#residual [data-point="5"]');
  await q.click('#pointAction');assert.equal(await q.isChecked(last),false);
  console.log('PASS new browser work-file resume, restore original measurement, chart reinclusion and exclusion');
  await q.click('#menuButton');await q.click('#new');await q.fill('#analysisName','自訂校正');await q.click('#ok');
  assert.equal(await q.locator('.response').count(),0);assert(await q.isDisabled('#export'));
  await shot(q,'empty');
  await q.reload();assert.equal(await q.locator('.response').count(),0);
  const [pickS]=await Promise.all([q.waitForEvent('filechooser'),q.click('#standardSection [data-import]')]);
  await pickS.setFiles('input/samples/standards.csv');await q.waitForTimeout(70);
  const [pickU]=await Promise.all([q.waitForEvent('filechooser'),q.click('#unknownSection [data-import]')]);
  await pickU.setFiles('input/samples/unknowns.csv');await q.waitForTimeout(70);
  assert.deepEqual(await values(q),['18.666667','26.666667','6.666667']);
  console.log('PASS new empty analysis persisted; both input files reimported through UI');
  const h='id,label,concentration,response,included\r\n';
  await load(q,'#inStandards',h+'k,XX,3,10,true\nk,XX,4,14,true');
  assert(await q.isVisible('#dialog'));assert.deepEqual(await values(q),['18.666667','26.666667','6.666667']);await q.click('#ok');
  await load(q,'#inWork','{broken');assert(await q.isVisible('#dialog'));await q.click('#ok');
  await change(q,resp,'NaN');assert.equal(await q.inputValue(resp),'0.50');
  await q.click('#all');assert(await q.isDisabled('#export'));assert.equal(await q.locator('#unknowns .value').first().textContent(),'—');
  await q.click('#all');assert(await q.isEnabled('#export'));
  await load(q,'#inStandards',h+'a,x,2,1,true\nb,y,2,2,true');assert(await q.isDisabled('#export'));
  await load(q,'#inStandards',h+'a,x,2,1,true\nb,y,3,1,true');assert(await q.isDisabled('#export'));
  console.log('PASS invalid ID, JSON, edit preserved state; all excluded, repeated concentration and slope zero block export');


  await load(q,'#inStandards','\ufeff'+h+'A,ref,-1,2.75,true\r\nB,ref,0,2.25,true\r\nC,"Q, ""1""\r\nT",5,-0.25,true\r\nD,n,8,45,false\r\n');
  await load(q,'#inUnknowns','id,label,response\nA,"U, ""#1""\r\nX",0.15\nB,ref,2.25\nC,ref,-2.55');
  assert.deepEqual(await values(q),['4.200000','0.000000','9.600000超出校正範圍']);
  await dl(q,'#exportS','custom.csv');await dl(q,'#export','custom-results.csv');
  console.log('PASS custom BOM, multiline, quote CSV, negative slope, excluded point and extrapolation');
  const mobile=await go(390,844);await shot(mobile,'mobile');
  await mobile.click('#jump');await mobile.locator(last).uncheck();
  assert.deepEqual(await values(mobile),['20.000000','30.000000','5.000000']);
  await mobile.click('#unknownSection .add');await mobile.fill('#rlabel','新增樣本');await mobile.fill('#ry','0.318');
  await mobile.setViewportSize({width:390,height:450});await shot(mobile,'dialog');await mobile.click('#ok');
  assert.equal((await values(mobile))[3],'10.900000');
  for(const width of [320,390,768,980,1024,1280,1440]){
   await mobile.setViewportSize({width,height:844});
   assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  console.log('PASS phone exclusion, add unknown, shortened mobile dialog, no page overflow 320–1440');
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('PASS no page exceptions or external requests, nested HTTP path');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
