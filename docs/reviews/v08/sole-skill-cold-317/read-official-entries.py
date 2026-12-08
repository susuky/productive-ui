from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import urllib.request,json,datetime
E=Path('evidence/v08/sole-skill-cold-317/official-sources')
chosen={
'googlechrome/modern-web-guidance':['skills/modern-web-guidance/SKILL.md'],
'google-labs-code/stitch-skills':['plugins/stitch-design/skills/generate-design/SKILL.md','plugins/stitch-build/skills/react-components/SKILL.md','plugins/stitch-utilities/skills/taste-design/SKILL.md'],
'jakubkrehel/skills':['skills/better-ui/SKILL.md','skills/build-design/SKILL.md','skills/interface-review/SKILL.md','skills/viewport-audit/SKILL.md','skills/better-motion/SKILL.md'],
'Leonxlnx/taste-skill':['skills/taste-skill/SKILL.md'],
'pbakaus/impeccable':['.agents/skills/impeccable/SKILL.md'],
'nextlevelbuilder/ui-ux-pro-max-skill':['.claude/skills/ui-ux-pro-max/SKILL.md'],
'Nutlope/hallmark':['skills/hallmark/SKILL.md'],
'cathrynlavery/diagram-design':['skills/diagram-design/SKILL.md'],
'dickwu/apple-design-skill':['SKILL.md','skills/apple-design/SKILL.md']}
def work(item):
 repo,path=item;folder=E/repo.replace('/','__');url='https://raw.githubusercontent.com/'+repo+'/main/'+path;req=urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-independent-source-review/317'})
 try:
  with urllib.request.urlopen(req,timeout=40) as r:data=r.read();resolved=r.geturl()
  local='entry__'+path.replace('/','__');(folder/local).write_bytes(data);return {'repo':repo,'path':path,'url':url,'resolved':resolved,'local':local,'bytes':len(data),'retrievedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()}
 except Exception as e:return {'repo':repo,'path':path,'url':url,'error':str(e)}
with ThreadPoolExecutor(max_workers=10) as ex:rows=list(ex.map(work,[(r,p) for r,ps in chosen.items() for p in ps]))
(E/'entry-index.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2));print(json.dumps(rows,ensure_ascii=False,indent=2))
