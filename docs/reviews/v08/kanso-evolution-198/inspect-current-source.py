#!/usr/bin/env python3
"""Read only the current Kanso frontend entry points; write inventory only inside task198."""
def run():
    from pathlib import Path
    import json,datetime,subprocess,socket
    R=Path('/home/nvidia/ping/productive-ui');K=Path('/home/nvidia/ping/kanso')
    D=R/'docs/reviews/v08/kanso-evolution-198';E=R/'evidence/v08/kanso-evolution-198';W=R/'.artifacts/kanso-evolution-198'
    for p in [D,E,W]:p.mkdir(parents=True,exist_ok=True)
    target=E/'current-source-inventory.json';assert not target.exists()
    disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[-1].split()[4].strip('%'))<80,disk
    def port(n):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',n))==0
    ports={str(n):port(n) for n in [24430,24431,24432,24433,19544]}
    assert not any(ports[str(n)] for n in [24430,24431,24432,24433]) and ports['19544']
    def listing(path):
        return [{'name':p.name,'kind':'symlink' if p.is_symlink() else 'directory' if p.is_dir() else 'file','bytes':p.stat().st_size if p.is_file() else None} for p in sorted(path.iterdir()) if p.name not in ['.git','node_modules'] and not p.name.startswith('.env')]
    tree={'.':listing(K)}
    for relative in ['src','frontend','frontend/src','client','client/src','web','web/src','apps','packages','public','dist']:
        path=K/relative
        if path.is_dir():tree[relative]=listing(path)
    contents={}
    for relative in ['AGENTS.md','package.json','vite.config.ts','vite.config.js','tsconfig.json','index.html','dist/index.html','frontend/package.json','frontend/AGENTS.md','web/package.json','web/AGENTS.md','src/AGENTS.md']:
        path=K/relative
        if path.is_file():
            assert path.stat().st_size<300000,relative
            contents[relative]=path.read_text()
    files=[]
    source_roots=[relative for relative in ['src','frontend/src','client/src','web/src','apps','packages'] if (K/relative).is_dir()]
    if source_roots:
        result=subprocess.run(['rg','--files','-g','!node_modules/**','-g','!**/node_modules/**','-g','!**/dist/**','-g','!**/.env*',*source_roots],cwd=K,text=True,capture_output=True)
        assert result.returncode in [0,1],result.stderr
        files=result.stdout.splitlines()
    result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'actualRoot':str(K),'readOnlyActualSource':True,'tree':tree,'instructionAndBuildEntryContents':contents,'sourceFilePaths':files,'ports':ports,'df':disk}
    target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'inventory':str(target.relative_to(R)),'sourceFileCount':len(files),'ports':ports,'df':disk},ensure_ascii=False))
    return result
if __name__=='__main__':run()
