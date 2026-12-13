#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
out="replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$out"
cp -- common.cjs visuals.cjs interactions.cjs work.cjs reopen.cjs revisit.cjs receive-fix.cjs audit-tools.cjs sizes.cjs workflow.cjs continue.cjs outputs.cjs preview-edit.cjs layouts.cjs settings.cjs alternate.cjs camera.cjs check-view.cjs summarize.cjs display.sh "$out/"
cd "$out"
python3 - <<'PY'
from pathlib import Path
p=Path('common.cjs')
p.write_text(p.read_text().replace("path.resolve('../..')","path.resolve('../../..')").replace("'../../review.json'","'../../../review.json'").replace("'../../comparison.json'","'../../../comparison.json'").replace("'../../original/exhibit.dot'","'../../../original/exhibit.dot'"))
p=Path('visuals.cjs')
p.write_text(p.read_text().replace("fs.existsSync('visual-first.json')","fs.existsSync('../visual-first.json')"))
p=Path('workflow.cjs')
p.write_text(p.read_text().replace("const click=u.btn(/^Copy review/i).last()","const click=alias==='Q27'?z.role('dialog').getByRole('button',{name:/Copy review/i}):u.btn(/^Copy review/i).last()"))
PY
echo "Review replay: $out"
if [[ "${1:-}" == "sample" ]];then
 node -e "const {boot,sizes}=require('./common.cjs');const {edit}=require('./visuals.cjs');boot(async open=>{const x=await open('Q12',sizes[4]);if(!await edit(x))process.exitCode=1;await x.ctx.close()})"
 exit
fi
node visuals.cjs 2>&1 | tee capture.log
bash display.sh
node reopen.cjs 2>&1 | tee reopen.log
node revisit.cjs 2>&1 | tee revisit.log
node sizes.cjs 2>&1 | tee matrix.log
node workflow.cjs 2>&1 | tee workflow.log
node outputs.cjs 2>&1 | tee outputs.log
node preview-edit.cjs original/product Q12 Q27 Q22 Q32 2>&1 | tee editor.log
node layouts.cjs original/product Q12 Q27 Q22 Q32 2>&1 | tee layouts.log
node settings.cjs 2>&1 | tee settings.log
node alternate.cjs Q22 2>&1 | tee alternate.log
node camera.cjs Q12 2>&1 | tee camera.log
node check-view.cjs 2>&1 | tee check-view.log
node summarize.cjs 2>&1 | tee observations.log
