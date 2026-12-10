"""Operate only explicitly queued new case views in headed Chrome on owned X456."""
from pathlib import Path
import os,json,socket,subprocess,time,datetime,signal,shutil,sys
root=Path.cwd(); e=root/'evidence/v08/release-checks/current-refinements-456'
tag=sys.argv[1] if len(sys.argv)>1 else '38'
assert tag.isdigit()
queue=sys.argv[2] if len(sys.argv)>2 else 'docs/reviews/v08/release-checks/current-refinements-456/TARGETED-VIEWS-THROUGH-471.json'
assert not (e/(tag+'-targeted-viewer-run.json')).exists()
for port in range(30120,30140):
    with socket.socket() as s:assert s.connect_ex(('127.0.0.1',port))!=0,port
assert not Path('/tmp/.X11-unix/X456').exists()
usage=shutil.disk_usage(root); assert 100*(usage.total-usage.free)/usage.total<80
subprocess.run(['python3','docs/reviews/v08/release-checks/current-refinements-456/25-refresh-scoped-pages.py',tag],cwd=root,check=True)
children=[]; logs=[]; record={'startedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'display':':456','port':30120,'queue':queue,'diskUsedPercentBefore':100*(usage.total-usage.free)/usage.total,'closedResources':[]}; code=1
try:
    for name,command in [
        ('display',['Xvfb',':456','-screen','0','1600x1200x24','-nolisten','tcp']),
        ('server',['python3','-m','http.server','30120','--bind','127.0.0.1','--directory',str(root/'.artifacts/current-refinements-456/built-site')])
    ]:
        log=(e/(tag+'-'+name+'.log')).open('xb');logs.append(log)
        child=subprocess.Popen(command,cwd=root,stdout=log,stderr=subprocess.STDOUT,start_new_session=True);children.append((name,child))
    for _ in range(100):
        with socket.socket() as s:ready=s.connect_ex(('127.0.0.1',30120))==0
        if ready and Path('/tmp/.X11-unix/X456').exists():break
        assert all(child.poll() is None for _,child in children)
        time.sleep(.1)
    assert ready and Path('/tmp/.X11-unix/X456').exists()
    started=time.monotonic()
    with (e/(tag+'-targeted-viewer-browser.log')).open('xb') as log:
        result=subprocess.run(['node','docs/reviews/v08/release-checks/current-refinements-456/38-check-targeted-views.mjs',queue,tag],cwd=root,stdout=log,stderr=subprocess.STDOUT,timeout=360)
    code=result.returncode;record.update({'exitCode':code,'milliseconds':round((time.monotonic()-started)*1000)})
finally:
    for name,child in reversed(children):
        if child.poll() is None:os.killpg(child.pid,signal.SIGTERM)
        child.wait(timeout=15);record['closedResources'].append({'name':name,'pid':child.pid,'exitCode':child.returncode})
    for log in logs:log.close()
    record['finishedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
    record['displaySocketExistsAfter']=Path('/tmp/.X11-unix/X456').exists()
    with socket.socket() as s:record['serverPortOpenAfter']=s.connect_ex(('127.0.0.1',30120))==0
    (e/(tag+'-targeted-viewer-run.json')).write_text(json.dumps(record,indent=2)+'\n')
    print(json.dumps(record),flush=True)
raise SystemExit(code)
