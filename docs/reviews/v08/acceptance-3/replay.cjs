#!/usr/bin/env node
// Run from the productive-ui repository. Writes a new review-local replay folder.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../../../..');
const runtime=JSON.parse(fs.readFileSync(path.join(root,'docs/reviews/v08/acceptance-3-runtime.json'),'utf8'));
const mode=process.argv[2]||'mend';
const bundles={queue:['02','03','07','08'],mend:['09','10','11','12','15'],squoosh:['22','24','28','31','39']};
const steps=mode==='steps'?(process.argv[3]||'').split(','):bundles[mode];
if(!steps?.length||!steps.every(n=>/^\d{2}$/.test(n))){console.error('Usage: node replay.cjs queue|mend|squoosh|steps 09,10,11,12,15');process.exit(2);}
const stamp=new Date().toISOString().replace(/[:.]/g,'-');
const out=path.join(__dirname,'replays',stamp);fs.mkdirSync(path.join(out,'evidence'),{recursive:true});
(async()=>{
global.browser=await chromium.launch({headless:true});global.pages={};global.contexts={};global.fs=fs;global.out=out;global.runtime=runtime;global.kansoResponses=[];
const records=[];
try{
 if(mode==='squoosh')for(const key of ['squooshBefore','squooshAfter']){contexts[key]=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});pages[key]=await contexts[key].newPage();}
 for(const n of steps){
  const candidates=fs.readdirSync(__dirname).filter(f=>f.startsWith(n+'-')&&f.endsWith('.js'));
  if(candidates.length!==1)throw Error('Expected exactly one recorded step '+n);
  let code=fs.readFileSync(path.join(__dirname,candidates[0]),'utf8');
  // Correct two already documented selector mistakes; original scripts remain unchanged.
  if(n==='03')code=code.replace("await p.getByRole('button',{name:/Back to queue/}).click();await p.screenshot", "if(await p.getByRole('button',{name:/Back to queue/}).isVisible())await p.getByRole('button',{name:/Back to queue/}).click();await p.screenshot");
  if(n==='12')code=code.replace("getByText('Export',{exact:true})","getByText('Export ↗',{exact:true})");
  if(n==='15')code=code.replace('http://127.0.0.1:5840/reviews/v08/acceptance-3/evidence/','http://127.0.0.1:5840/reviews/v08/acceptance-3/replays/'+stamp+'/evidence/');
  const value=await(new Function('return (async()=>{'+code+'})()'))();
  records.push({step:candidates[0],result:value});
  fs.writeFileSync(path.join(out,'replay.json'),JSON.stringify(records,null,2));
  console.log('Completed '+candidates[0]);
  if(JSON.stringify(value).includes('"step":"failure"'))throw Error('Recorded step failure; see replay.json');
 }
 if(mode==='squoosh'){
  const decoded={};for(const key of ['squooshBefore','squooshAfter']){
   const bytes=fs.readFileSync(path.join(out,'evidence',key+'-quality55.jpg'));
   const p=await browser.newPage();
   decoded[key]=await p.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();return {width:img.naturalWidth,height:img.naturalHeight};},'data:image/jpeg;base64,'+bytes.toString('base64'));
   await p.close();
  }fs.writeFileSync(path.join(out,'decoded-outputs.json'),JSON.stringify(decoded,null,2));
 }
 console.log('Replay evidence: '+out);
}catch(e){fs.writeFileSync(path.join(out,'failure.txt'),e.stack);console.error(e.message);process.exitCode=1;}
finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
