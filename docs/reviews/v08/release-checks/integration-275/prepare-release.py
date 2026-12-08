from pathlib import Path
import ast, json
repo=Path('/home/nvidia/ping/productive-ui')
D273=repo/'docs/reviews/v08/release-checks/integration-273'
E273=repo/'evidence/v08/release-checks/integration-273'
D275=repo/'docs/reviews/v08/release-checks/integration-275'
E275=repo/'evidence/v08/release-checks/integration-275'
p=D275/'verify-public.py'
assert not p.exists()
s=(D273/'verify-public.py').read_text().replace('integration-273/public-release','integration-275/public-release').replace('Scoped273 public files','Scoped275 public files')
extra="""
for directory in ['docs/reviews/v08/capability-refinement-272','docs/reviews/v08/ordinary-refinement-276','docs/reviews/v08/ordinary-refinement-277','docs/reviews/v08/skill-refinement-283','docs/reviews/v08/release-checks/integration-275/cache-upgrade']:
    paths=subprocess.check_output(['git','ls-tree','-r','--name-only',REVISION,'--',directory],cwd=ROOT,text=True).splitlines()
    entries.extend(path for path in paths if path.endswith(('.png','.jpg','.webp','.zip','.patch','.svg','.pdf')) or path in [directory+'/index.html',directory+'/comparison.html',directory+'/HANDOFF.md',directory+'/source-map.json'] or '/source-audit/' in path or '/exports/' in path)
entries += ['docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md','docs/reviews/v08/ordinary-cold-271/PRODUCT-VERDICT.md','docs/reviews/v08/novice-cold-270/product-verdict.md','docs/reviews/v08/novice-cold-274/product-verdict.md','docs/reviews/v08/novice-cold-274/skill-adoption-review.md','docs/reviews/v08/release-checks/integration-273/PUBLISHED.md','docs/reviews/v08/release-checks/integration-275/RESULTS.md']
"""
assert s.count('entries=list(dict.fromkeys(entries))')==1
s=s.replace('entries=list(dict.fromkeys(entries))',extra+'\nentries=list(dict.fromkeys(entries))')
ast.parse(s)
p.write_text(s)
pubScopes275=['actual-cold-264','novice-cold-270','ordinary-cold-271','capability-refinement-272','novice-cold-274','ordinary-refinement-276','ordinary-refinement-277','skill-refinement-283']
releasePaths275=[]
releaseExcluded275=[]
for name in pubScopes275:
    for base in ['docs/reviews/v08','evidence/v08']:
        d=repo/base/name
        if base.startswith('docs') or name in ['novice-cold-270','ordinary-cold-271','ordinary-refinement-276','skill-refinement-283']:
            releasePaths275.append(str(d.relative_to(repo)))
            continue
        for q in sorted(d.rglob('*')):
            if not q.is_file():continue
            rel=q.relative_to(d)
            excluded=('private' in rel.parts or q.suffix in ['.sqlite','.db']) or (name=='actual-cold-264' and q.suffix=='.zip') or (name=='capability-refinement-272' and rel.parts[0]=='sources') or (name=='novice-cold-274' and rel.parts[0]=='official-sources' and q.name not in ['retrieval-manifest.json','read-log.jsonl']) or (name=='ordinary-refinement-277' and q.name=='downloads.html')
            (releaseExcluded275 if excluded else releasePaths275).append(str(q.relative_to(repo)))
releasePaths275 += [str(D275.relative_to(repo)),str(E275.relative_to(repo)),'docs/reviews/v08/release-checks/integration-273/PUBLISHED.md']
for n in ['ci-observation-1.json','ci-observation-2.json','public-release']:
    p=E273/n
    if p.exists():releasePaths275.append(str(p.relative_to(repo)))
releasePaths275+=json.loads((E275/'integration276.json').read_text())['targets']+json.loads((E275/'integration277.json').read_text())['targets']
releasePaths275 += ['skills/productive-ui/'+x for x in json.loads((E275/'integration272.json').read_text())['changedPaths']]+json.loads((E275/'integration283.json').read_text())['targets']+['skills/productive-ui/references/frontend-engineering.md']
releasePaths275 += ['README.md','README.zh-TW.md','docs/evidence/index.html','docs/reviews/v08/README.md','docs/llms.txt']
releasePaths275=list(dict.fromkeys(releasePaths275))
(E275/'release-scope.json').write_text(json.dumps({'paths':releasePaths275,'retainedLocally':releaseExcluded275,'scope':'Closed synthetic candidate evidence and original verdicts. Raw browser traces, third-party source snapshots and internal browser downloads markup remain locally retained; their failures, source URL ledger and native business outputs are published. Active278/279/281 and formal apps excluded.'},indent=2)+'\n')
print('RELEASEPATHS',len(releasePaths275),'retainedLocal',len(releaseExcluded275))
print('MISSING',[p for p in releasePaths275 if not (repo/p).exists()])
