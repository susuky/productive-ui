"""Reconstruct frozen Kanso461 through the exact public427 ->433 ->443 source chain."""
from pathlib import Path
import argparse,json,shutil,subprocess,sys
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('baseline_zip')
parser.add_argument('destination')
args=parser.parse_args()
here=Path(__file__).resolve().parent
destination=Path(args.destination).resolve()
subprocess.run([sys.executable,str(here/'prepare-kanso.py'),args.baseline_zip,str(destination),'--release','443'],check=True)
mapping=json.loads((here/'KANSO461-SOURCE-MAP.json').read_text())
for row in mapping['changed']:
    relative=row['file'];target=destination/relative
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(here/'public-sources/kanso461'/relative,target)
print(json.dumps({'release':'461','source':str(destination),'layers':['kanso433','kanso443','kanso461'],'sourceFiles':mapping['candidateFiles']}))
