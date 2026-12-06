#!/usr/bin/env python3
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
out=root/'.artifacts/atlas-experience-51'
partial=out/'runtime-matched'
if partial.exists() and not (partial/'local-development-access.json').exists():
 partial.rename(out/'runtime-matched-startup-failed')
code=(root/'docs/reviews/v08/atlas-experience-51/phase1.py').read_text()
code=code.replace('/atlas-worker.py','/atlas-worker-ready.py').replace("SRC/'dist'","SRC/'apps/web/dist'")
a=code.index(" checks['build']=run");b=code.index(" checks['beforeRuntime']",a)
code=code[:a]+""" checks.update(json.loads((EVIDENCE/'phase1-results.json').read_text()))
 for key in ['error','traceback','failureView']:checks.pop(key,None)
"""+code[b:]
code=code.replace("save_json('phase1-results.json',checks)","save_json('phase1-resume-results.json',checks)").replace("snap('phase1-failure')","snap('phase1-resume-failure')")
exec(compile(code,'phase1-resume','exec'),globals())
