from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,shutil
repo=Path('/home/nvidia/ping/productive-ui')
proof=repo/'evidence/v08/release-integration-24'
private=repo/'.artifacts/release24-owned-source'
freeze=json.loads((repo/'evidence/v08/daily-cold-23-followup/freeze.json').read_text())
assert not (proof/'owned-source-applied.json').exists()
records=[]
for product,item in freeze['products'].items():
    actual=Path(item['actualReadOnly']);baseline=Path(item['baseline'])
    for f in item['files']:
        rel=f['path'];current=actual/rel
        assert current.read_bytes()==(baseline/rel).read_bytes(),(product,rel,'current source changed since freeze')
        saved=private/'before'/product/rel
        saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(current,saved)
    check=subprocess.run(['git','apply','--check',item['patch']],cwd=actual,capture_output=True,text=True)
    assert check.returncode==0,(product,check.stderr)
for product,item in freeze['products'].items():
    actual=Path(item['actualReadOnly'])
    applied=subprocess.run(['git','apply',item['patch']],cwd=actual,capture_output=True,text=True)
    assert applied.returncode==0,(product,applied.stderr)
    for f in item['files']:
        rel=f['path'];current=actual/rel
        assert current.read_bytes()==(Path(item['source'])/rel).read_bytes(),(product,rel,'candidate mismatch')
        saved=private/'after'/product/rel
        saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(current,saved)
        records.append({'product':product,'path':rel,'beforeMatchedFrozenBaseline':True,'afterMatchesFrozenCandidate':True})
kanso_app=(Path(freeze['products']['kanso']['actualReadOnly'])/'src/App.tsx').read_text()
assert 'expenseTargetFromId' in kanso_app and 'workspace-restored' in kanso_app and 'importableCanvasFile' in kanso_app
receipt={'appliedAt':datetime.now(timezone.utc).isoformat(),'frozenSource':'evidence/v08/daily-cold-23-followup/freeze.json','files':records,'patches':{name:item['patch'] for name,item in freeze['products'].items()},'kansoConcurrentWork':'Current App.tsx, expense navigation, workspace restore and native canvas import retained; App.tsx is outside this change set.','actualRepositoriesStaged':False,'actualRepositoriesCommitted':False,'privateSourceSnapshots':str(private)}
(proof/'owned-source-applied.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print('DAILY24_OWNED_SOURCE_APPLIED',json.dumps(receipt),flush=True)
daily24_builds={}
for product,dest,logname in [
 ('atlas','/tmp/atlas-v08/dist-iteration24-merged-release','atlas24-merged-build.log'),
 ('kanso','/tmp/kanso-v08/dist-iteration23-merged-release','kanso23-merged-build.log')]:
    log=(proof/logname).open('w')
    proc=subprocess.Popen(['npm','run','build','--','--outDir',dest],cwd=freeze['products'][product]['actualReadOnly'],stdout=log,stderr=subprocess.STDOUT)
    daily24_builds[product]={'process':proc,'logHandle':log,'output':dest,'log':logname,'argv':['npm','run','build','--','--outDir',dest],'cwd':freeze['products'][product]['actualReadOnly']}
type_log=(proof/'atlas24-merged-typecheck.log').open('w')
type_proc=subprocess.Popen(['npm','run','typecheck'],cwd=freeze['products']['atlas']['actualReadOnly'],stdout=type_log,stderr=subprocess.STDOUT)
daily24_builds['atlas-typecheck']={'process':type_proc,'logHandle':type_log,'log':'atlas24-merged-typecheck.log','argv':['npm','run','typecheck'],'cwd':freeze['products']['atlas']['actualReadOnly']}
print('DAILY24_BUILDS_STARTED',{name:item['process'].pid for name,item in daily24_builds.items()},flush=True)
