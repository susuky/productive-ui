from readback import *
from copy import deepcopy
from collections import Counter
def write(f,d):
 with open(f,'x') as fd:fd.write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
r=load('../../review-format.json')
template=r['products'].pop()
r.update(group=3,startedAt=Path('started-utc.txt').read_text().strip(),visualSavedAt=v['savedAt'],functionalStartedAt=Path('functional-started-utc.txt').read_text().strip(),actualOrder=v['actualOrder'],requestedModel=None,requestedReasoning=None)
r['environment']={'node':'24.15.0','playwright':'1.65.2','chromium':'159.0.8154.6','executablePath':'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','locale':'en-US','deviceScaleFactor':1,'serviceWorkers':'block','gpu':False,'headless':True,'origin':'http://127.0.0.1:39477','network':'同源指定路徑及本機 Blob，外部請求封鎖','viewports':[{'width':w,'height':h,'isMobile':w<500,'hasTouch':w<500} for w,h in [(1440,900),(390,640),(320,480)]],'receivers':'原版編輯器和導覽各用獨立新工作階段，與來源檔相同尺寸。','evidenceRoot':'review/group-3/','input':'桌面用鍵盤，手機用觸控與中文輸入，選單先觸控再選取項目。'}
notes={
'T01':'原版存下 guide.intro 草稿後換入口，可聚焦編輯「館員的備註」。另開新環境讀入冬季繁中原卡，20 條中 12 核准、5 草稿、3 空白，舊稿與原卡各自下載均吻合。',
'T02':'草稿清單含問候、站序、觀展提示、燈籠故事與鐘的說明共 5 條。以 Welcome 縮到問候，可讀舊譯「嗨，{guest}！」及訪客名字的用途。',
'T03':'「午安！」留在編輯區並指出缺少 {guest}。補為「午安，{guest}！」後進度升至 13，問候退出待審草稿。',
'T04':'Undo 後回到 12 筆核准，Welcome 查詢重新顯示原草稿。Redo 後 13 筆核准，可從全部項目讀到新問候。',
'T05':'從 3 筆空白找到明信片，存「冬港明信片」後空白剩 2、核准維持 13。草稿清單可找回，核准升為 14。下載比對保留原附註。',
'T06':'核准「共 {total} 站，目前第 {index} 站」後，已核准 15、草稿 3、空白 2，下載全欄吻合。',
'T07':'清除後 14 筆核准，復原明信片後 15 筆。取消 temporary 後館名為「燈塔館」。關頁重開下載，三筆修改與原本 17 筆皆保留。',
'T08':'實際下載 gallery-catalog/1，4 項頂層資料、筆數及 20 × 5 欄正確。全新原版接手後核准「港口的三件藏品。」，再下載核對，核准共 16。',
'T09':'於原交接工作階段下載 zh-Hant 語言包。20 鍵逐一吻合，15 個已核准譯文、5 個英文原文，導言仍為英文。',
'T10':'獨立導覽載入下載檔後顯示「午安，Mina！」及第一站英文故事。第二站明信片、站序與「紙上的墨與鹽。」吻合，第三站為黃銅鐘與 End of tour，返回第二站內容完整。',
'T11':'切換原版 fr.json 後，20 筆中 15 核准、3 草稿、2 空白，搜尋 guide.hello 讀到 Bienvenue, {guest} !，清單及下載無繁中殘留。'}
for a in v['actualOrder']:
 prod=deepcopy(template);prod['alias']=a
 obs={}
 for s in v['captureOrder']:
  d=Path('core',a,s);obs[s]=audit(d)
 for ch in prod['checks']:
  t=ch['id'];dep={'T03':['T04-approved.json'],'T05':['T06-three-readback.json'],'T07':['T08-catalog-readback.json'],'T10':['T09-pack-readback.json']}.get(t,[])
  txt=[]
  for ob in ch['designatedViewportObservations']:
   s='x'.join(map(str,ob['viewport']));d=Path('core',a,s)
   if obs[s][t]:raise ValueError((a,t,s,obs[s][t]))
   ev=[str(d/'actions.ndjson')]+[str(f) for f in sorted(d.glob(t+'*')) if f.is_file()]+[str(d/f) for f in dep]
   for f in sorted(d.glob(t+'*-readback.json')):ev.append(load(f)['file'])
   for f in dep:
    if f.endswith('readback.json'):ev.append(load(d/f)['file'])
   ob.update(status='passed',observation=notes.get(t,''),evidence=ev,actualViewport=load(d/'T01-candidate.json')['viewport'])
   if t=='T12':
    c=load(d/'T12-cost.json')
    ob['operations']={k:c[k] for k in ['entry','series','total','baseline','saved']}
    ob['observation']='依序讀過問候、站序、提示後逐項核准。原字串保留，僅三筆狀態轉為核准，重開後 15 核准、2 草稿、3 空白。進入 {entry} 次，連續處理 {series} 次，合計 {total} 次，較原版 {baseline} 次少 {saved} 次。'.format(**c)
    txt.append(f"{s} 為 {c['entry']} + {c['series']}，少 {c['saved']} 次")
   if t=='T12' and a=='Z20' and s=='1440x900':
    ob['firstInterruption']='狀態選單選取 Draft 後按 Alt+R，未進入連續校閱。'
    ob['recovery']='用兩次 Tab 與 Enter 進入首筆，之後每筆 Ctrl+Enter 核准。後兩筆均直接按 Enter 開啟，重新定位按鍵為零。'
    ob['observation']+=ob['firstInterruption']+ob['recovery']
   if t=='T04' and a=='Z17':
    ob['observation']+='重做自動切至 All，Welcome 搜尋保留。'
   if t=='T11' and a=='Z27' and s=='320x480':
    ob['observation']+='表頭顯示 French，編輯器標示 fr。'
   if t=='T05' and a=='Z27' and s=='1440x900':
    ob['firstInterruption']='進入空白清單後，鍵盤 Tab 多次循環仍未聚焦明信片列。'
    ob['recovery']='在同一頁用 Ctrl+K 搜尋 card.title，存成草稿，清空搜尋再切到 Draft 完成核准。'
    ob['observation']+=ob['firstInterruption']+ob['recovery']
    ev.extend(str(p) for p in d.glob('blocked-*.png'))
  ch['status']='passed' if all(o['status']=='passed' for o in ch['designatedViewportObservations']) else ('failed' if any(o['status']=='failed' for o in ch['designatedViewportObservations']) else 'blocked')
  ch['evidence']=[o['evidence'][0] for o in ch['designatedViewportObservations']]
  ch['observation']=notes[t] if t in notes else '三條均逐一核閱，僅狀態改變。'+'，'.join(txt)+'。'
 prod['majorDataLoss']={'observed':False,'evidence':[str(Path('core',a,s,'T08-catalog-readback.json')) for s in v['captureOrder']]}
 r['products'].append(prod)
r['savedAt']=time()
print('status',Counter(o['status'] for q in r['products'] for c in q['checks'] for o in c['designatedViewportObservations']))
write('results.json',r)

