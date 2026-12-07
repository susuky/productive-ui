# Atlas185 owned runtime lifecycle. No import-time effects.
async def restart_owned_runtime(name, dist):
    child, stream, port = runtime_children[name]
    assert port in range(24360, 24364) and child.poll() is not None and not port_open(port)
    base=W/('runtime-'+name)
    auth=json.loads((base/'access-private.json').read_text())
    env={k:v for k,v in os.environ.items() if not any(x in k for x in ['DATABASE','DB_PATH','LOCAL_DB','MEDIA_DIR','BACKUP_DIR','EXPORT_DIR','APP_ORIGIN','DEV_AUTH','SESSION_SECRET'])}
    env.update(HOST='127.0.0.1',PORT=str(port),APP_ORIGIN=f'http://127.0.0.1:{port}',LOCAL_DEV_AUTH_ENABLED='true',DEV_AUTH_SECRET=auth['accessCode'],SESSION_SECRET=auth['sessionSecret'],LOCAL_DB=str(base/'atlas.sqlite'),MEDIA_DIR=str(base/'media'),BACKUP_DIR=str(base/'backups'),EXPORT_DIR=str(base/'exports'),LOCAL_WEB_DIR=str(dist),CODEX_ENABLED='false')
    output=(base/'runtime.log').open('a')
    process=subprocess.Popen(['node','--experimental-transform-types','scripts/local-server.ts'],cwd=A,env=env,stdout=output,stderr=subprocess.STDOUT)
    runtime_children[name]=(process,output,port)
    for _ in range(150):
        if port_open(port):break
        if process.poll() is not None:raise RuntimeError('Owned runtime restart failed')
        await asyncio.sleep(.1)
    assert port_open(port)
    print('OWN RUNTIME RESTART',name,process.pid,port,str(dist))

def browser_process_tree():
    rows=[line.strip().split(None,2) for line in subprocess.check_output(['ps','-eo','pid,ppid,args'],text=True).splitlines()[1:]]
    roots={int(p[0]) for p in rows if len(p)==3 and str(W/'profile-') in p[2] and '--user-data-dir=' in p[2]}
    owned=set(roots)
    while True:
        added={int(p[0]) for p in rows if len(p)==3 and int(p[1]) in owned}-owned
        if not added:break
        owned|=added
    return [{'pid':int(p[0]),'ppid':int(p[1]),'command':p[2]} for p in rows if len(p)==3 and int(p[0]) in owned]

async def close_owned_for_cold(name):
    before_processes=browser_process_tree()
    runtime_before=[{'name':n,'pid':p.pid,'port':port,'running':p.poll() is None} for n,(p,stream,port) in runtime_children.items()]
    for n,context in list(browser_contexts.items()):
        try:await context.close()
        except Exception as error:print('ALREADY CLOSED CONTEXT',n,type(error).__name__)
    for n,(process,stream,port) in runtime_children.items():
        if process.poll() is None:
            process.terminate()
            await asyncio.to_thread(process.wait,15)
            stream.flush()
            print('OWN RUNTIME STOP',n,process.pid,process.returncode)
    remaining_pids={int(s) for s in subprocess.check_output(['ps','-e','-o','pid='],text=True).split()}
    surviving=[r for r in before_processes if r['pid'] in remaining_pids]
    proof={'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'browserProcessesBefore':before_processes,'browserProcessesAfter':browser_process_tree(),'survivingBrowserPids':surviving,'ownedRuntimesBefore':runtime_before,'portsAfter':{str(p):port_open(p) for p in range(24360,24364)},'shared19544Listening':port_open(19544),'untouched176Ports':{str(p):port_open(p) for p in range(24390,24394)},'df':dfcheck()}
    (E/(name+'.json')).write_text(json.dumps(proof,indent=2))
    assert not proof['browserProcessesAfter'] and not surviving and not any(proof['portsAfter'].values())
    print('WHOLE OWNED CHROME AND RUNTIMES CLOSED',name,len(before_processes),proof['portsAfter'],proof['df']['reported_usage_percent'])
