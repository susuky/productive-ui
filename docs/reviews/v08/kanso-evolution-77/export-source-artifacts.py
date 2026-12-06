from pathlib import Path
import json,difflib
BASE=Path('/home/nvidia/ping/productive-ui')
ART=BASE/'.artifacts/kanso-evolution-77'
EV=BASE/'evidence/v08/kanso-evolution-77'
before=ART/'source-before';after=ART/'candidate';actual=Path('/home/nvidia/ping/kanso')
def source_files(root):
 out={}
 for directory in ['src','public','shared','server','scripts','tests']:
  for p in (root/directory).rglob('*'):
   if p.is_file():out[str(p.relative_to(root))]=p
 for p in root.iterdir():
  if p.is_file() and not p.name.endswith('.tsbuildinfo'):out[p.name]=p
 return out
bf,af=source_files(before),source_files(after)
entries=[];changes=[];patch=[];texts={}
for name in sorted(set(bf)|set(af)):
 old=bf[name].read_bytes() if name in bf else None
 new=af[name].read_bytes() if name in af else None
 same=old==new
 entry={'path':name,'before_bytes':len(old) if old is not None else None,'after_bytes':len(new) if new is not None else None,'complete_bytes_equal':same}
 entries.append(entry)
 if same:continue
 assert name.startswith('src/'),name
 actual_path=actual/name
 changes.append({**entry,'original_path':str(before/name),'candidate_path':str(after/name),'actual_project_path':str(actual_path),'actual_current_bytes_equal_original':actual_path.exists() and actual_path.read_bytes()==old if old is not None else not actual_path.exists()})
 ot=old.decode('utf-8') if old is not None else ''
 nt=new.decode('utf-8') if new is not None else ''
 texts[name]={'before':ot if old is not None else None,'after':nt if new is not None else None}
 patch.extend(difflib.unified_diff(ot.splitlines(keepends=True),nt.splitlines(keepends=True),fromfile='a/'+name if old is not None else '/dev/null',tofile='b/'+name if new is not None else '/dev/null'))
manifest={'before_root':str(before),'candidate_root':str(after),'actual_baseline':str(actual),'source_before_file_count':len(bf),'source_after_file_count':len(af),'changed_file_count':len(changes),'changes':changes,'all_source_files':entries,'unchanged_server_shared_public_scripts_tests':all(e['complete_bytes_equal'] for e in entries if not e['path'].startswith('src/'))}
(EV/'frontend-source-change-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
(EV/'frontend-source-before-after.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2))
(EV/'source-after-manifest.json').write_text(json.dumps({'root':str(after),'files':[{'path':n,'bytes':p.stat().st_size} for n,p in sorted(af.items())]},ensure_ascii=False,indent=2))
(BASE/'docs/reviews/v08/kanso-evolution-77/frontend-source.patch').write_text(''.join(patch))
assert manifest['unchanged_server_shared_public_scripts_tests']
print(json.dumps({'changed_count':len(changes),'paths':[c['path'] for c in changes],'actual_concurrent_paths':[c['path'] for c in changes if not c['actual_current_bytes_equal_original']],'source_before_files':len(bf),'source_after_files':len(af),'all_other_source_bytes_equal':True},ensure_ascii=False))
