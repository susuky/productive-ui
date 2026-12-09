from pathlib import Path
import json, shutil, subprocess, difflib
root=Path('/home/nvidia/ping/productive-ui')
doc=root/'docs/reviews/v08/release-checks/skill-integration-355'
ev=root/'evidence/v08/release-checks/skill-integration-355'
doc.mkdir(parents=True,exist_ok=True);ev.mkdir(parents=True,exist_ok=True)
before=root/'.artifacts/novice-refinement-351/productive-ui-342'
after=root/'docs/reviews/v08/skill-evolution-352/after'
shipping=root/'skills/productive-ui'
paths=['scripts/capture-design.mjs','scripts/design-catalog.py','data/design-catalog.json','assets/production.mjs','references/motion.md','references/brand-production.md','references/platforms.md','references/stitch-workflow.md','references/screen-outputs.md']
oldFiles={p.relative_to(before).as_posix():p for p in before.rglob('*') if p.is_file()}
newFiles={p.relative_to(after).as_posix():p for p in after.rglob('*') if p.is_file()}
assert set(oldFiles)==set(newFiles) and len(newFiles)==60
actual=[p for p in sorted(oldFiles) if oldFiles[p].read_bytes()!=newFiles[p].read_bytes()]
assert sorted(paths)==actual,actual
assert not (doc/'integration.json').exists(),'Integration already recorded'
assert all((shipping/p).read_bytes()==oldFiles[p].read_bytes() for p in oldFiles),'Shipping changed since342'
gitDiff=subprocess.run(['git','diff','--','skills/productive-ui','scripts/check.py'],cwd=root,capture_output=True,text=True,check=True).stdout
assert not gitDiff,'Pre-existing shipping/check edits require inspection'
diff=[]
for name in paths:
    target=shipping/name
    archive=doc/'source-before'/name;archive.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(target,archive)
    diff.extend(difflib.unified_diff(target.read_text().splitlines(True),newFiles[name].read_text().splitlines(True),fromfile='before/'+name,tofile='after/'+name))
    shutil.copy2(newFiles[name],target)
check=root/'scripts/check.py'
old=check.read_text()
needle='"docs/reviews/v08/ordinary-final-cold-13/references/alternatives/")) or frozen_home_source:'
replacement='"docs/reviews/v08/ordinary-final-cold-13/references/alternatives/",\n                                "docs/reviews/v08/novice-product-cold-345/phase2/official-sources/")) or frozen_home_source:'
assert old.count(needle)==1
(doc/'check-source-before.py').write_text(old)
check.write_text(old.replace(needle,replacement,1))
(doc/'source-changes.patch').write_text(''.join(diff))
result={'sourcePackage':'docs/reviews/v08/skill-evolution-352/after','files':60,'changedPaths':paths,'allShippingBytesEqualFrozen352':all((shipping/p).read_bytes()==newFiles[p].read_bytes() for p in newFiles),'archivedLinkScope':'Only frozen third-party official-source snapshots in novice-product-cold-345/phase2/official-sources. Report broken links without changing captured originals. All maintained links remain fatal.','reviewStatus':'Fresh independent352 adoption assessments pending; no inherited342 scores.'}
(doc/'integration.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
