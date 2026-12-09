from pathlib import Path
import os,json,subprocess,importlib.util,concurrent.futures
from datetime import datetime,timezone
root=Path(__file__).resolve().parent
repo=root.parents[3]; ev=repo/'evidence/v08/skill-evolution-352'; private=repo/'.artifacts/skill-evolution-352'
sources=private/'official';sources.mkdir(exist_ok=True)
spec=importlib.util.spec_from_file_location('catalog352',root/'after/scripts/design-catalog.py')
catalog=importlib.util.module_from_spec(spec);spec.loader.exec_module(catalog)
urls=[
 ('jakub-motion','https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/better-motion/SKILL.md'),
 ('jakub-transitions','https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/better-motion/transitions.md'),
 ('jakub-slow-motion','https://raw.githubusercontent.com/jakubkrehel/skills/main/skills/better-motion/slow-motion.md'),
 ('jakub-license','https://raw.githubusercontent.com/jakubkrehel/skills/main/LICENSE'),
 ('taste-production','https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/SKILL.md'),
 ('taste-license','https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/LICENSE'),
 ('winui-accessibility','https://learn.microsoft.com/en-us/windows/apps/design/accessibility/accessibility'),
 ('winui-keyboard','https://learn.microsoft.com/en-us/windows/apps/develop/input/keyboard-interactions'),
 ('winui-dialogs','https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/dialogs-and-flyouts/dialogs'),
 ('winui-navigation','https://learn.microsoft.com/en-us/windows/apps/develop/ui/navigation/navigation-history-and-backwards-navigation')
]
def fetch(pair):
    name,url=pair
    try:
        body=catalog.fetch_material_source(url)
        output=sources/(name+('.html' if 'learn.microsoft' in url else '.md'))
        output.write_bytes(body)
        return {'name':name,'url':url,'bytes':len(body),'local':str(output.relative_to(repo)),
                'retrievedAt':datetime.now(timezone.utc).isoformat(),'status':'acquired'}
    except Exception as e:return {'name':name,'url':url,'status':'failed','error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool: results=list(pool.map(fetch,urls))
(ev/'official-acquisition.json').write_text(json.dumps(results,indent=2)+'\n')
cmd=['python3','-B',str(root/'after/scripts/design-catalog.py'),'theme','--id','almanac','--out',str(root/'materials/almanac')]
r=subprocess.run(cmd,capture_output=True,text=True,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'})
(ev/'hallmark-acquisition.json').write_text(json.dumps({'argv':cmd,'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr},indent=2)+'\n')
print(json.dumps(results,indent=2));print('Hallmark',r.returncode)
