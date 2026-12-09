from pathlib import Path
import json,os,subprocess,sys,urllib.request,urllib.error,urllib.parse,datetime
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/completed-reviews-386'
D=R/'docs/reviews/v08/release-checks/completed-reviews-386'
revision=json.loads((E/'committed-revision.json').read_text())['revision']
assets=json.loads((E/'release-assets.json').read_text())
repo='susuky/productive-ui';tag='completed-reviews-386'
def gh(*args):
    p=subprocess.run(['gh',*args],cwd=R,capture_output=True,text=True)
    return p
observed=json.loads((E/'draft-release-observation.json').read_text())
assert len(observed)==1
release_id=observed[0]['id']
probe=gh('api','repos/'+repo+'/releases/'+str(release_id))
if probe.returncode:raise SystemExit(probe.stderr)
release=json.loads(probe.stdout)
assert release['tag_name']==tag and release['target_commitish']==revision
token=gh('auth','token')
if token.returncode:raise SystemExit('Existing GitHub authentication could not be read')
authorization='Bearer '+token.stdout.strip()
upload=release['upload_url'].split('{',1)[0]
results=[]
for asset in assets:
    print('UPLOAD',asset['name'],asset['bytes'],flush=True)
    present=next((x for x in release.get('assets',[]) if x['name']==asset['name']),None)
    if present:
        if present['size']!=asset['bytes'] or present['state']!='uploaded':raise SystemExit('Existing asset differs: '+asset['name'])
        result=present
    else:
        with (R/asset['path']).open('rb') as body:
            request=urllib.request.Request(upload+'?'+urllib.parse.urlencode({'name':asset['name']}),data=body,method='POST',headers={'Authorization':authorization,'Accept':'application/vnd.github+json','Content-Type':'application/octet-stream','Content-Length':str(asset['bytes']),'User-Agent':'productive-ui-release-386'})
            try:
                with urllib.request.urlopen(request,timeout=180) as response:result=json.load(response)
            except Exception as error:
                (E/'release-upload-error.json').write_text(json.dumps({'asset':asset['name'],'type':type(error).__name__,'message':str(error)},indent=2)+'\n')
                raise
    row={k:result[k]for k in ['id','name','size','state','browser_download_url']}
    results.append(row);(E/'release-uploaded-assets.json').write_text(json.dumps(results,indent=2)+'\n')
    print('UPLOADED',row['name'],row['size'],flush=True)
p=gh('api','--method','PATCH','repos/'+repo+'/releases/'+str(release_id),'-F','draft=false')
(E/'release-publish.log').write_text(json.dumps({'exitCode':p.returncode,'stderr':p.stderr})+'\n')
if p.returncode:raise SystemExit(p.returncode)
published=json.loads(p.stdout)
assert published['draft'] is False
(E/'release-publication.json').write_text(json.dumps({'tag':tag,'revision':revision,'url':published['html_url'],'assets':len(results),'bytes':sum(x['size']for x in results),'publishedAtObserved':datetime.datetime.now(datetime.timezone.utc).isoformat()},indent=2)+'\n')
print('PUBLIC_RELEASE',published['html_url'],flush=True)
