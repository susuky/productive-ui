
const browserStop=await stopBrowser();
const runtimeStop=await stopRuntime();
const ports=JSON.parse(proc.execFileSync('python',['-c',"import socket,json\nr=[]\nfor p in range(27120,27140):\n s=socket.socket();s.settimeout(.1);r.append({'port':p,'open':s.connect_ex(('127.0.0.1',p))==0});s.close()\nprint(json.dumps(r))"],{encoding:'utf8'}));
fs.writeFileSync(path.join(state.ev,'restore-two-before-start-stop-proof.json'),JSON.stringify({browserStop,runtimeStop,ports},null,2));
const runtimeStarted=await startRuntime('restore-two',27124);
const browserStarted=await startBrowser('restore-two','restore-two',false);
await state.page.goto('http://127.0.0.1:27124',{waitUntil:'domcontentloaded'});
await sleep(1400);
await shot('053-restore-two-genuinely-empty');
const empty=await state.exportNative('empty-restore-two.zip');
const values=JSON.parse(proc.execFileSync('python',['-c',"import zipfile,sys\nprint(zipfile.ZipFile(sys.argv[1]).read('workspace.json').decode())",empty.path],{encoding:'utf8'}));
fs.writeFileSync(path.join(state.ev,'restore-two-empty-values.json'),JSON.stringify(values,null,2));
return {browserStopped:browserStop.live.length===0,runtimeStopped:runtimeStop.live.length===0,allPortsClosed:ports.every(x=>!x.open),runtimeStarted,browserStarted,empty,counts:Object.fromEntries(['notes','versions','attachments','notebooks','links','captureDrafts'].map(k=>[k,values[k].length]))};
