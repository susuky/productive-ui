# Neutral reproduction steps

## Scope and setup

Candidate: /home/nvidia/ping/productive-ui/docs/reviews/v08/sole-skill-cold-317/final-source/

Full input: /home/nvidia/ping/productive-ui/evidence/v08/sole-skill-cold-317/input-native-work.json

D=docs/reviews/v08/novice-product-cold-324  
E=evidence/v08/novice-product-cold-324  
W=.artifacts/novice-product-cold-324

Use reviewer-owned fresh profiles and ports. Existing profiles/downloads are evidence. Do not modify candidate.

1. Serve final-source using python3 -m http.server on a private loopback port.
2. Independently spawn installed full Chrome for Testing159.0.8154.6 at /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome, with a fresh user-data-dir, remote debugging and about:blank.
3. Attach installed Playwright1.65.2 using chromium.connectOverCDP. Keep only one Chrome active.
4. Start trace with screenshots/snapshots. At browser-levelCDP enable Browser.setDownloadBehavior with eventsEnabled=true and a distinct directory for each checkpoint. Retain completed.filePath files.

W/controller.cjs contains the controller. E/actions.jsonl preserves exact executed actions; E/actions the results; E/failures the original exploratory failures. Follow the UI actually shown at each step.

## First views and original work

1. Before import capture1440x900,390x844,320x740. Seal first-impression judgment.
2. 資料→還原工作室備份: choose complete input.
3. Read each order,expand客人交代、交付約定、工作紀錄,read all payments.
4. 陳若晴→繼續編輯: read original draft. Escape and observe returned focus.
5. Download originals through links; compare completed physical files directly with input bytes.
6. Native-export the workspace and compare full orders,drafts,history,undo,redo.

## New native multi-roll work

1. At390px接件: enter new customer,contact,due,collection,long note.
2. Fill first roll's stock,process,scan,price,notes; attach originals.
3. Actual touchStart/touchEnd on再加一卷; fill second roll with different requirements and attachments.
4. Escape,reload,continue intake,verify two rolls and attachments. Keyboard-save.
5. Modify requirements through修改; revise price through編輯工作單. Save,Undo,Redo; read totals.
6. Record deposit and balance with distinct methods and notes.
7. Advance each roll收件→沖片→掃描→待交付; download交付包; mark each delivered through its confirmation.
8. Open the downloaded physicalHTML viafile:// in separate tab; read content,download originals and compare bytes.

## Keyboard,touch,200%

1. Use Tab,Enter,Escape,text input and record focus; activate Undo/Redo usingEnter.
2. Use Input.dispatchTouchEvent for touch.
3. Fixed-root text200: save original computed font-size,html16px,all text original*2. Capture1440/320 detail and320 form.
4. Reset; root+text200:html32px,text original*2. Capture matching states and scroll dimensions.
5. Reset; Chrome settingsAppearance→Page zoom200%. ConfirmDPR2,root/body16px,physical1440→layout720 andphysical640→layout320. Capture editable form,reset100%.

## Offline cold start

1. Ensure SWactive; native-export checkpoint.
2. Stop trace,close Chrome,all owned product servers/controllers; drain.
3. Record zero owned processes and refused ownedports.
4. Start controller and Chrome sameprofile withabout:blank; productserver stays off.
5. Record original navigator before/after native context.setOffline(true),before any productnavigation; never override navigator.
6. Navigate once to sameorigin; record raw navigator.
7. Same page:Network.setBypassServiceWorker({bypass:true}),fetch unique path withcache:no-store; retain actual requestfailed. Restore SWrouting.
8. Read work,native-download originals,native-export and compare all state/files. Close Chrome/trace.

## Two empty-profile native restores

1. Reopen owned staticserver. Choose a nonexistent profile; record existedBeforeLaunch=false.
2. Open product,native-export emptyworkspace before import. Verify all businesscollections/files empty.
3. Native-restore maincheckpoint,then re-export to distinct directory. Compare every fullstatekey,metadata/order-roll associations and filebytes.
4. Read olddraft/history. Create another completework with all businessfields,originals,payment,progress,deliverypackage and deliveredstatus.
5. Make thenUndo a noteupdate so one actualredo remains. Native-export expandedcheckpoint; closeChrome/trace.
6. Start second nonexistentprofile; exportempty,restoreexpandedcheckpoint,re-export.
7. Compare allstate includingnonemptyredo and everyfilebyte. KeyboardRedo/Undo; read all notes,payments,history,draft; download all originals toper-order directories.
8. CloseChrome/trace,server/controller. Drain output and record absentownedprocesses/refusedports.

Use direct completefield and bytecomparison. No checksums/fingerprints needed. See EVIDENCE-INDEX for recordedresults and originalframes.
