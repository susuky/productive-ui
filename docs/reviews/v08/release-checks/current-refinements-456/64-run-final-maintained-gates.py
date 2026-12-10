"""Render current static case content and run the maintained source gates once."""
from pathlib import Path
import datetime,json,os,signal,socket,subprocess,time,shutil
root=Path.cwd();r=root/'docs/reviews/v08/release-checks/current-refinements-456';e=root/'evidence/v08/release-checks/current-refinements-456'
out=e/'64-final-maintained-gates.json';assert not out.exists(),'Observe the existing gate receipt.'
for name in ['49-selected-products.json','37-selected-landing.json','52-selected-public-text.json']:assert (e/name).is_file(),name
assert json.loads((e/'52-selected-public-text.json').read_text())['skillCandidate']==496
used=shutil.disk_usage(root);assert 100*(used.total-used.free)/used.total<80
steps=[];server=None;serverlog=None
record={'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'steps':steps,'fullHistoricalViewerRepeated':False}
def run(name,args,timeout=600):
    log=e/('64-'+name+'.log')
    with log.open('xb') as stream:
        p=subprocess.run(args,cwd=root,stdout=stream,stderr=subprocess.STDOUT,timeout=timeout)
    step={'name':name,'command':args,'exitCode':p.returncode,'log':log.relative_to(root).as_posix()};steps.append(step)
    assert p.returncode==0,step
try:
    with socket.socket() as sock:assert sock.connect_ex(('127.0.0.1',30120))!=0,'Port 30120 already owned.'
    serverlog=(e/'64-case-server.log').open('xb')
    server=subprocess.Popen(['python3','-m','http.server','30120','--bind','127.0.0.1','--directory','docs'],cwd=root,stdout=serverlog,stderr=subprocess.STDOUT,start_new_session=True)
    for _ in range(100):
        with socket.socket() as sock:ready=sock.connect_ex(('127.0.0.1',30120))==0
        if ready:break
        assert server.poll() is None
        time.sleep(.1)
    assert ready
    run('static-case-render',['node','scripts/render-case-index.mjs','http://127.0.0.1:30120',str(e/'64-render')],300)
    os.killpg(server.pid,signal.SIGTERM);server.wait(timeout=15)
    record['caseServer']={'pid':server.pid,'exitCode':server.returncode}
    server=None;serverlog.close();serverlog=None
    for i,file in enumerate(['docs/site.js','docs/cases/product-data.js','docs/cases/products.js','scripts/render-product-studies.mjs','skills/productive-ui/scripts/capture-design.mjs']):
        run('syntax-'+str(i),['node','--check',file],60)
    run('project-check',['python3','scripts/check.py'],600)
    checktext=(e/'64-project-check.log').read_text(errors='replace')
    record['projectCheckWarnings']=[line for line in checktext.splitlines() if 'warning' in line.lower()]
    mapping=json.loads((r/'FINAL-SKILL496-INPUT.json').read_text())
    comparisons=[]
    for row in mapping['copyFiles']:
        before=root/row['source'];after=root/row['destination']
        equal=before.read_bytes()==after.read_bytes();comparisons.append({'path':row['relativePath'],'bytes':after.stat().st_size,'equal':equal});assert equal,row['relativePath']
    record['shipping']={'candidate':496,'files':len(comparisons),'bytes':sum(x['bytes'] for x in comparisons),'allCompleteBytesEqual':all(x['equal'] for x in comparisons)}
    assert record['shipping']['files']==68 and record['shipping']['bytes']==799148
    record['passed']=True
except BaseException as error:
    record['passed']=False;record['error']=str(error)
    raise
finally:
    if server is not None:
        if server.poll() is None:os.killpg(server.pid,signal.SIGTERM)
        server.wait(timeout=15);record['caseServer']={'pid':server.pid,'exitCode':server.returncode}
    if serverlog is not None:serverlog.close()
    with socket.socket() as sock:record['port30120OpenAfter']=sock.connect_ex(('127.0.0.1',30120))==0
    record['finishedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
    out.write_text(json.dumps(record,indent=2)+'\n')
    scope=json.loads((r/'INTEGRATION-SCOPE.json').read_text())
    release_policy=json.loads((r/'PUBLIC-RELEASE456-FILES.json').read_text())
    allowed_owned=set(release_policy['files'])
    excluded_native=set(release_policy['excludedNativeArchives'])
    owned=[file for file in release_policy['files'] if (root/file).is_file()]
    scope['groups']=[g for g in scope['groups'] if g['name']!='release456-owned']
    scope['groups'].append({'name':'release456-owned','files':sorted(set(owned))})
    scope['groups']=[{**group,'files':[file for file in group['files'] if file not in excluded_native and (not (file.startswith(r.relative_to(root).as_posix()+'/') or file.startswith(e.relative_to(root).as_posix()+'/')) or file in allowed_owned)]} for group in scope['groups']]
    scope['files']=sorted({p for g in scope['groups'] for p in g['files']});scope['count']=len(scope['files'])
    (r/'INTEGRATION-SCOPE.json').write_text(json.dumps(scope,indent=2)+'\n')
    print(json.dumps({k:v for k,v in record.items() if k!='projectCheckWarnings'}),flush=True)
