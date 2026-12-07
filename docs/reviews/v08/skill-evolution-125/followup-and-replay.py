"""Operate real photographic acquisition and retain original failures and attribution."""
from pathlib import Path
from datetime import datetime,timezone
import json,shutil,difflib,subprocess,time,sys
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/skill-evolution-125';E=R/'evidence/v08/skill-evolution-125';W=R/'.artifacts/skill-evolution-125'
candidate=E/'candidate/scripts/design-catalog.py';initial=candidate.read_text()
first=E/'first-candidate/scripts/design-catalog.py';assert not first.exists();first.parent.mkdir(parents=True)
first.write_text(initial);shutil.copy2(D/'candidate.patch',D/'first-candidate.patch')
needle='''        record = {
            "id": "commons-" + str(page["pageid"]),
'''
repl='''        license_url = value("LicenseUrl")
        license_location = "provider_terms" if license_url else None
        if not license_url and value("LicenseShortName") == "Public domain":
            license_url = info["descriptionurl"]
            license_location = "source_declaration"
        record = {
            "id": "commons-" + str(page["pageid"]),
'''
assert needle in initial
final=initial.replace(needle,repl,1).replace('''            "license_url": value("LicenseUrl"),
''','''            "license_url": license_url,
            "license_location": license_location,
''',1)
compile(final,str(candidate),'exec');candidate.write_text(final);shutil.copy2(candidate,W/'candidate/scripts/design-catalog.py')
before=(E/'preimages/scripts/design-catalog.py').read_text()
(D/'candidate.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),final.splitlines(True),fromfile='a/skills/productive-ui/scripts/design-catalog.py',tofile='b/skills/productive-ui/scripts/design-catalog.py')))
runs=[]
def run(label,phase,*args,expected=0):
    argv=[sys.executable,str(W/phase/'scripts/design-catalog.py'),*map(str,args)]
    start=time.monotonic();result=subprocess.run(argv,cwd=R,capture_output=True,text=True,timeout=100)
    (E/(label+'.log')).write_text(result.stdout+result.stderr)
    record={'label':label,'phase':phase,'argv':argv,'elapsedSeconds':time.monotonic()-start,'exitCode':result.returncode,'expectedExit':expected}
    runs.append(record)
    (E/'cli-runs.json').write_text(json.dumps(runs,indent=2)+'\n')
    assert result.returncode==expected,(label,result.returncode,result.stderr[-2000:])
    return result

run('before-photos-command','before','photos','coffee','beans',expected=2)
run('candidate-final-photos','candidate','photos','coffee','beans','--limit','6','--out',E/'coffee-photos-final.json')
photos=json.loads((E/'coffee-photos-final.json').read_text())
pd=next(v for v in photos['results'] if v['id']=='commons-41936')
assert pd['license']=='Public domain' and pd['license_url']==pd['source'] and pd['license_location']=='source_declaration'
assert not pd['provider_metadata'].get('LicenseUrl',{}).get('value')
assert pd['creator']=='MarkSweep' and not pd['missing_provenance']
(E/'selected-photo.json').write_text(json.dumps(pd,ensure_ascii=False,indent=2)+'\n')
records={}
for phase in ('before','candidate'):
    kit=W/(phase+'-kit')
    run(phase+'-materialize-first',phase,'materialize','--style','field-notes','--out',kit)
    if phase=='before':
        run(phase+'-acquire-photo',phase,'acquire','--record',E/'selected-photo.json','--out',kit)
    else:
        run(phase+'-acquire-photo',phase,'acquire','--record',E/'coffee-photos-final.json','--id','commons-41936','--out',kit)
    original=json.loads((kit/'ATTRIBUTION.json').read_text())
    photo=kit/original['assets'][0]['local_file'];photo_bytes=photo.read_bytes()
    shutil.copy2(kit/'ATTRIBUTION.json',E/(phase+'-attribution-before-style.json'))
    run(phase+'-change-style',phase,'materialize','--style','clay-shelf','--out',kit)
    after=json.loads((kit/'ATTRIBUTION.json').read_text())
    shutil.copy2(kit/'ATTRIBUTION.json',E/(phase+'-attribution-after-style.json'))
    records[phase]={'assetCountBefore':len(original['assets']),'assetCountAfter':len(after['assets']),'completeAssetRecordsRetained':after.get('assets')==original['assets'],'imageBytesRetained':photo.read_bytes()==photo_bytes,'imageBytes':len(photo_bytes),'styleBefore':original['style'],'styleAfter':after['style']}
assert records['before']['assetCountBefore']==1 and records['before']['assetCountAfter']==0
assert records['candidate']['assetCountBefore']==1 and records['candidate']['assetCountAfter']==1 and records['candidate']['completeAssetRecordsRetained']
run('candidate-acquire-second-subject','candidate','acquire','--record',E/'cup-photos.json','--id','commons-120779446','--out',W/'candidate-kit')
two=json.loads((W/'candidate-kit/ATTRIBUTION.json').read_text())
assert [x['id'] for x in two['assets']]==['commons-41936','commons-120779446']
assert two['style']=='clay-shelf' and two['assets'][0]==json.loads((E/'candidate-attribution-after-style.json').read_text())['assets'][0]
run('candidate-materialize-repeat','candidate','materialize','--style','saffron-table','--out',W/'candidate-kit')
repeated=json.loads((W/'candidate-kit/ATTRIBUTION.json').read_text())
assert repeated['assets']==two['assets']
shutil.copy2(W/'candidate-kit/ATTRIBUTION.json',E/'candidate-two-subjects-attribution.json')
result={'recordedAt':datetime.now(timezone.utc).isoformat(),'shippingChanged':False,'sourceQueries':['coffee beans','espresso cup'],'provider':'Wikimedia Commons','photoRecords':{'coffee':len(photos['results']),'espresso':len(json.loads((E/'cup-photos.json').read_text())['results'])},'firstPublicDomainAcquireExit':1,'publicDomainSourceDeclarationNowUsable':True,'attributionBeforeAfter':records,'secondSubjectAppended':True,'twoCompleteRecordsRetainedOnNextStyle':True,'nativeDownloadedFiles':[{'name':x['local_file'],'bytes':(W/'candidate-kit'/x['local_file']).stat().st_size,'creator':x['creator'],'license':x['license'],'source':x['source'],'license_url':x['license_url']} for x in repeated['assets']],'runs':runs,'newHashOrIntegrityMechanism':False}
(E/'media-replay.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k!='runs'},ensure_ascii=False,indent=2),flush=True)
