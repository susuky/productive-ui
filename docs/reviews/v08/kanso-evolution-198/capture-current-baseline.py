#!/usr/bin/env python3
"""Freeze a thin current frontend baseline; actual Kanso stays read-only."""
def run():
    from pathlib import Path
    import json,datetime,shutil,os,subprocess
    R=Path('/home/nvidia/ping/productive-ui');K=Path('/home/nvidia/ping/kanso')
    E=R/'evidence/v08/kanso-evolution-198';W=R/'.artifacts/kanso-evolution-198'
    baseline=W/'source-baseline';dist=W/'dist-baseline';assert not baseline.exists() and not dist.exists()
    prior=json.loads((E/'current-source-inventory.json').read_text())
    disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[-1].split()[4].strip('%'))<80
    for name,body in prior['instructionAndBuildEntryContents'].items():assert (K/name).read_text()==body,name
    source_bytes=sum(p.stat().st_size for p in (K/'src').rglob('*') if p.is_file())
    assert source_bytes<25000000,source_bytes
    baseline.mkdir();shutil.copytree(K/'src',baseline/'src',symlinks=True)
    copied=[]
    for name in ['AGENTS.md','package.json','package-lock.json','tsconfig.json','vite.config.ts','index.html']:
        shutil.copyfile(K/name,baseline/name);copied.append(name)
    scripts=baseline/'scripts';scripts.mkdir()
    for name in ['excalidraw-locale.mjs','excalidraw-history.mjs','excalidraw-keyboard.mjs']:
        shutil.copyfile(K/'scripts'/name,scripts/name);copied.append('scripts/'+name)
    # Small shared source is copied, while dependencies and immutable public assets are shared.
    if (K/'shared').is_dir():shutil.copytree(K/'shared',baseline/'shared',symlinks=True)
    (baseline/'node_modules').symlink_to(K/'node_modules',target_is_directory=True)
    (baseline/'public').symlink_to(K/'public',target_is_directory=True)
    dist.mkdir();dist_files=[]
    for path in sorted((K/'dist').rglob('*')):
        if not path.is_file():continue
        relative=path.relative_to(K/'dist');target=dist/relative;target.parent.mkdir(parents=True,exist_ok=True)
        os.link(path,target)
        dist_files.append({'path':str(relative),'bytes':path.stat().st_size,'hardlinkedFromCurrentDist':True})
    inspections={}
    for name in ['server/index.mjs','server/app.mjs','server/config.mjs','src/lib/collab.ts','src/lib/captureDraft.ts','src/lib/durableDraftStore.ts','src/lib/offlineWorkspace.ts','src/lib/localNotes.ts','src/lib/noteAttachment.ts','src/components/SaveStatus.tsx','src/components/ReferenceBlocks.tsx','src/components/FileAttachment.tsx','src/components/CommandPalette.tsx']:
        path=K/name
        if not path.is_file():continue
        target=E/'current-source-inspection'/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(path.read_bytes())
        inspections[name]={'bytes':path.stat().st_size,'evidence':str(target.relative_to(R))}
    nested_agents={}
    for dirname in ['src','server','scripts','shared']:
        root=K/dirname
        if root.is_dir():
            for path in root.rglob('AGENTS.md'):nested_agents[str(path.relative_to(K))]=path.read_text()
    server_files=subprocess.run(['rg','--files','server','shared','scripts','-g','!**/.env*','-g','!**/node_modules/**'],cwd=K,text=True,capture_output=True)
    assert server_files.returncode in [0,1],server_files.stderr
    searches={}
    for name,pattern,paths in [
        ('native_editor','pageLink|createReactBlockSpec|blockSpecs|defaultBlock|empty.*paragraph',['src/components/BlockEditor.tsx','src/components/ReferenceBlocks.tsx']),
        ('capture_flow','captureDraft|Capture|quickCapture|連線後即可儲存附件|同步失敗',['src/App.tsx','src/lib/collab.ts','src/components/SaveStatus.tsx']),
        ('runtime_entry','process.env|DATA_DIR|dataDir|distDir|app.listen|listen\\(|createApp|export ',['server/index.mjs']),
    ]:
        present=[p for p in paths if (K/p).is_file()]
        result=subprocess.run(['rg','-n',pattern,*present],cwd=K,text=True,capture_output=True)
        assert result.returncode in [0,1],result.stderr;searches[name]=result.stdout
    result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourceBaseline':str(baseline.relative_to(R)),'distBaseline':str(dist.relative_to(R)),'sourceBytes':source_bytes,'copiedBuildEntries':copied,'dependencyTarget':str(K/'node_modules'),'publicAssetTarget':str(K/'public'),'currentDistFiles':dist_files,'readOnlyInspectionFiles':inspections,'nestedInstructions':nested_agents,'runtimeSourcePaths':server_files.stdout.splitlines(),'focusedSourceSearches':searches,'actualSourceUnchangedDuringCapture':True,'df':disk}
    (E/'current-baseline-capture.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'sourceBaseline':str(baseline),'sourceBytes':source_bytes,'distFiles':len(dist_files),'inspectionFiles':len(inspections),'actualMutation':False},ensure_ascii=False))
    return result
if __name__=='__main__':run()
