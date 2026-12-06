def entries49(html):
 return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
def get49(url):
 with urllib.request.urlopen(url,timeout=25) as response:return response.status,response.read(),response.headers.get('content-type')
assert k49buildProc.poll()==0
assert json.loads((k49integratedEvidence/'native-links-roundtrip/result.json').read_text())['passed']
assert all((k40actual/name).read_bytes()==value for name,value in k49integratedAfter.items())
container='kanso-kanso-1'
before=json.loads(subprocess.check_output(['docker','inspect',container]))[0]
old_html=get49('http://127.0.0.1:4310/')[1]
for source in k49build.iterdir():
 if source.name in ['index.html','sw.js']:continue
 subprocess.run(['docker','cp',str(source)+('/.' if source.is_dir() else ''),container+':/app/dist/'+source.name],check=True,capture_output=True)
for name in ['index.html','sw.js']:
 if not (k49build/name).exists():continue
 temp='/app/dist/'+name+'.release49-new'
 subprocess.run(['docker','cp',str(k49build/name),container+':'+temp],check=True,capture_output=True)
 subprocess.run(['docker','exec','--user','0',container,'mv',temp,'/app/dist/'+name],check=True,capture_output=True)
after=json.loads(subprocess.check_output(['docker','inspect',container]))[0]
status,html,_=get49('http://127.0.0.1:4310/')
assert html==(k49build/'index.html').read_bytes()
(k49integratedEvidence/'served-entry.html').write_bytes(html)
assets=[]
for endpoint in entries49(html.decode()):
 status,body,kind=get49('http://127.0.0.1:4310'+endpoint)
 item={'path':endpoint,'status':status,'bytes':len(body),'matchesBuiltBytes':body==(k49build/endpoint.lstrip('/')).read_bytes()}
 assert status==200 and item['matchesBuiltBytes']
 assets.append(item)
result={'publishedAt':datetime.now(timezone.utc).isoformat(),'publicUrl':'https://kanso.learning-shelf.workers.dev/','sourcePaths':k49allPaths,'build':str(k49build.relative_to(repo)),'status':status,'oldEntries':entries49(old_html.decode()),'newEntries':entries49(html.decode()),'servedEntryMatchesActualBuild':True,'sameContainer':before['Id']==after['Id'],'samePid':before['State']['Pid']==after['State']['Pid'],'sameStartedAt':before['State']['StartedAt']==after['State']['StartedAt'],'sameEnvironment':before['Config']['Env']==after['Config']['Env'],'sameMounts':before['Mounts']==after['Mounts'],'oldAssetsRetained':True,'backendRestarted':False,'databaseWrites':False,'actualSourceStaged':False,'actualSourceCommitted':False,'concurrentAppChangesPreserved':['record-property-controls','SearchPanel initialState/onStateChange'],'assets':assets}
assert all(result[key] for key in ['sameContainer','samePid','sameStartedAt','sameEnvironment','sameMounts'])
write_json(k49integratedEvidence/'deployment.json',result)
integration=json.loads((k49integratedEvidence/'source-integration.json').read_text())
integration.update(paths=k49allPaths,finalBuild=str(k49build.relative_to(repo)),pageLinkCorrection='external-link-correction.json',verifiedFinalNativeTransfer='native-links-roundtrip/result.json')
write_json(k49integratedEvidence/'source-integration.json',integration)
context=pui_browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
try:
 page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
 response=page.goto(result['publicUrl'],wait_until='networkidle',timeout=45000)
 observation={'at':datetime.now(timezone.utc).isoformat(),'url':page.url,'status':response.status,'title':page.title(),'pageErrors':errors,'surface':'Existing sign-in entry; complete authenticated operations were performed against the same integrated frontend in isolated native workspaces.'}
 page.screenshot(path=str(k49integratedEvidence/'public-current-phone.png'),full_page=True)
 write_json(k49integratedEvidence/'public-browser.json',observation)
 assert response.status==200 and not errors
finally:context.close()
print('KANSO49_DEPLOYED',{'entry':entries49(html.decode())[0],'files':len(k49allPaths),'sameContainer':result['sameContainer'],'samePid':result['samePid'],'nativeNotesEqual':7,'publicStatus':observation['status']},flush=True)
