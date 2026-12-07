import zipfile,socket
R=pathlib.Path('/home/nvidia/ping/kanso')
main_id='17d65877-c9e0-4349-aac4-328cd856c2e4'
parent_id='cc3bd997-55bd-45fe-a580-b4f267ac2780'
nested_id='ab1b0a17-1333-4900-acaa-c95559f51432'
image_id='b923de5d-417c-4126-b234-e23047f1cc14'
child_id='7440461a-6c4a-4ece-b724-5613f9306ccc'
interview_id='f5a3fa7a-d91f-47e2-be17-c229bce5ec1f'
archive=zipfile.ZipFile(SOURCE/'native-export-a.zip')
native=json.loads(archive.read('workspace.json'))
native_by_id={n['id']:n for n in native['notes']}
scale=(DOC/'scripts/text-scale.js').read_text()
def geometry():
 return page.evaluate('''() => ({viewport:{width:innerWidth,height:innerHeight},list:[...document.querySelectorAll('.notes-pane .note-row')].map(e=>({id:e.querySelector('[data-note-id]')?.dataset.noteId,title:e.querySelector('.note-row-title')?.innerText,rect:e.getBoundingClientRect().toJSON()})),tree:[...document.querySelectorAll('.sidebar:not(.mobile-sidebar) [data-tree-id]')].map(e=>({id:e.dataset.treeId,title:e.querySelector('.notebook-name')?.innerText,rect:e.getBoundingClientRect().toJSON()})),surface:document.querySelector('.note-workspace')?.getBoundingClientRect().toJSON(),title:document.querySelector('.note-primary .document-title')?.getBoundingClientRect().toJSON(),body:document.querySelector('.note-primary .bn-editor')?.getBoundingClientRect().toJSON(),header:document.querySelector('.content-toolbar')?.getBoundingClientRect().toJSON(),dock:document.querySelector('.mobile-dock')?.getBoundingClientRect().toJSON(),documentWidth:document.documentElement.scrollWidth})''')
def reset_text():
 page.evaluate("document.getElementById('k140-text-scale')?.remove()")
 page.wait_for_timeout(1000)
def scale_text(name):
 data=page.evaluate(scale)
 (EV/(name+'-font-metrics.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 assert data['rootFont']=='16px' and data['zoom']=='1'
 assert all(abs(r['fontRatio']-2)<.001 for r in data['measured'])
 assert all(r['lineRatio'] is None or abs(r['lineRatio']-2)<.001 for r in data['measured'])
 return data
def note_text():
 return page.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
def native_export(name):
 reset_text()
 page.set_viewport_size({'width':1440,'height':960})
 page.get_by_role('button',name='設定',exact=True).click()
 with page.expect_download(timeout=60000) as download:
  page.get_by_role('button',name='匯出工作空間',exact=True).click()
 download.value.save_as(str(EV/(name+'.zip')))
 emit({'export':name+'.zip'})
def start_runtime(name,port):
 global runtime,runtimeLog,runtime_port
 for p in [port,port+1]:
  s=socket.socket()
  assert s.connect_ex(('127.0.0.1',p))!=0,('port in use',p)
  s.close()
 runtimeLog=(EV/(name+'.log')).open('a')
 runtime=subprocess.Popen(['node','.artifacts/kanso-cold-135-launcher.mjs',str(ART/'candidate/dist'),str(ART/name),str(port)],cwd=BASE,stdout=runtimeLog,stderr=subprocess.STDOUT)
 runtime_port=port
 for i in range(100):
  s=socket.socket();ready=s.connect_ex(('127.0.0.1',port))==0;s.close()
  if ready:break
  assert runtime.poll() is None
  time.sleep(.1)
 assert ready
 emit({'runtime':name,'pid':runtime.pid,'port':port})
def processes():
 rows=subprocess.check_output(['ps','-eo','pid,ppid,args'],text=True).splitlines()[1:]
 return [{'pid':int(r.split(None,2)[0]),'ppid':int(r.split(None,2)[1]),'args':r.split(None,2)[2]} for r in rows if len(r.split(None,2))==3]
def owned_pids(profile):
 rows=processes();roots={r['pid'] for r in rows if str(ART/profile) in r['args']}
 found=set(roots)
 while True:
  added={r['pid'] for r in rows if r['ppid'] in found}
  if added<=found:break
  found.update(added)
 return sorted(found)
def port_state():
 result={}
 for p in [24284,24285,24286,24287,19544]:
  s=socket.socket();result[str(p)]=s.connect_ex(('127.0.0.1',p))==0;s.close()
 return result
def compare_native(before,after,output):
 result=subprocess.run(['python3','docs/reviews/v08/kanso-cold-135/scripts/compare-native.py',str(before),str(after),str(EV/(output+'.json')),'--fixtures',str(SOURCE)],cwd=BASE,text=True,capture_output=True)
 assert result.returncode==0,result.stderr
 emit({'comparison':output,'stdout':result.stdout})
