import json,shutil,subprocess,os
from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/skill-refinement-283';E=R/'evidence/v08/skill-refinement-283';W=R/'.artifacts/skill-refinement-283'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True);W.mkdir(parents=True,exist_ok=True)
base=R/'docs/reviews/v08/release-checks/integration-275/candidate-skill'
for name in ['before-skill','candidate-skill']:
 assert not (D/name).exists()
 shutil.copytree(base,D/name,copy_function=shutil.copyfile)
shutil.copyfile(R/'.artifacts/novice-cold-274/skill-material/intent.json',D/'intent.json')
p=D/'candidate-skill/assets/production.css';s=p.read_text();marker='/* Reflow values beside the record\'s full reading width when text grows. */';assert s.count(marker)==1
s=s[:s.index(marker)]+"""/* Let the complete record keep its reading width before moving its value alongside it. */
.pui-preview .pui-record {
  display: flex; flex-wrap: wrap; align-items: flex-start;
}
.pui-preview .pui-record-main {
  flex: 1 1 28ch; min-inline-size: 0;
}
.pui-preview .pui-record-side {
  flex: 0 1 auto; min-inline-size: 0; max-inline-size: 100%;
  margin-inline-start: auto;
}
.pui-preview .pui-record-value,
.pui-preview .pui-record-side .pui-badge {
  max-inline-size: 100%; white-space: normal; overflow-wrap: anywhere;
}
"""
p.write_text(s)
p=D/'candidate-skill/scripts/material-system.py';s=p.read_text()
old='    return """<!doctype html>'
new='    motion_source = (Path(__file__).resolve().parents[1] / "assets" / "production.mjs").read_text(encoding="utf-8").replace("</script", "<" + chr(92) + "/script")\n'+old
assert s.count(old)==1;s=s.replace(old,new,1)
old="import {{ animateArrival }} from './production.mjs';";assert s.count(old)==1;s=s.replace(old,'{motion_source}')
old='""".format(language=esc(intent["language"]), name=esc(intent["name"]),';new='""".format(motion_source=motion_source, language=esc(intent["language"]), name=esc(intent["name"]),';assert s.count(old)==1;s=s.replace(old,new)
p.write_text(s)
env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'};commands=[]
for phase in ['before','after']:
 package=D/('before-skill' if phase=='before' else 'candidate-skill')
 command=['/home/nvidia/ping/markword/.venv/bin/python',str(package/'scripts/design-catalog.py'),'materialize','--style','field-notes','--intent',str(D/'intent.json'),'--out',str(D/phase)]
 done=subprocess.run(command,cwd=R,env=env,capture_output=True,text=True)
 commands.append({'phase':phase,'command':command,'exit':done.returncode,'stdout':done.stdout,'stderr':done.stderr})
 (E/'materialize-results.json').write_text(json.dumps(commands,indent=2)+'\n')
 assert done.returncode==0,done.stderr
 print(phase,done.stdout)
print('Skill283 two changed files; original275 candidate and original274 probe untouched')
