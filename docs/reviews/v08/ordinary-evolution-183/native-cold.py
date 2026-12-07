def listening():
 out={}
 for port in [24386,24387,24388,24389,19544]:
  sock=socket.socket();sock.settimeout(.2);out[str(port)]=sock.connect_ex(('127.0.0.1',port))==0;sock.close()
 return out
def owned_chromium():
 result=[]
 for entry in Path('/proc').iterdir():
  if not entry.name.isdigit():continue
  try:
   cmd=(entry/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
   if 'chrome' in cmd.split(' ',1)[0] and str(A) in cmd:result.append({'pid':int(entry.name),'command':cmd})
  except (FileNotFoundError,PermissionError,ProcessLookupError):pass
 return result
def close_owned(label):
 global server,contexts
 for context in list(contexts):context.close()
 contexts=[]
 if server is not None:server.terminate();server.wait(timeout=10);server=None
 row={'listening':listening(),'ownedChromium':owned_chromium(),'sharedProcess':subprocess.check_output(['ps','-p','3307356','-o','pid=,comm='],text=True).strip(),'df':subprocess.check_output(['df','-P','/'],text=True)}
 dump('raw/'+label+'.json',row);log(label,row)
 assert all(not row['listening'][str(port)] for port in [24386,24387,24388,24389])
 assert row['listening']['19544'] and row['sharedProcess'].startswith('3307356') and not row['ownedChromium']
 assert int(row['df'].splitlines()[1].split()[4][:-1])<80

# Full native snapshots immediately before shutdown.
pre_sw=sw_export(sw,'sw-final-pre-cold');pre_bk=bk_export(bk,'bk-final-pre-cold')
assert compare(E/'native/sw-a.json',pre_sw,'sw-pre-cold')['pass']
assert compare(E/'native/bk-a.json',pre_bk,'bk-pre-cold')['pass']
for page in [sw,bk]:page.evaluate("()=>navigator.serviceWorker.ready.then(()=>true)")
close_owned('all-owned-off-before-cold')
ctx=new_context('final-keyboard',offline=True);contexts.append(ctx)
sw=ctx.pages[0];bk=ctx.new_page()
log('cold-before-first-navigation',{'sw':sw.url,'bk':bk.url,'online':sw.evaluate('navigator.onLine'),'ports':listening()})
assert sw.url=='about:blank' and bk.url=='about:blank' and not sw.evaluate('navigator.onLine')
sw.goto(urls['sw']);bk.goto(urls['bk'])
sw_c=sw_export(sw,'sw-cold-pending');bk_c=bk_export(bk,'bk-cold-pending')
assert compare(pre_sw,sw_c,'sw-cold-pending')['pass']
assert compare(pre_bk,bk_c,'bk-cold-pending')['pass']
for path,label in [(sw_c,'sw-cold-pending'),(bk_c,'bk-cold-pending')]:
 audit=audit_media(path,label);assert audit['allOriginalBytesEqual'] and audit['allMetadataEqual']
sw_open(sw,s['title']);bk_open(bk,b['title'])
assert value(sw.locator('#note-body'),'sw-cold-pending')==s['body']+s['pendingSuffix']
assert value(bk.locator('#editBookDescription'),'bk-cold-pending')==b['body']+b['pendingSuffix']
shot(sw,'cold-pending-sw');shot(bk,'cold-pending-bk')
write(sw,sw.locator('#note-body'),s['body']+s['pendingSuffix']+s['offlineSuffix'])
sw.locator('#save-note').click();sw.wait_for_function("document.querySelector('#save-note').disabled && document.querySelector('.save-label').textContent==='Saved'")
write(bk,bk.locator('#editBookDescription'),b['body']+b['pendingSuffix']+b['offlineSuffix'])
bk.locator('#bookSave').click();bk.get_by_text('書目已儲存',exact=True).first.wait_for()
sw.reload();bk.reload();bk_open(bk,b['title'])
assert value(sw.locator('#note-body'),'sw-offline-saved-reload')==s['body']+s['pendingSuffix']+s['offlineSuffix']
assert value(bk.locator('#editBookDescription'),'bk-offline-saved-reload')==b['body']+b['pendingSuffix']+b['offlineSuffix']
shot(sw,'offline-saved-reloaded-sw');shot(bk,'offline-saved-reloaded-bk')
sw_off=sw_export(sw,'sw-offline-saved');bk_off=bk_export(bk,'bk-offline-saved')
for path,label in [(sw_off,'sw-offline-saved'),(bk_off,'bk-offline-saved')]:
 audit=audit_media(path,label);assert audit['allOriginalBytesEqual'] and audit['allMetadataEqual']
close_owned('all-owned-off-after-cold')
start_server()
ctx=new_context('final-fresh-restore');contexts.append(ctx);sw=ctx.pages[0];bk=ctx.new_page()
sw.goto(urls['sw']);bk.goto(urls['bk']);shot(sw,'final-fresh-blank-sw');shot(bk,'final-fresh-blank-bk')
sw_import(sw,sw_off);bk_import(bk,bk_off)
sw_final=sw_export(sw,'sw-final-reexport');bk_final=bk_export(bk,'bk-final-reexport')
assert compare(sw_off,sw_final,'sw-final-fresh')['pass']
assert compare(bk_off,bk_final,'bk-final-fresh')['pass']
for path,label in [(sw_final,'sw-final-reexport'),(bk_final,'bk-final-reexport')]:
 audit=audit_media(path,label);assert audit['allOriginalBytesEqual'] and audit['allMetadataEqual']
sw_open(sw,s['title']);bk_open(bk,b['title'])
assert value(sw.locator('#note-body'),'sw-final-fresh')==s['body']+s['pendingSuffix']+s['offlineSuffix']
assert value(bk.locator('#editBookDescription'),'bk-final-fresh')==b['body']+b['pendingSuffix']+b['offlineSuffix']
shot(sw,'final-fresh-restored-sw');shot(bk,'final-fresh-restored-bk')
close_owned('all-owned-off-before-abrupt-replay')
log('native-cold-complete',{'stillworkFinalCharacters':len(s['body']+s['pendingSuffix']+s['offlineSuffix']),'bookshopFinalCharacters':len(b['body']+b['pendingSuffix']+b['offlineSuffix'])})
