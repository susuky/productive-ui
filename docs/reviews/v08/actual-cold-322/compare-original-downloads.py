import importlib.util,json,re,zipfile
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui');out=root/'evidence/v08/actual-cold-322';spec=importlib.util.spec_from_file_location('native',root/'docs/reviews/v08/actual-cold-322/compare-native.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
a=m.atlas(root/'evidence/v08/actual-refinement-314/inputs/atlas-original.atlas');atlas={x['name']:x['bytes']for x in a['blobs'].values()};z,k=m.kanso(root/'evidence/v08/actual-refinement-323/inputs/kanso-fresh-next-edit.zip');notes=json.loads((out/'kanso-ui-all-notes.json').read_text());note_ids={x['index']:x['url'].split('note=')[-1]for x in notes};ka={(x['note_id'],x['name']):z.read('attachments/'+x['path'])for x in k['attachments']};draft=z.read(k['captureDrafts'][0]['files'][0]['path']);res=[]
def check(label,receipt,expected):
 p=receipt['event']['filePath'];actual=Path(p).read_bytes();res.append({'label':label,'filePath':p,'completed':receipt['event']['state']=='completed','actualBytes':len(actual),'expectedBytes':len(expected),'directBytesEqual':actual==expected})
for x in json.loads((out/'atlas-originals-ui.json').read_text()):check('atlas-online-'+x['name'],x['receipt'],atlas[x['name']])
for x in json.loads((out/'kanso-originals-ui.json').read_text()):check('kanso-online-'+str(x['note'])+'-'+x['name'],x['download'],ka[note_ids[x['note']],x['name']])
for x in json.loads((out/'cold-originals.json').read_text()):
 if x['success']:check(x['product']+'-cold-'+x['name'],x['download'],atlas[x['name']]if x['product']=='atlas'else ka[note_ids[x['note']],x['name']])
for x in json.loads((out/'cold-originals-image-recovery.json').read_text()):check('kanso-cold-image-recovery-'+str(x['note']),x['receipt'],ka[note_ids[x['note']],'workshop-layout.png'])
for p in (out/'downloads').glob('*/receipt.json'):
 r=json.loads(p.read_text())
 if 'draft' in r['label']:check(r['label'],r,draft)
for p in list((out/'original-open').glob('*/receipt.json'))+list((out/'cold-original-open').glob('*/receipt.json')):
 r=json.loads(p.read_text());i=int(re.search(r'note(\d+)-',str(p)).group(1));name=Path(r['event']['filePath']).name;check('open-link-'+p.parent.name,r,ka[note_ids[i],name])
(out/'native-original-download-comparisons.json').write_text(json.dumps(res,ensure_ascii=False,indent=2));print(json.dumps({'downloadsCompared':len(res),'allDirectBytesEqual':all(x['directBytesEqual']for x in res),'allCompleted':all(x['completed']for x in res),'failures':[x for x in res if not x['directBytesEqual']]},ensure_ascii=False))