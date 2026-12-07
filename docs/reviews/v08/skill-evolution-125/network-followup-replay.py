"""Resume after the observed provider-policy failure without repeating prior mutations."""
from pathlib import Path
from datetime import datetime,timezone
import json,shutil,difflib,subprocess,time,sys
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/skill-evolution-125';E=R/'evidence/v08/skill-evolution-125';W=R/'.artifacts/skill-evolution-125'
candidate=E/'candidate/scripts/design-catalog.py';before_followup=candidate.read_text()
archived=E/'second-candidate/scripts/design-catalog.py';assert not archived.exists();archived.parent.mkdir(parents=True);archived.write_text(before_followup)
needle='''    with urllib.request.urlopen(asset["asset_url"], timeout=45) as response:
'''
repl='''    request = urllib.request.Request(asset["asset_url"], headers={
        "User-Agent": "ProductiveUI-MediaBot/0.8 (+https://github.com/susuky/productive-ui)"
    })
    with urllib.request.urlopen(request, timeout=45) as response:
'''
assert needle in before_followup
final=before_followup.replace(needle,repl,1).replace('"User-Agent": "ProductiveUI/0.8 (+https://github.com/susuky/productive-ui)"','"User-Agent": "ProductiveUI-MediaBot/0.8 (+https://github.com/susuky/productive-ui)"')
compile(final,str(candidate),'exec');candidate.write_text(final);shutil.copy2(candidate,W/'candidate/scripts/design-catalog.py')
original=(E/'preimages/scripts/design-catalog.py').read_text()
(D/'candidate.patch').write_text(''.join(difflib.unified_diff(original.splitlines(True),final.splitlines(True),fromfile='a/skills/productive-ui/scripts/design-catalog.py',tofile='b/skills/productive-ui/scripts/design-catalog.py')))
runs=json.loads((E/'cli-runs.json').read_text())
def run(label,phase,*args):
    argv=[sys.executable,str(W/phase/'scripts/design-catalog.py'),*map(str,args)]
    start=time.monotonic();result=subprocess.run(argv,cwd=R,capture_output=True,text=True,timeout=100)
    (E/(label+'.log')).write_text(result.stdout+result.stderr)
    runs.append({'label':label,'phase':phase,'argv':argv,'elapsedSeconds':time.monotonic()-start,'exitCode':result.returncode,'expectedExit':0})
    (E/'cli-runs.json').write_text(json.dumps(runs,indent=2)+'\n')
    assert result.returncode==0,(label,result.returncode,result.stderr[-2000:])
    return result
provider_policy='https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy'
(E/'provider-policy-followup.json').write_text(json.dumps({'recordedAt':datetime.now(timezone.utc).isoformat(),'originalDownloadExit':1,'originalStatus':403,'originalDownloadedFiles':[],'source':provider_policy,'change':'Identify the actual ProductiveUI media bot and its public project/contact URL as required by the provider. Both metadata and asset requests use that same descriptive identity.','browserIdentitySpoofed':False,'proxyOrNetworkChanged':False,'originalFailureRetained':True},indent=2)+'\n')
live=W/'live-media'
run('candidate-live-public-domain-acquire','candidate','acquire','--record',E/'coffee-photos-final.json','--id','commons-41936','--out',live)
pd_original=json.loads((live/'ATTRIBUTION.json').read_text())['assets'][0]
pd=next(x for x in json.loads((E/'coffee-photos-final.json').read_text())['results'] if x['id']=='commons-41936')
fixture={**pd,'source_asset_url':pd['asset_url'],'asset_url':(live/pd_original['local_file']).as_uri()}
(E/'local-byte-fixture.json').write_text(json.dumps(fixture,ensure_ascii=False,indent=2)+'\n')
records={}
for phase in ('before','candidate'):
    kit=W/(phase+'-kit')
    if phase=='before':
        assert json.loads((kit/'ATTRIBUTION.json').read_text())['style']=='field-notes'
        assert not json.loads((kit/'ATTRIBUTION.json').read_text())['assets']
    else:
        run(phase+'-materialize-first',phase,'materialize','--style','field-notes','--out',kit)
    run(phase+'-acquire-identical-local-photo',phase,'acquire','--record',E/'local-byte-fixture.json','--out',kit)
    state=json.loads((kit/'ATTRIBUTION.json').read_text())
    photo=kit/state['assets'][0]['local_file'];original_bytes=photo.read_bytes()
    shutil.copy2(kit/'ATTRIBUTION.json',E/(phase+'-attribution-before-style.json'))
    run(phase+'-change-style',phase,'materialize','--style','clay-shelf','--out',kit)
    after=json.loads((kit/'ATTRIBUTION.json').read_text())
    shutil.copy2(kit/'ATTRIBUTION.json',E/(phase+'-attribution-after-style.json'))
    records[phase]={'assetCountBefore':len(state['assets']),'assetCountAfter':len(after['assets']),'completeAssetRecordsRetained':after.get('assets')==state['assets'],'imageBytesRetained':photo.read_bytes()==original_bytes,'imageBytes':len(original_bytes),'styleBefore':state['style'],'styleAfter':after['style']}
assert records['before']['assetCountAfter']==0
assert records['candidate']['assetCountAfter']==1 and records['candidate']['completeAssetRecordsRetained']
run('candidate-live-espresso-acquire','candidate','acquire','--record',E/'cup-photos.json','--id','commons-120779446','--out',live)
two=json.loads((live/'ATTRIBUTION.json').read_text())
assert [x['id'] for x in two['assets']]==['commons-41936','commons-120779446'] and two['assets'][0]==pd_original
run('candidate-live-materialize-two-assets','candidate','materialize','--style','saffron-table','--out',live)
after=json.loads((live/'ATTRIBUTION.json').read_text())
assert after['assets']==two['assets']
shutil.copy2(live/'ATTRIBUTION.json',E/'candidate-two-subjects-attribution.json')
result={'recordedAt':datetime.now(timezone.utc).isoformat(),'shippingChanged':False,'sourceQueries':['coffee beans','espresso cup'],'provider':'Wikimedia Commons','photoRecords':{'coffee':len(json.loads((E/'coffee-photos-final.json').read_text())['results']),'espresso':len(json.loads((E/'cup-photos.json').read_text())['results'])},'publicDomainSourceDeclarationNowUsable':True,'firstPublicDomainAcquireExit':1,'firstProviderDownloadStatus':403,'providerPolicy':provider_policy,'attributionComparisonInput':'Both old and candidate commands read the same actual downloaded image and identical metadata from a local file URL, isolating the style-change behavior from the separately retained network-policy failure.','attributionBeforeAfter':records,'twoRealNetworkAssetsAcquired':True,'twoCompleteRecordsRetainedOnMaterialize':True,'nativeDownloadedFiles':[{'name':x['local_file'],'bytes':(live/x['local_file']).stat().st_size,'creator':x['creator'],'license':x['license'],'source':x['source'],'license_url':x['license_url']} for x in after['assets']],'runs':runs}
(E/'media-replay.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k!='runs'},ensure_ascii=False,indent=2),flush=True)
