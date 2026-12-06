from pathlib import Path
import json,subprocess,base64,concurrent.futures
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-86/upstream-notices'
E.mkdir(parents=True,exist_ok=True)
repos=['googlechrome/modern-web-guidance','google-labs-code/stitch-skills','jakubkrehel/skills','Leonxlnx/taste-skill','pbakaus/impeccable','nextlevelbuilder/ui-ux-pro-max-skill','Nutlope/hallmark','cathrynlavery/diagram-design','dickwu/apple-design-skill']
def get(repo):
 proc=subprocess.run(['gh','api','repos/'+repo+'/license'],capture_output=True,text=True,timeout=30)
 if proc.returncode:
  return {'repo':repo,'exit':proc.returncode,'error':proc.stderr.strip(),'publishUpstreamCopy':False}
 value=json.loads(proc.stdout)
 name=repo.replace('/','--')+'--'+value['name']
 text=base64.b64decode(value['content']).decode()
 (E/name).write_text(text)
 return {'repo':repo,'spdx':value['license']['spdx_id'],'source':value['html_url'],'file':name,'exit':0,'publishUpstreamCopy':value['license']['spdx_id'] in ['MIT','Apache-2.0','BSD-3-Clause','BSD-2-Clause','CC0-1.0','Unlicense']}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:rows=list(pool.map(get,repos))
(E/'index.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(rows,ensure_ascii=False))
