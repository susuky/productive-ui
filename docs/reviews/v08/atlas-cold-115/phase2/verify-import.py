log=(E/'http-import.log').open('w')
targetServer=subprocess.Popen(['python3','-B','-m','http.server','24230','--bind','127.0.0.1','--directory',str(W)],stdout=log,stderr=log)
CHILDREN.append(targetServer);globals()['targetServer']=targetServer
targetContext=await p.chromium.launch_persistent_context(str(W/'profile-import'),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':390,'height':844},accept_downloads=True,downloads_path=str(W/'downloads-import'),args=['--no-sandbox'])
CONTEXTS.append(targetContext);globals()['targetContext']=targetContext
targetPage=targetContext.pages[0];globals()['targetPage']=targetPage
await targetPage.goto('http://127.0.0.1:24230/candidate/')
await targetPage.get_by_role('button',name='All',exact=True).click()
blank={'nativeVisibleRepairCount':await targetPage.locator('.repair-row').count(),'visibleEmptyState':await targetPage.locator('.empty').inner_text(),'storage':await targetPage.evaluate('localStorage.getItem("repair-bench-notebook-v1")'),'profileFresh':True,'origin':targetPage.url,'serverPid':targetServer.pid}
await targetPage.screenshot(path=str(E/'fresh-native-import-target-blank.png'))
blankExport=await native_export(targetPage,E/'fresh-blank-native-export.json')
blank['blankWorkspaceId']=blankExport['workspace']['workspaceId']
(E/'fresh-import-blank-state.json').write_text(json.dumps(blank,indent=2))
await targetPage.locator('#backup-menu summary').click()
async with targetPage.expect_file_chooser() as chooser:await targetPage.get_by_role('button',name='Restore backup',exact=True).click()
await (await chooser.value).set_files(str(E/'final-native-export.json'))
await targetPage.get_by_role('dialog',name='Restore this backup?',exact=True).wait_for(state='visible')
pending={'dialogText':await targetPage.get_by_role('dialog').inner_text(),'repairsBeforeConfirmation':await targetPage.locator('.repair-row').count()}
await targetPage.screenshot(path=str(E/'native-import-awaiting-confirmation.png'))
await targetPage.get_by_role('button',name='Restore backup',exact=True).click()
await targetPage.wait_for_function("document.querySelector('#notice').textContent==='Backup restored.'")
await targetPage.get_by_role('button',name='All',exact=True).click()
await targetPage.locator('.repair-row').nth(1).wait_for(state='visible')
pending['completedNotice']=await targetPage.locator('#notice').inner_text()
pending['repairsAfterConfirmation']=await targetPage.locator('.repair-row').count()
(E/'native-import-operation-states.json').write_text(json.dumps(pending,indent=2))
await targetPage.screenshot(path=str(E/'fresh-native-import-completed.png'))
importedUi=await read_all_native(targetPage,sourceExport['workspace']['repairs'])
(E/'fresh-import-complete-ui.json').write_text(json.dumps(importedUi,ensure_ascii=False,indent=2))
again=await native_export(targetPage,E/'fresh-native-re-export.json')
delta=differences(sourceExport,again)
records=sourceExport['workspace']['repairs']
allRecords=[r for r in records]+[t for r in records for t in r['tasks']]+[part for r in records for part in r['parts']]
timestamps=[{'id':r['id'],'createdAt':r['createdAt'],'updatedAt':r['updatedAt']} for r in allRecords]
comparison={'allWorkspaceFieldsExactlyEqual':sourceExport['workspace']==again['workspace'],'allDifferences':delta,'ownerMetadataDifferences':[],'envelopeMetadataDifferences':[x for x in delta if not x['path'].startswith('/workspace')],'recordCount':len(allRecords),'repairCount':len(records),'taskCount':sum(len(r['tasks']) for r in records),'partCount':sum(len(r['parts']) for r in records),'orderedRepairIds':[r['id'] for r in records],'allRecordIds':[r['id'] for r in allRecords],'recordTimestamps':timestamps,'recordTimestampFieldCount':len(timestamps)*2,'relationships':[{'repairId':r['id'],'orderedTaskIds':[t['id'] for t in r['tasks']],'orderedPartIds':[part['id'] for part in r['parts']],'allChildForeignKeysExact':all(child['repairId']==r['id'] for child in r['tasks']+r['parts'])} for r in records],'workspaceIdPreserved':sourceExport['workspace']['workspaceId']==again['workspace']['workspaceId'],'draftsExactlyEqual':sourceExport['workspace']['drafts']==again['workspace']['drafts']}
(E/'native-full-record-comparison.json').write_text(json.dumps(comparison,ensure_ascii=False,indent=2))
print('FRESH_IMPORT_COMPARE',json.dumps(comparison,ensure_ascii=False))
print('IMPORT_CHILD_PROCESSES',targetServer.pid,[line for line in subprocess.run(['ps','-eo','pid,ppid,args'],capture_output=True,text=True).stdout.splitlines() if '--user-data-dir='+str(W/'profile-import') in line and '--type=' not in line])
await targetContext.close();CONTEXTS.remove(targetContext)
targetServer.terminate();await asyncio.to_thread(targetServer.wait,timeout=15)
print('IMPORT_RUNTIME_CLOSED',targetServer.returncode)
