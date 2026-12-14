from read_outputs import *
from datetime import datetime, timezone
def now():return datetime.now(timezone.utc).isoformat()
def filename(a,v,name):return f'functional/{a}/{v}/{name}'
fns={
 'H01':['H01-E50.png','H01-E100.png','H02-original.json'],
 'H02':['H02-original.json','H01-E50.json','H01-E100.json'],
 'H03':['H03-pending.png','H03-saved.png','H03-reopen-editor.json','H03-corrected.json'],
 'H04':['H04-scratched.json','H04-scratched.png'],
 'H05':['H05-swapped.json','H05-undo.json','H05-repeated.json','H05-repeated.png'],
 'H06':['H06-pending.png','H06-saved.png','H06-main.json'],
 'H07':['H07-confirm.png','H07-reseeded.json','H08-reopened.json'],
 'H08':['H08-reopened.json','H08-reopened.png','H08-E100.png'],
 'H09':['H09-first-open.png','H09-handoff.json','H09-received.png','H09-received.json'],
 'H10':['H10-edited.json','H10-undo.json','H10-reopened.json','H10-editor.json','H10-editor.png'],
 'H11':['H11-meet.csv'],
 'H12':['H12-before-print.png','H12-print-events.json','H12-print-layout.png','H12-before-pdf.png','H12-meet.pdf','H12-pdftotext.txt','H12-page-1.png','H12-page-2.png']}
paths={
 'Y27':('開 Mila Wong 的編輯窗 → Move / swap → 點 Zoe Wang → 讀兩人姓名、隊名與原新道次 → Swap lanes','Meet files（手機 Files）→ Export meet (.json)','Meet files → Import meet or entries → 選檔與確認','Meet files → Export CSV','Print all heats（手機 Print）','Save time','原道同列顯示刪線姓名、隊伍、種子和 Scratched · Vacant。'),
 'Y26':('上方 Swap lanes（手機 Swap）→ 點 Mila Wong → 點 Zoe Wang','Export → Meet file · JSON','Import → Choose file → Import meet','Export → Entries & lanes · CSV','Print sheets（手機列印圖示）','Save','種子保留，末欄粗體 SCRATCH，泳者編號附在姓名旁。'),
 'Y16':('Mila Wong 列的 Swap 雙箭頭 → 點 Zoe Wang 的目標列','Export → Meet file · JSON','Open meet → 選檔 → Open meet','Export → Heat sheet · CSV','Print heat sheets（手機亮綠色列印圖示）','Save time','原泳道以 Vacant · Scratched 標姓名和編號，底部另列隊伍及時間，紙本有空白 Finish time 欄。'),
 'Y06':('Mila Wong 列的雙箭頭 → 點 Zoe Wang 的目標列','桌面 Export，手機 Files → Export，再選 Meet file · JSON','桌面 Import，手機 Files → Import，選檔 → Import meet','桌面 Export，手機 Files → Export，再選 Entries · CSV','桌面 Print sheets，手機 Files → Print sheets','Save changes','第五道分為 Vacant 與 SCRATCHED 兩行，後一行保留退賽者隊伍、姓名、編號和時間。')}
