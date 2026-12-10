"""Reconstruct the named Kanso source from the existing public427 archive."""
from pathlib import Path
import argparse,json,shutil,zipfile
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('baseline_zip')
parser.add_argument('destination')
parser.add_argument('--release',choices=['433','443'],default='443')
args=parser.parse_args()
here=Path(__file__).resolve().parent
destination=Path(args.destination).resolve()
if destination.exists(): raise SystemExit('Choose a new source directory: '+str(destination))
with zipfile.ZipFile(args.baseline_zip) as archive: archive.extractall(destination)
layers=json.loads((here/'PUBLIC-SOURCE-LAYERS.json').read_text())['layers']
selected=['kanso433']+(['kanso443'] if args.release=='443' else [])
for name in selected:
    layer=next(v for v in layers if v['id']==name)
    for relative in layer['remove']:(destination/relative).unlink()
    for relative in layer['copy']:
        target=destination/relative; target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(here/'public-sources'/name/relative,target)
print(json.dumps({'release':args.release,'source':str(destination),'layers':selected}))
