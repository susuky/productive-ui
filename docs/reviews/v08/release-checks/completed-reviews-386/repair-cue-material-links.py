from pathlib import Path
import json
R=Path('/home/nvidia/ping/productive-ui')
rel='docs/reviews/v08/skill-cold-380/before/materials/UPSTREAM-START.md'
p=R/rel
before=p.read_text()
assert '[source](source/)' in before
assert '[../new-work-inputs.json](../new-work-inputs.json)' in before
assert (p.parent/'../source').resolve().is_dir()
assert (p.parent/'new-work-inputs.json').is_file()
saved=R/'evidence/v08/release-checks/completed-reviews-386/source-before'/rel
assert not saved.exists()
saved.parent.mkdir(parents=True,exist_ok=True)
saved.write_text(before)
after=before.replace('[source](source/)','[source](../source/)').replace('[../new-work-inputs.json](../new-work-inputs.json)','[new-work-inputs.json](new-work-inputs.json)')
p.write_text(after)
out=R/'evidence/v08/release-checks/completed-reviews-386/cue-material-link-repair.json'
out.write_text(json.dumps({'path':rel,'changedLinks':[{'before':'source/','after':'../source/'},{'before':'../new-work-inputs.json','after':'new-work-inputs.json'}],'originalGuide':str(saved.relative_to(R)),'candidateApplicationFilesChanged':False,'nativeFilesChanged':False},indent=2)+'\n')
print('CUE_MATERIAL_LINKS_REPAIRED',rel)