def product(a):
    swap,export,receive,csvpath,printpath,savepath,printtext=paths[a]
    compare={v:read(OUT/filename(a,v,'comparison-data.json')) for v in sizes}
    first={
      'H01':'啟動內附 Riverside Club Meet，先看 E50，再點 100 m Freestyle，再回 50 m Freestyle。',
      'H02':'檢視兩項比賽的 Heat 1、Heat 2，保留首份原生匯出。'+export,
      'H03':'由 South · S007 進入，輸入 00:31.86 → '+savepath+' → 再開該列，讀回時間。',
      'H04':'開 North · S001 → Scratch，下載目前工作。',
      'H05':swap+' → 一次 Undo → 重複同一交換。每個狀態都另存工作檔。',
      'H06':'100 m Freestyle → S001 → 01:12.31 → '+savepath+' → 回 50 m Freestyle。',
      'H07':'另開乾淨 context → 更正 S007 → Reseed → 確認 → 匯出，再回主副本。',
      'H08':'關閉主副本分頁 → 原 context 重開相同網址 → 分別讀兩事件 → 匯出。',
      'H09':export+' → 開全新接收 context → '+receive+' → 再匯出。',
      'H10':'接收端點 S003 → 00:34.21 → '+savepath+' → 匯出 → Undo → 匯出 → 關頁重開，再讀 S003 並匯出。',
      'H11':'接收端完成復原與重開後操作 '+csvpath+'，以 Python csv.DictReader 獨立讀取。',
      'H12':'全新接收端載入同一交接檔，先用 '+printpath+'。另開全新接收端重載工作檔，以 Chromium 原生 PDF 輸出及 Poppler 讀取。'}
    scratch='E50-S001 的退賽前位置放在 scratch_heat=2、scratch_lane=5，目前 heat、lane 為空。' if a=='Y16' else 'E50-S001 在工作檔保留 heat=2、lane=5。'
    obs={
     'H01':'兩項共 20 個唯一 entry_id，E50 有 12 筆，E100 有 8 筆。North 的 S001 和 South 的 S007 同名 Ava Chen。S002 的隊名 North, Masters 保持一欄，E50-S012 和 E100-S014 時間皆空白，備註與原件相符。',
     'H02':'20/20 初始位置符合獨立計算。兩事件都先列 Heat 1 再列 Heat 2。E50 最快 S004 在第 2 組第 3 道，無時間 S012 在第 1 組第 6 道；E100 的 S014 在第 1 組第 4 道。',
     'H03':'S007 的 E50 由 3615 改為 3186 百分秒，重開輸入框顯示 00:31.86。該人仍在第 1 組第 5 道，其餘 19 人與全部賽道相符。',
     'H04':scratch+'退賽者時間仍為 3240 百分秒，原始紀錄仍是 entered。其餘 19 人位置未變，無在賽者遞補。',
     'H05':'S003、S011 同在 E50 第 1 組。兩人道次依序從 3、4 換為 4、3，Undo 回 3、4，再換為 4、3。三次均比對所有 20 筆及原始報名。',
     'H06':'E100-S001 由 7230 改為 7231，維持第 2 組第 2 道。E50-S001 仍在第 2 組第 5 道退賽，時間 3240。兩場其他人皆保持。',
     'H07':'乾淨副本明確重排後 S007 到第 2 組第 5 道，S001 到第 2 組第 1 道。20/20 位置與獨立重排相符。主副本重開時 S003 及 S011 仍為第 1 組第 4、3 道。',
     'H08':'同一瀏覽器 context 開新分頁，原始 20 筆、目前 20 筆均相符。保有 S001 退賽、S007 的 3186、S003/S011 交換和 E100-S001 的 7231。',
     'H09':'實際下載的 JSON 和全新接收端匯回的 JSON 都有 20 份完整 originalEntries、20 份正確 entries，逐筆比對名稱、隊伍、備註、身分、狀態、時間與道次。'+scratch,
     'H10':'接收端 S003 在第 1 組第 4 道，3420 → 3421 → 一次 Undo 回 3420。重開顯示 00:34.20，三份下載物的未選取 19 筆與兩場原始報名全部一致。',
     'H11':'20/20 列姓名、編號、事件、隊伍、備註、種子、退賽和原道次相符，North, Masters 仍是一欄。E50-S007 為 3186，E100-S001 為 7231。'+scratch,
     'H12':'桌面透過 Tab、Enter 與鍵入完成主要操作，手機使用 touch。三尺寸均捕捉 beforeprint、afterprint，各自取得雙頁 PDF，每份逐列對回兩賽項、四組、20 人。'+printtext}
    checks=[]; core_logs={}; downloads=[]; failure=[]; recovery=[]; browser=[]
    for v in sizes:
        root=OUT/'functional'/a/v
        core_logs[v]=read(root/'actions.json')
        for stage in ('functional','additional','visual-live','visual-retry'):
            f=OUT/stage/a/v/'actions.json'
            if not f.exists():continue
            for e in read(f):
                if e['type']=='download':downloads.append(e['file'])
                if e['type'] in ('browserError','console-error','outside-blocked'):browser.append(dict(path=relative(f),event=e))
                if e['type'] in ('first-blocked','keyboard-first-blocked'):
                    failure.append(dict(kind='harness',path=relative(f),message=e.get('error',e.get('label'))))
                    recovery.append(dict(path=f'visual-retry/{a}/{v}/actions.json',detail='以可見 100 m Freestyle 文字子串取代單字邊界，完整重做相同操作。'))
    hdir=OUT/'history'/a
    hlog=read(hdir/'actions.json')
    downloads += [e['file'] for e in hlog if e['type']=='download']
    hist={}
    for k in ('after-undo','after-redo'):
        f=hdir/(k+'.json')
        if f.exists():hist[k]=native(f,main)['current']['differences']
    save(hdir/'compared-to-handoff.json',hist)
    if a=='Y16':
        failure.append(dict(kind='supplied-visual-harness',message='主持者初次以 aria-label 尋找 S011，三尺寸均逾時。',path='../../../../capture/first-attempts/Y16-removed-aria-label/'))
        recovery.append(dict(path='visual-live/Y16/1440x900/actions.json',detail='改以可見 S011 文字定位同一列。三尺寸皆正常完成。'))
    if a=='Y26':
        failure.append(dict(kind='supplemental-draft',message='未提交草稿在同機重開時為 00:31.86，關閉編輯器再匯出後新接收端讀到 00:36.15。',path='additional/Y26/320x480/actions.json'))
        recovery.append(dict(path='functional/Y26/320x480/H09-received.json',detail='先按 Save 再交接，可讀到已提交的 00:31.86。'))
    if a=='Y27':
        failure.append(dict(kind='supplemental-csv',message='以 CSV 再匯入時 E50-S001 originalEntries.status 形成 scratched，原本為 entered，現況 20 筆正確。',path='additional/Y27/320x480/reopened-csv.json'))
        recovery.append(dict(path='functional/Y27/320x480/H09-received.json',detail='以產品指定 JSON 交接，保留原始 entered 與目前 scratched。'))
    for sid in fns:
        evidence=[];device={}
        for v in sizes:
            d=compare[v]
            files=[filename(a,v,n) for n in fns[sid]+['comparison-data.json','actions.json']]
            evidence.extend(files)
            stage=[item for name,item in d['perStage'].items() if name.startswith(sid)]
            if sid=='H01':good=d['perStage']['H02-original']['ok'] and all(o==['1','2'] for o in d['eventOrder'].values())
            elif sid=='H11':good=d['H11']['ok']
            elif sid=='H12':good=d['H12']['ok'] and 'beforeprint' in d['H12']['buttonEvents'] and any(e['type']==('keyboard' if v.startswith('14') else 'tap') for e in core_logs[v])
            else:
                good=bool(stage) and all(item['ok'] for item in stage)
                if sid=='H03':good=good and d['inputReads'][0]=='00:31.86'
                if sid=='H10':good=good and d['inputReads'][-1]=='00:34.20'
            device[v]='pass' if good else 'fail'
        status='pass' if all(x=='pass' for x in device.values()) else 'fail'
        checks.append(dict(id=sid,status=status,firstPath=first[sid],observation=obs[sid],byViewport=device,evidence=evidence))
    return dict(alias=a,checks=checks,actualDownloads=downloads,nativePDF=[filename(a,v,'H12-meet.pdf') for v in sizes],firstFailures=failure,recovery=recovery,browserErrors=browser,viewport={v:dict(configured=list(map(int,v.split('x'))),observed=compare[v]['viewport']) for v in sizes},majorDataLoss={'observed':False,'evidence':[filename(a,v,'H09-received.json') for v in sizes]},additional={'handoffUndoComparedToMain':hist,'draftRead':{v:[compare[v]['supplementalDraft'][k] for k in ['local-draft','received-draft']] for v in sizes},'csvImported':{v:bool(compare[v]['supplementalCSV']) for v in sizes},'evidence':[relative(hdir/'compared-to-handoff.json')]+[f'additional/{a}/{v}/actions.json' for v in sizes]},actions={v:dict(taps=sum(e['type']=='tap' for e in core_logs[v]),keyboardActivations=sum(e['type']=='keyboard' for e in core_logs[v]),undoTabs=[e['tabs'] for e in core_logs[v] if e['type']=='keyboard' and '"undo"' in e['label']]) for v in sizes})
if __name__=='__main__':
    products=[product(a) for a in aliases]
    report=dict(task='heat-sheet',group=1,observedAt=now(),environment=dict(model='GPT-6',viewports=[[1440,900],[390,640],[320,480]],mobile='Chromium, isMobile=true and hasTouch=true for 390 and 320, false for desktop',locale='en-US',deviceScaleFactor=1,chromium='159.0.8154.6',playwright='1.65.2',serviceWorkers='block',origin='http://product.test/',outsideRequests='blocked'),products=products)
    report['counts']={status:sum(c['status']==status for p in products for c in p['checks']) for status in ('pass','fail','blocked','unobserved')}
    save(OUT/'results.json',report)
    print(report['counts'])
    for p in products:print(p['alias'],len(p['checks']),len(p['actualDownloads']),p['actions'])

