from pathlib import Path
import shutil
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-213';E=R/'evidence/v08/release-checks/integration-213'
source=D/'verify-kanso-current.py';text=source.read_text()
(D/'verify-kanso-current-attempt3.py').write_text(text)
for name in ['complete-proof.json','progress.json','01-import-complete-workspace-differences.json']:
 shutil.copy2(E/'kanso-native'/name,E/'kanso-native'/(Path(name).stem+'-attempt3.json'))
shutil.copy2(E/'kanso-native-root.log',E/'kanso-native-attempt3.log')
old=" assert all(allowed(d['path'])for d in diff),diff"
new=""" hydration={}
 if left==INPUT:
  # The offline-created final note has no server list metadata yet. The earlier
  # native212 replay records the same six additions on its first online import.
  oldnote=a['notes'][11];newnote=b['notes'][11]
  assert oldnote['id']==newnote['id']=='35dd1d83-46ec-46e4-8bee-3aabd8a34e83'
  expected={'icon':'','list_created_at':oldnote['created_at'],'parentPageId':None,'parent_page_id':None,'trashed_by_parent':None}
  for key,value in expected.items():
   assert key not in oldnote and newnote[key]==value
   hydration['$.notes[11].'+key]=value
  position=newnote['position'];assert 'position'not in oldnote and isinstance(position,int)
  start=datetime.fromisoformat(result['stages'][2]['at']).timestamp()*1000
  end=datetime.fromisoformat(b['exported_at'].replace('Z','+00:00')).timestamp()*1000
  assert start<=position<=end
  hydration['$.notes[11].position']=position
 assert all(allowed(d['path'])or(d['kind']=='added'and d['path']in hydration and d['after']==hydration[d['path']])for d in diff),diff
 if hydration:save(label+'-explicit-server-hydration.json',hydration)"""
assert text.count(old)==1;text=text.replace(old,new)
text=text.replace("E.mkdir(parents=True,exist_ok=False);W.mkdir(parents=True,exist_ok=False)","E.mkdir(parents=True,exist_ok=True);W.mkdir(parents=True,exist_ok=True)")
start=text.index("  visual={}\n")
end=text.index("  assert ENTRY in ",start)
continued="""  # Continue the already completed exact paired views and native import.
  result=json.loads((E/'progress-attempt3.json').read_text())
  proc,base=start('native',DIST);ctx,page=browser(pw,'native')
  page.goto(base,wait_until='domcontentloaded');page.locator('textarea.document-title').wait_for()
  page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=45000)
  initial=E/'01-imported-full.zip';compare_restore(INPUT,initial,'01-import')
"""
text=text[:start]+continued+text[end:]
target=D/'verify-kanso-current-qualified.py';assert not target.exists();target.write_text(text)
print(str(target))
