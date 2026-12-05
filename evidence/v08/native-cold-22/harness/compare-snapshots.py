from pathlib import Path
import json, shutil, sys
raw=Path(sys.argv[1]); dest=Path(sys.argv[2]); originals=json.loads(Path(sys.argv[3]).read_text())
dest.mkdir(parents=True,exist_ok=True)
comparisons=[]
for p in sorted((raw/'data-snapshots').glob('*/Documents/afterlight.json')):
    name=p.parent.parent.name
    target=dest/'data'/name/'afterlight.json'; target.parent.mkdir(parents=True,exist_ok=True); shutil.copyfile(p,target)
    d=json.loads(p.read_text())
    public=str(target).split('/worktree/',1)[-1]
    for v in d.get('visits',[]):
        keys=[key for key in ('short','long','draft','offline') if v['title']==originals[key]['title']]
        if not keys:
            comparisons.append({'snapshot':name,'source':public,'type':'visit','id':v.get('id'),'recognized_original':False,'actual':v});continue
        key=keys[0];o=originals[key]
        expected={'title':o['title'],'venue':o['venue'],'note':o['body']}
        actual={k:v[k] for k in expected}
        comparisons.append({'snapshot':name,'source':public,'type':'visit','original_key':key,'id':v['id'],'expected':expected,'actual':actual,'exact':expected==actual,'saved_navigation_path':d.get('path')})
        for w in v.get('works',[]):
            wo=o.get('work',{})
            expected={'title':wo.get('title'),'artist':wo.get('artist'),'note':wo.get('medium','')+'\n\n'+wo.get('body','')}
            actual={k:w.get(k) for k in expected}
            comparisons.append({'snapshot':name,'source':public,'type':'work','original_key':key+'.work','id':w['id'],'parent_visit_id':v['id'],'parent_original_key':key,'expected':expected,'actual':actual,'exact':expected==actual,'saved_navigation_path':d.get('path')})
    for draft in d.get('drafts',[]):
        keys=[key for key in ('short','long','draft','offline') if draft.get('title')==originals[key]['title']]
        if not keys:
            comparisons.append({'snapshot':name,'source':public,'type':'draft','id':draft.get('id'),'recognized_original':False,'actual':draft});continue
        key=keys[0];o=originals[key]
        expected={'title':o['title'],'place':o['venue'],'note':o['body']}
        actual={k:draft.get(k) for k in expected}
        comparisons.append({'snapshot':name,'source':public,'type':'draft','original_key':key,'id':draft['id'],'expected':expected,'actual':actual,'exact':expected==actual,'is_new':draft.get('isNew'),'is_work':draft.get('isWork'),'focused_field':draft.get('focusedField'),'selection':draft.get('selection')})
report={'method':'Exact equality of complete original Unicode strings; work medium followed by two newlines and full work body per preregistered mapping. Read-only app Documents snapshots after native UI operations.','comparisons':comparisons}
(dest/'complete-readback.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'destination':str(dest),'comparisons':len(comparisons),'all_compared_values_exact':all(c.get('exact',False) for c in comparisons),'unrecognized':sum('exact' not in c for c in comparisons),'identities':[(c['snapshot'],c['type'],c.get('original_key'),c['id'],c.get('parent_visit_id'),c.get('exact')) for c in comparisons]},ensure_ascii=False,indent=2))
