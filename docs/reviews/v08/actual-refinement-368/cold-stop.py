ui368after(export368.replace('PORT','27061').replace('FILENAME','before-cold'),'after-before-cold-export')
for left,right,label,extra in [(A368/'after/inputs/final-workspace.atlas',E368/'after-browser/downloads/before-cold.atlas','work-one-original-retention',['--allow-new']),(E368/'after-browser/downloads/work-one-complete.atlas',E368/'after-browser/downloads/before-cold.atlas','native-zoom-keeps-complete-work',[])]:
    p=subprocess.run(['python3',str(A368/'after/review-tools/full_compare.py'),str(left),str(right),label,'--evidence-dir',str(E368/'comparisons')]+extra,capture_output=True,text=True)
    (E368/(label+'.log')).write_text(p.stdout+p.stderr);print(label,p.returncode);assert p.returncode==0
print('ALL_APPEARANCE',subprocess.run(['rg','-n','appearance.*auto|appearance.*none','apps/web/src','--glob','*.css'],cwd=A368/'after/atlas-source',capture_output=True,text=True).stdout[-7000:])
ui368after("await page.goto('about:blank');return {url:page.url(),online:await page.evaluate(()=>navigator.onLine)};",'after-pre-close-blank')
ps368=subprocess.run(['ps','-eo','pid=,ppid=,args='],capture_output=True,text=True).stdout
procs368=[]
for ln in ps368.splitlines():
    b=ln.strip().split(None,2)
    if len(b)==3:procs368.append({'pid':int(b[0]),'ppid':int(b[1]),'args':b[2]})
owned368={controller368after.pid,server368after.pid,xvfb368.pid}
for _ in range(8):owned368.update(x['pid'] for x in procs368 if x['ppid'] in owned368 or str(A368) in x['args'])
controller368after.stdin.write(json.dumps({'id':'after-cold-close','stop':True})+'\n');controller368after.stdin.flush();close368after=controller368after.stdout.readline();controller368after.wait(timeout=20)
os.killpg(server368after.pid,signal.SIGTERM);server368after.wait(timeout=20);xvfb368.terminate();xvfb368.wait(timeout=20)
alive368=[p for p in sorted(owned368) if Path('/proc/'+str(p)).exists()]
initialAlive368=alive368.copy()
for _ in range(30):
    if not alive368:break
    time.sleep(.1);alive368=[p for p in sorted(owned368) if Path('/proc/'+str(p)).exists()]
ports368=[]
for port in range(27060,27080):
    with socket.socket() as s:s.settimeout(.2);ports368.append({'port':port,'connectResult':s.connect_ex(('127.0.0.1',port))})
closure368={'observedAt':datetime.now(timezone.utc).isoformat(),'ownedProcesses':[x for x in procs368 if x['pid'] in owned368],'initialRemainingPids':initialAlive368,'remainingPids':alive368,'ports':ports368,'controllerExit':controller368after.returncode,'serverExit':server368after.returncode,'xvfbExit':xvfb368.returncode,'close':json.loads(close368after)}
(E368/'cold-all-stopped.json').write_text(json.dumps(closure368,indent=2));print('COLD_STOP',{'ownedCount':len(owned368),'remainingPids':alive368,'openPorts':[x['port'] for x in ports368 if x['connectResult']==0]})
checkpoint368={'stage':'all-owned-stopped-before-cold','repo':str(repo),'node':NODE,'artifact':str(A368),'docs':str(D368),'evidence':str(E368),'profile':str(A368/'after-profile'),'runtime':str(A368/'after-runtime'),'origin':'http://127.0.0.1:27061','completeBeforeCold':str(E368/'after-browser/downloads/before-cold.atlas'),'workOne':work1368,'controllerArgs':controller368after.args,'serverArgs':server368after.args,'display':':368','xvfbArgs':xvfb368.args,'originalTask':'1214cc40ec59459d9398ea927fad13c1','worker14':'af1982f53c714d3d9dbd4b45aa7d55fd'}
(A368/'checkpoint.json').write_text(json.dumps(checkpoint368,ensure_ascii=False,indent=2));print('CHECKPOINT',str(A368/'checkpoint.json'))
