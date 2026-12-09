import fs from 'node:fs';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui', docs=root+'/docs/reviews/v08/skill-refinement-359', out=root+'/evidence/v08/skill-refinement-359/capture354';
const file=root+'/evidence/v08/atlas-cold-354/phase2-active-editor-capture/screen.html';
const raw=fs.readFileSync(file,'utf8');
const stateOf=html=>JSON.parse(html.match(/<script[^>]*id=["']pui-capture-state["'][^>]*>([\s\S]*?)<\/script>/)[1]);
const originalExpected=stateOf(raw);
const {captureDesign:beforeCapture}=await import(docs+'/before/scripts/capture-design.mjs');
const {captureDesign:afterCapture}=await import(docs+'/after/scripts/capture-design.mjs');
const sourceBrowser=await chromium.connectOverCDP('http://127.0.0.1:26969');
const targetBrowser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
fs.mkdirSync(out,{recursive:true});
try {
const viewport={width:originalExpected.window.width,height:originalExpected.window.height};
const context=await sourceBrowser.newContext({viewport,deviceScaleFactor:originalExpected.window.dpr,hasTouch:originalExpected.window.touch,offline:true});
const p=await context.newPage();await p.goto('file://'+file);
await p.waitForFunction(()=>window.__puiCaptureReplay?.status==='replayed');
const read=page=>page.evaluate(()=>{const e=document.querySelector('textarea'),c=getComputedStyle(e);return {value:e.value,focus:document.activeElement.id,selection:[e.selectionStart,e.selectionEnd,e.selectionDirection],scroll:{top:e.scrollTop,height:e.scrollHeight,clientHeight:e.clientHeight,clientWidth:e.clientWidth,contentWidth:e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)},window:{x:scrollX,y:scrollY,width:innerWidth,height:innerHeight,dpr:devicePixelRatio},rect:e.getBoundingClientRect().toJSON()}});
const source=await read(p),before=await beforeCapture(p,{out:out+'/before',title:'Full original 354 active editor'}),after=await afterCapture(p,{out:out+'/after',title:'Full original 354 active editor'});
const targetContext=await targetBrowser.newContext({viewport,deviceScaleFactor:1,hasTouch:originalExpected.window.touch,offline:true});
const caller=await targetContext.newPage();
const verifierCode=fs.readFileSync(docs+'/after/scripts/capture-design.mjs','utf8')+'\nexport {verifyPresentation};\n';
const {verifyPresentation}=await import('data:text/javascript;base64,'+Buffer.from(verifierCode).toString('base64'));
const coldOriginal=await verifyPresentation(caller,file,originalExpected);
const beforeExpected=stateOf(fs.readFileSync(out+'/before/screen.html','utf8')),afterExpected=stateOf(fs.readFileSync(out+'/after/screen.html','utf8'));
const coldBefore=await verifyPresentation(caller,out+'/before/screen.html',beforeExpected);
const coldAfter=await verifyPresentation(caller,out+'/after/screen.html',afterExpected);
const observed={};
for(const [name,path] of [['original',file],['before',out+'/before/screen.html'],['after',out+'/after/screen.html']]){
 const page=await targetContext.newPage();await page.goto('file://'+path);
 await page.waitForFunction(()=>window.__puiCaptureReplay?.status==='replayed');
 observed[name]=await read(page);
 await page.screenshot({path:out+'/'+name+'-headless.png',fullPage:true});await page.close();
}
const negative=fs.readFileSync(out+'/after/screen.html','utf8').replace('node.scrollTop = item.scroll.y','node.scrollTop = 0');
fs.writeFileSync(out+'/after-no-scroll.html',negative);
const negativeResult=await verifyPresentation(caller,out+'/after-no-scroll.html',afterExpected);
const result={sourceFile:file,source,originalExpected,before,after,coldOriginal,coldBefore,coldAfter,observed,negativeResult,originalBytesUnchanged:raw===fs.readFileSync(file,'utf8')};
fs.writeFileSync(out+'/benchmark.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({source:source.scroll,coldOriginal:coldOriginal.differences,coldBefore:coldBefore.differences,coldAfter:coldAfter.differences,observed:Object.fromEntries(Object.entries(observed).map(([k,v])=>[k,v.scroll])),negativeResult:negativeResult.differences,originalBytesUnchanged:result.originalBytesUnchanged},null,2));
if(coldAfter.status!=='verified'||coldOriginal.status!=='different'||coldBefore.status!=='different'||negativeResult.status!=='different')throw Error('Cross-environment capture result failed; inspect benchmark.json');
await context.close();await targetContext.close();
}finally{await targetBrowser.close();await sourceBrowser.close();}
