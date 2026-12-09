
const browserStop=await stopBrowser();
const runtimeStop=await stopRuntime();
const probe=JSON.parse(proc.execFileSync('python',['-c',"import socket,json\nr=[]\nfor p in range(27120,27140):\n s=socket.socket();s.settimeout(.1);r.append({'port':p,'open':s.connect_ex(('127.0.0.1',p))==0});s.close()\nprint(json.dumps(r))"],{encoding:'utf8'}));
fs.writeFileSync(path.join(state.ev,'restore-one-before-start-stop-proof.json'),JSON.stringify({browserStop,runtimeStop,ports:probe},null,2));
const runtimeStarted=await startRuntime('restore-one',27122);
const browserStarted=await startBrowser('restore-one','restore-one',false);
await state.page.goto('http://127.0.0.1:27122',{waitUntil:'domcontentloaded'});
await sleep(1400);
await shot('048b-restore-one-genuinely-empty');
const empty=await state.exportNative('empty-restore-one.zip');
const keys=JSON.parse(proc.execFileSync('python',['-c',"import zipfile,json,sys\nz=zipfile.ZipFile(sys.argv[1]);v=json.loads(z.read('workspace.json'));print(json.dumps({'keys':list(v),'values':v},ensure_ascii=False))",empty.path],{encoding:'utf8'}));
fs.writeFileSync(path.join(state.ev,'restore-one-empty-values.json'),JSON.stringify(keys.values,null,2));
return {browserStop,runtimeStop,allPortsClosed:probe.every(x=>!x.open),runtimeStarted,browserStarted,empty,keys};
