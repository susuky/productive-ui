vpage.goto(verified_session_route)
vpage.wait_for_timeout(350)
vpage.set_viewport_size({'width':390,'height':844})
vpage.get_by_role('button',name='編輯第 3 組',exact=True).click()
vpage.get_by_role('button',name='刪除第 3 組',exact=True).click()
capture(vpage,'verified-delete-confirm-phone',['[role=dialog]'])
delete_started=time.monotonic()
vpage.get_by_role('dialog').get_by_role('button',name='刪除',exact=True).click()
vpage.locator('.undo-set-delete').wait_for(state='visible')
verified_undo_latency=(time.monotonic()-delete_started)*1000
capture(vpage,'verified-immediate-undo-phone',['.undo-set-delete','.routine-set-table'])
verified_deleted=next(r for r in native_rows(vpage) if r['kind']=='sets' and r['id']==verified_target['id'])
record('verified-target-deleted',verified_deleted)
assert verified_deleted['data']==verified_target['data'] and verified_deleted['deletedAt']
record('verified-immediate-undo-result',{'elapsedToVisibleUndoMs':verified_undo_latency,'sameNativeId':verified_deleted['id']==verified_target['id'],'completeDataRetained':verified_deleted['data']==verified_target['data'],'announcement':vpage.locator('.routine-block [role=status]').inner_text()})
vpage.set_viewport_size({'width':390,'height':500})
capture(vpage,'verified-undo-text2',['.undo-set-delete'],2)
vpage.locator('.undo-set-delete').evaluate("e=>e.scrollIntoView({block:'center'})")
capture(vpage,'verified-undo-text2-visible',['.undo-set-delete'])
vpage.evaluate("""targetId=>{
  window.__atlas33PutOriginal=IDBObjectStore.prototype.put;
  window.__atlas33Failure={armed:true,attempts:0};
  IDBObjectStore.prototype.put=function(value,...args){
    if(this.name==='records'&&value?.kind==='sets'&&value?.id===targetId&&value.deletedAt===null&&window.__atlas33Failure.armed){
      window.__atlas33Failure.armed=false;window.__atlas33Failure.attempts++;
      throw new DOMException('Atlas33 intentional local write failure','QuotaExceededError');
    }
    return window.__atlas33PutOriginal.call(this,value,...args);
  };
}""",verified_target['id'])
vpage.locator('.undo-set-delete').click()
vpage.get_by_role('alert').filter(has_text='這一組尚未復原').wait_for()
verified_failed=next(r for r in native_rows(vpage) if r['kind']=='sets' and r['id']==verified_target['id'])
record('verified-undo-write-failure',{'injection':vpage.evaluate('window.__atlas33Failure'),'row':verified_failed,'undoRetained':vpage.locator('.undo-set-delete').is_visible(),'error':vpage.get_by_role('alert').inner_text()})
capture(vpage,'verified-undo-write-failure-text2',['.undo-set-delete','.routine-block [role=alert]'],2)
assert verified_failed['data']==verified_target['data'] and verified_failed['deletedAt']
vpage.evaluate('()=>{IDBObjectStore.prototype.put=window.__atlas33PutOriginal;}')
vpage.locator('.undo-set-delete').evaluate("e=>e.scrollIntoView({block:'center'})")
vpage.locator('.undo-set-delete').click()
vpage.locator('.undo-set-delete').wait_for(state='detached')
verified_restored=next(r for r in native_rows(vpage) if r['kind']=='sets' and r['id']==verified_target['id'])
record('verified-target-restored-local',verified_restored)
assert verified_restored['data']==verified_target['data'] and verified_restored['deletedAt'] is None
capture(vpage,'verified-restored-text2',['.routine-set-table','.training-save-bar'],2)
vpage.get_by_role('button',name='儲存訓練',exact=True).evaluate("e=>e.scrollIntoView({block:'center'})")
capture(vpage,'verified-undo-save-text2-visible',['.training-save-bar>.btn'])
vpage.get_by_role('button',name='儲存訓練',exact=True).click()
vpage.wait_for_timeout(500)
vpage.goto('http://127.0.0.1:19211/#/settings/sync')
vpage.get_by_role('button',name='立即同步',exact=True).click()
vpage.get_by_role('heading',name='已同步',exact=True).wait_for(timeout=15000)
record('verified-sync-complete',{'body':vpage.locator('main').inner_text(),'records':native_rows(vpage),'exchanges':sync_exchanges})
restores=[op for exchange in sync_exchanges for op in exchange['operations'] if op.get('action')=='restore' and op.get('kind')=='sets' and op.get('entityId')==verified_target['id']]
assert len(restores)==1
receipts=[receipt for exchange in sync_exchanges for receipt in exchange['receipts'] if receipt.get('opId')==restores[0]['opId']]
assert receipts and all(receipt['status']=='applied' for receipt in receipts)
record('verified-restore-sync-accepted',{'operation':restores[0],'receipts':receipts})
vpage.set_viewport_size({'width':1440,'height':1000})
vpage.reload()
vpage.wait_for_timeout(300)
snap('verified-sync-complete-screen',p=vpage)
vcontext.close()
verified_fresh_context=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
verified_fresh_page=verified_fresh_context.new_page()
verified_fresh_page.on('pageerror',lambda error: browser_errors.append(str(error)))
verified_fresh_page.goto('http://127.0.0.1:19211')
snap('verified-fresh-signed-out',p=verified_fresh_page)
verified_fresh_page.get_by_role('textbox',name='帳號').fill(verified_account)
verified_fresh_page.get_by_label('密碼',exact=False).fill(vcred['accessCode'])
verified_fresh_page.get_by_role('button',name='登入',exact=True).click()
verified_fresh_page.wait_for_timeout(1200)
verified_fresh_page.goto(verified_session_route)
verified_fresh_page.wait_for_timeout(400)
capture(verified_fresh_page,'verified-fresh-session-desktop',['.routine-set-table','.training-save-bar'])
verified_fresh_page.set_viewport_size({'width':390,'height':844})
capture(verified_fresh_page,'verified-fresh-session-phone',['.routine-set-table','.training-save-bar'])
verified_fresh_page.set_viewport_size({'width':1440,'height':1000})
verified_after=export_native(verified_fresh_page,'native-verified-after')
record('verified-fresh-local-records',native_rows(verified_fresh_page))
verified_fresh_target=next(r for r in verified_after if r['kind']=='sets' and r['id']==verified_target['id'])
record('verified-target-fresh-export',verified_fresh_target)
assert verified_fresh_target['data']==verified_target['data']
assert verified_fresh_target['createdAt']==verified_target['createdAt']
assert verified_fresh_target['deletedAt'] is None
record('verified-browser-errors',browser_errors)
out={'freshSyntheticAccount':verified_account,'sameNativeId':verified_fresh_target['id'],'completeDataEqual':True,'freshExportRecords':len(verified_after),'restoreSyncAccepted':True,'browserErrors':browser_errors}
