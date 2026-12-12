#!/usr/bin/env python3
from pathlib import Path
import io,json,os,subprocess,sys,tarfile
here=Path(__file__).resolve().parent
repo=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],cwd=here,text=True).strip())
out=Path(sys.argv[1]).resolve();out.mkdir(parents=True,exist_ok=False)
revision=json.loads((here/'revision.json').read_text())['revision']
data=subprocess.check_output(['git','archive',revision,'docs/apps/mend','docs/assets/fonts'],cwd=repo)
with tarfile.open(fileobj=io.BytesIO(data)) as archive:archive.extractall(out/'site',filter='data')
subprocess.run(['node',str(here/'mend-narrow.mjs')],cwd=out/'site',env={**os.environ,'WORK_PRODUCTS_OUTPUT_DIR':str(out/'results')},check=True)
print(out)
