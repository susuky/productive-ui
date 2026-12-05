import subprocess,pathlib,json,urllib.request,tarfile,io,concurrent.futures,datetime,csv
repos=['GoogleChrome/modern-web-guidance','google-labs-code/stitch-skills','jakubkrehel/skills','Leonxlnx/taste-skill','pbakaus/impeccable','nextlevelbuilder/ui-ux-pro-max-skill','Nutlope/hallmark','cathrynlavery/diagram-design','dickwu/apple-design-skill']
base=pathlib.Path('evidence/v08/daily-cold-24/phase2-sources')
def work(repo):
 try:
  result=subprocess.run(['git','ls-remote','--symref','https://github.com/'+repo+'.git','HEAD'],capture_output=True,text=True,timeout=35,check=True)
  lines=result.stdout.splitlines();rev=next(x.split()[0]for x in lines if x.endswith('\tHEAD')and not x.startswith('ref:'));branch=next((x.split()[1].removeprefix('refs/heads/')for x in lines if x.startswith('ref:')),'HEAD')
  url='https://codeload.github.com/'+repo+'/tar.gz/'+rev
  req=urllib.request.Request(url,headers={'User-Agent':'daily-cold-24-independent-review'})
  data=urllib.request.urlopen(req,timeout=90).read()
  folder=base/repo.replace('/','__');folder.mkdir(exist_ok=True)
  saved=[];paths=[];datasets=[]
  with tarfile.open(fileobj=io.BytesIO(data),mode='r:gz')as tar:
   for member in tar.getmembers():
    if not member.isfile():continue
    path='/'.join(member.name.split('/')[1:])
    if not path:continue
    paths.append(path);low=path.lower();name=path.rsplit('/',1)[-1].lower()
    keep=name in ['readme.md','skill.md','license','license.md','license.txt']or ('/references/'in '/'+low and low.endswith('.md'))or ('/scripts/'in '/'+low and low.endswith(('.py','.mjs','.js','.ts','.sh')))or low.endswith('/package.json')
    if keep:
     dest=folder/path;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(tar.extractfile(member).read());saved.append(path)
    if low.endswith('.csv'):
     content=tar.extractfile(member).read().decode('utf-8-sig',errors='replace');rows=list(csv.reader(io.StringIO(content)));datasets.append({'path':path,'rows':max(0,len(rows)-1),'header':rows[0]if rows else [],'firstRow':rows[1]if len(rows)>1 else []})
  meta={'repository':repo,'primaryURL':'https://github.com/'+repo,'revision':rev,'defaultBranch':branch,'retrievedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),'method':'Live git ls-remote HEAD; official codeload archive at that exact revision.','allPaths':paths,'savedSourceFiles':saved,'datasets':datasets}
  (folder/'source-revision.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
  return {'repository':repo,'revision':rev,'branch':branch,'pathCount':len(paths),'savedCount':len(saved),'skillFiles':[s for s in saved if s.lower().endswith('skill.md')],'datasetCount':len(datasets)}
 except Exception as e:return {'repository':repo,'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=3)as pool:out=list(pool.map(work,repos))
(base/'current-revisions-git-observation.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print(json.dumps(out,ensure_ascii=False))
