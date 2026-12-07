import shutil,difflib
products=[('stillwork',Path('docs/studies/stillwork/refinement-52/demo'),Path('docs/studies/stillwork/refinement-51/demo')),('bookshop',Path('docs/studies/plain-brief-bookshop/refinement-15'),Path('docs/studies/plain-brief-bookshop/refinement-14'))]
manifest=[];patch=[]
for kind,source,baseline in products:
 target=E/'source-after'/kind;shutil.copytree(source,target)
 for file in sorted(source.rglob('*')):
  if not file.is_file():continue
  rel=file.relative_to(source);before=E/'source-before'/kind/rel;old=before.read_bytes() if before.exists() else b'';new=file.read_bytes()
  manifest.append({'product':kind,'baseline':str(baseline/rel),'source':str(file),'preimage':str(before),'postimage':str(target/rel),'beforeBytes':len(old),'afterBytes':len(new),'changed':old!=new})
  if old!=new:patch+=list(difflib.unified_diff(old.decode().splitlines(True),new.decode().splitlines(True),fromfile=str(baseline/rel),tofile=str(file)))
dump('source-manifest.json',{'task':'ordinary-evolution-183','sources':manifest,'frozenAt':datetime.now(timezone.utc).isoformat()})
(D/'changes.patch').write_text(''.join(patch))
for label,current,original in [('sw',E/'native/sw-a.json',Path('evidence/v08/ordinary-cold-180/sw-export-a.json')),('bk',E/'native/bk-a.json',Path('evidence/v08/ordinary-cold-180/bk-export-a2.json'))]:
 diff=differences(json.loads(original.read_text()),json.loads(current.read_text()))
 dump('raw/'+label+'-180-to-media-all-differences.json',diff)
 log(label+'-180-difference-paths',[d['path'] for d in diff])
for name in ['sw-a','bk-a','sw-b','bk-b','sw-final-pre-cold','bk-final-pre-cold','sw-final-reexport','bk-final-reexport']:
 result=audit_media(E/'native'/(name+'.json'),name+'-complete')
 assert result['allOriginalBytesEqual'] and result['allMetadataEqual']
log('source-frozen',{'changed':[r['source'] for r in manifest if r['changed']],'patchBytes':(D/'changes.patch').stat().st_size})
log('abrupt-status',{'exit':abp.poll(),'tail':(E/'final-abrupt/outer.log').read_text()[-2500:]})
for name in ['native-first-save.py','native-full-workload.py']:
 log('replay-header-'+name,(D/name).read_text()[:2500])
