#!/usr/bin/env python3
"""從 review/ 重播 MEND。每次輸出至新目錄，保留原始輸出。"""
from pathlib import Path
import argparse, json, shutil, subprocess, sys, tempfile
root=Path(__file__).resolve().parent
scripts=['start','probe','format','discovery','dual','notes','handoff','input','touch','mobile','more','timing']
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--case',nargs='+',choices=scripts,help='選擇單項，會先產生原版下載作為比對基準')
parser.add_argument('--first-selectors',action='store_true',help='包含 08、09 手機舊定位器的失敗重播')
args=parser.parse_args()
out=Path(tempfile.mkdtemp(prefix='replay-',dir=root))
print(out,flush=True)
for p in root.glob('*.cjs'):
 data=p.read_text()
 if p.name=='common.cjs':
  data=data.replace("path.resolve(__dirname,'..')","path.resolve(__dirname,'../..')")
 if p.name=='input.cjs' and not args.first_selectors:
  data=data.replace("phone390:touch(390),phone320:touch(320),keyboard","keyboard")
 (out/p.name).write_text(data)
shutil.copyfile(root/'validate.py',out/'validate.py')
runs={};problems=[]
for name in scripts:
 if args.case and name!='format' and name not in args.case:continue
 if name=='touch' and not args.first_selectors:continue
 print(name,flush=True)
 with (out/(name+'.log')).open('w') as transcript:
  code=subprocess.run(['node',name+'.cjs'],cwd=out,stdout=transcript,stderr=subprocess.STDOUT).returncode
 runs[name]=code
 if code:problems.append(name)
 if name=='format' and code:break
if (out/'03-format/baseline.json').exists() and (out/'03-format/candidate.json').exists():
 code=subprocess.run([sys.executable,'validate.py','analysis.json'],cwd=out).returncode
 if code:problems.append('validator')
 else:
  parsed=json.loads((out/'analysis.json').read_text())['summary']
  if parsed['csv_diffs'] or parsed['ui_diffs'] or not parsed['same_initial']:problems.append('data')
for report in out.glob('[0-9][0-9]-*/checks.json'):
 for record in json.loads(report.read_text()):
  if not record.get('ok'):problems.append([str(report.parent.name),record])
(out/'replay-result.json').write_text(json.dumps(dict(runs=runs,problems=problems),indent=2,ensure_ascii=False)+'\n')
print('執行紀錄',out/'replay-result.json',flush=True)
sys.exit(int(bool(problems)))
