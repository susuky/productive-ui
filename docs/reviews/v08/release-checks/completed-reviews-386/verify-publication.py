from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit
import json,subprocess,sys,urllib.request,datetime
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/completed-reviews-386';SITE=R/'.artifacts/release-checks/completed-reviews-386/site-publish'
revision=json.loads((E/'committed-revision.json').read_text())['revision']
mode=sys.argv[1];label=sys.argv[2] if len(sys.argv)>2 else 'first'
def get(url,method='GET'):
    with urllib.request.urlopen(urllib.request.Request(url,method=method,headers={'User-Agent':'Productive-UI-Release-386','Cache-Control':'no-cache'}),timeout=45) as response:
        data=response.read() if method=='GET' else b''
        return data,{'url':url,'status':response.status,'finalHost':urlsplit(response.url).hostname,'contentLength':response.headers.get('Content-Length'),'contentType':response.headers.get('Content-Type'),'lastModified':response.headers.get('Last-Modified')}
if mode=='install':
    skill_revision=subprocess.check_output(['gh','api','repos/susuky/productive-ui/branches/skill','--jq','.commit.sha'],cwd=R,text=True).strip()
    paths=subprocess.check_output(['git','ls-tree','-r','--name-only',revision,'skills/productive-ui'],cwd=R,text=True).splitlines()
    assert len(paths)==60,len(paths)
    def check(path):
        expected=subprocess.check_output(['git','show',revision+':'+path],cwd=R)
        actual,response=get('https://raw.githubusercontent.com/susuky/productive-ui/'+skill_revision+'/'+path)
        return {**response,'path':path,'bytes':len(actual),'wholeFileEqual':actual==expected}
    with ThreadPoolExecutor(max_workers=4) as pool:rows=list(pool.map(check,paths))
    result={'sourceRevision':revision,'installRevision':skill_revision,'files':len(rows),'allWholeFilesEqual':all(x['wholeFileEqual']for x in rows),'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'results':rows}
    (E/('install-'+label+'.json')).write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({k:v for k,v in result.items()if k!='results'},indent=2));assert result['allWholeFilesEqual']
elif mode=='public':
    paths=['evidence/index.html','llms.txt','reviews/v08/README.md','reviews/v08/release-checks/completed-reviews-386/README.md','reviews/v08/release-checks/completed-reviews-386/PUBLIC-MATERIAL.md','reviews/v08/actual-refinement-384/RESULTS.md','reviews/v08/actual-refinement-384/BENCHMARK.md','reviews/v08/actual-refinement-384/source.patch','reviews/v08/actual-refinement-379/README.md','reviews/v08/actual-refinement-379/BENCHMARK.md','reviews/v08/kanso-cold-382/score-sealed.md','reviews/v08/cue-cold-388/phase1-review.md','reviews/v08/film-refinement-383/REPORT.md','reviews/v08/skill-cold-380/after/dist/index.html','reviews/v08/top-layer-measurement-390/REVIEWER-START.md','reviews/v08/release-checks/completed-reviews-386/materials/native/atlas-final.atlas','reviews/v08/release-checks/completed-reviews-386/materials/native/atlas-input-381.atlas']
    folder=E/('public-'+label);assert not folder.exists();folder.mkdir()
    def check(path):
        expected=(SITE/path).read_bytes()
        route=path[:-10] if path.endswith('index.html') else path
        actual,response=get('https://susuky.github.io/productive-ui/'+route)
        target=folder/path;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(actual)
        return {**response,'path':path,'bytes':len(actual),'expectedBytes':len(expected),'wholeFileEqual':actual==expected}
    with ThreadPoolExecutor(max_workers=4) as pool:rows=list(pool.map(check,paths))
    for path in ['README.md','README.zh-TW.md','examples/completed-reviews-386/folio/run.py','examples/completed-reviews-386/silver-room/server.py','evidence/v08/actual-refinement-379/browser/009-before-320-collapsed.png','evidence/v08/actual-refinement-379/browser/015-after-v2-320-toolbar.png']:
        expected=subprocess.check_output(['git','show',revision+':'+path],cwd=R)
        actual,response=get('https://raw.githubusercontent.com/susuky/productive-ui/'+revision+'/'+path)
        rows.append({**response,'path':path,'bytes':len(actual),'expectedBytes':len(expected),'wholeFileEqual':actual==expected})
    result={'sourceRevision':revision,'localBuild':'Worktree build; exact selected changed responses compared individually. Active unpublished scopes are not asserted as a whole-site match.','responses':len(rows),'allWholeResponsesEqual':all(x['wholeFileEqual']for x in rows),'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'results':rows}
    (E/('public-'+label+'.json')).write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({k:v for k,v in result.items()if k!='results'},indent=2));assert result['allWholeResponsesEqual']
elif mode=='assets':
    assets=json.loads((E/'release-assets.json').read_text())
    def check(asset):
        _,response=get(asset['url'],'HEAD')
        return {**response,'name':asset['name'],'expectedBytes':asset['bytes'],'lengthEqual':int(response['contentLength'])==asset['bytes']}
    with ThreadPoolExecutor(max_workers=4) as pool:rows=list(pool.map(check,assets))
    result={'sourceRevision':revision,'assets':len(rows),'allPublicLengthsEqual':all(x['lengthEqual']for x in rows),'method':'Public HEAD through redirects; large original files are not downloaded again.','results':rows}
    (E/('assets-'+label+'.json')).write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({k:v for k,v in result.items()if k!='results'},indent=2));assert result['allPublicLengthsEqual']
else:raise SystemExit('Expected install, public, or assets')
