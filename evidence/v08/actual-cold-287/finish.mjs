export async function run(){
const {S,E,root,fs,path,log,closeBrowser,stop}=globalThis;
const file=E+'/final-native-cdp-export.mjs';fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace('const timer=','done.catch(()=>{});const timer='));
let result;
try{result=await(await import('./final-native-cdp-export.mjs')).run();}
catch(e){result={error:e.stack};log('final-export-helper-failure',{error:e.stack});}
await closeBrowser();for(const app of Object.keys(S.servers))await stop(app);
const children=process._getActiveHandles().filter(h=>h?.constructor?.name==='ChildProcess').map(h=>({pid:h.pid,exitCode:h.exitCode,signal:h.signalCode,spawnfile:h.spawnfile}));
log('owned-resource-drained',{servers:Object.keys(S.servers),browserClosed:!S.context,children});
const {createConnection}=await import('node:net');
const ports=[];for(const port of [25760,25761,25762,25764,25765,25766,25769]){ports.push(await new Promise(resolve=>{const sock=createConnection({host:'127.0.0.1',port});const done=open=>{sock.destroy();resolve({port,open});};sock.once('connect',()=>done(true));sock.once('error',()=>done(false));sock.setTimeout(500,()=>done(false));}));}
fs.writeFileSync(E+'/resource-closeout.json',JSON.stringify({at:new Date().toISOString(),servers:Object.keys(S.servers),browserClosed:!S.context,children,ports},null,2));
const entries=fs.readFileSync(E+'/operations.jsonl','utf8').trim().split('\n').map(JSON.parse);
const shots=entries.filter(x=>x.kind==='screenshot');const downloads=entries.filter(x=>x.kind==='download');const failures=entries.filter(x=>x.kind==='operation-failure');const errors=entries.filter(x=>x.kind==='pageerror');
const summary={screenshots:shots.length,downloads:downloads.length,operationFailures:failures,applicationPageErrors:errors,nativeFinalExports:result?.results??result,ports};
fs.writeFileSync(E+'/evidence-summary.json',JSON.stringify(summary,null,2));
fs.writeFileSync(E+'/download-receipts.json',JSON.stringify(downloads,null,2));
fs.writeFileSync(E+'/operation-failures.json',JSON.stringify(failures,null,2));
const prefix='../../../../evidence/v08/actual-cold-287/';let md='# Review 287 — complete native evidence index\n\n';
md+='Task: `8e4d1d18759d4de98243fc4541d898a3`. Candidate source remained unchanged. Native PNGs are full viewport; original failed attempts are retained.\n\n';
md+='## Source and starting data\n\n';
md+='- [Neutral start](../actual-refinement-278/REVIEWER-START.md)\n- [Atlas complete frozen source/frontend](../../../../.artifacts/actual-refinement-278/frozen/atlas278-source-dist.tar.gz)\n- [Kanso complete frozen source/frontend](../../../../.artifacts/actual-refinement-278/frozen/kanso278-source-dist.tar.gz)\n- [Atlas primary 108-record fixture](../../../../evidence/v08/actual-refinement-278/inputs/atlas-fresh-submitted-next-edit.atlas)\n- [Kanso primary 14-note fixture](../../../../evidence/v08/actual-refinement-278/inputs/kanso-fresh-next-edit.zip)\n\n';
md+='## Receipts and methods\n\n';
for(const f of ['operations.jsonl','download-receipts.json','fresh-restored-original-downloads.json','fresh-final-verification.json','fresh-final-settled-sets.json','text-only-200-stable-measurements.json','operation-failures.json','browser-exit-failure-record.json','final-browser-lifecycle.json','native-final-browser-lifecycle.json','native-final-export-results.json','resource-closeout.json','evidence-summary.json','controller.mjs','text-resize-stylesheet.mjs','new-workshop-record.txt','fresh-workshop-record.txt'])md+='- ['+f+']('+prefix+f+')\n';
md+='\n## Every native viewport screenshot\n\n| Time UTC | App | Native image | CSS viewport / DPR |\n| --- | --- | --- | --- |\n';
for(const s of shots)md+='| '+s.at+' | '+s.app+' | ['+path.basename(s.path)+']('+prefix+s.path+') | '+s.innerWidth+' × '+s.innerHeight+' / '+s.dpr+' |\n';
md+='\n## Every completed Playwright native download\n\n| Time UTC | App | Original download | Bytes | Failure |\n| --- | --- | --- | ---: | --- |\n';
for(const d of downloads)md+='| '+d.at+' | '+d.app+' | ['+path.basename(d.file)+']('+prefix+'downloads/'+path.basename(d.file)+') | '+d.bytes+' | '+String(d.failure)+' |\n';
md+='\nThe final CDP downloads are recorded separately in native-final-export-results.json and native-final-browser-lifecycle.json, including native begin/progress/completion events.\n';
fs.writeFileSync(path.join(root,'docs/reviews/v08/actual-cold-287/EVIDENCE.md'),md);
return {result:result?.results??result,counts:{screenshots:shots.length,downloads:downloads.length,failures:failures.length,pageErrors:errors.length},failures:failures.map(x=>({id:x.id,error:x.error.split('\n')[0]})),pageErrors:errors,closeout:{children,ports,browserClosed:!S.context}};
}
