#!/usr/bin/env python3
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
out=root/'.artifacts/atlas-experience-51'
partial=out/'runtime-entry'
if partial.exists() and not (partial/'local-development-access.json').exists():
 partial.rename(out/'runtime-entry-startup-failed')
code=(root/'docs/reviews/v08/atlas-experience-51/phase2.py').read_text()
code=code.replace('/atlas-worker.py','/atlas-worker-ready.py').replace("SRC/'dist'","SRC/'apps/web/dist'")
code=code.replace("save_json('phase2-results.json',checks)","save_json('phase2-resume-results.json',checks)").replace("snap('phase2-failure')","snap('phase2-resume-failure')")
exec(compile(code,'phase2-resume','exec'),globals())
