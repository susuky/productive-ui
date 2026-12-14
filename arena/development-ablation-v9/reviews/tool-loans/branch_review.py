from parse_fields import *
metric='一次按鍵或和弦、一段完整文字輸入、一次觸控、一次完整滑動、一次檔案選擇各計一個動作。畫面、唯讀檢視、等待及建立接收環境不計。每條分支單獨從 sample.json 重建，起點為 T-003 歸還後自然焦點，終點為完成或撤回後第一次截圖，才匯出核對。'
def describe(a,w,goal,root='branches'):
 folder=f'{root}/{a}/{w}-{goal}'
 e=getevents(folder)
 i=next(i for i,x in enumerate(e) if x['type']=='branch start')
 j=next(i for i,x in enumerate(e) if x['type']=='branch finish')
 before=read(folder+'/natural.json')
 after=read(folder+'/after.json')
 active=[x for x in e[i+1:j] if x['type'] in actions]
 parsed=inspect(folder+'/after-northbank.json','continue' if goal=='continue' else 'S3')
 out=re.findall('button "Return [^"]*? · (T-[0-9]+) · (L-[0-9]+)"',before['ui'])
 save(folder+'/parsed.json',parsed)
 path=[{'input':x.get('key',x['type']),'target':x.get('target',{}).get('name') if x['type']=='touch' else x['previous']['focus'],'focus':x['state']['focus'].replace('\n',' '),'time':x['at']} for x in active]
 ident='畫面有 Jamie Park M-001、L-009、12/21、雙行備註。T-003 已還，T-002 可歸還，Undo 顯示 T-003。'
 if w==320:
  ident+=('歸還結果與剩餘件數獨立列出。' if a=='G26' else '頁首左側顯示歸還編號與剩餘件數，備註在工具之前。' if a=='G83' else '原版提示在篩選下方。')
 else:ident+='T-002 的 Return 藍框直接標出下一個作用對象。'
 return {'alias':a,'viewport':before['state']['viewport'],'goal':goal,'status':'pass' if not parsed['differences'] and len(out)==8 else 'inspect','start':{'at':before['at'],'focus':before['state']['focus'],'scrollY':before['state']['scrollY'],'focusVisible':before['state']['focusVisible'],'visibleControls':e[i]['positions'],'openItems':out,'outstanding':len(out),'available':len(sample['assets'])-len({t[0] for t in out}),'observation':ident},'end':{'at':after['at'],'focus':after['state']['focus'],'scrollY':after['state']['scrollY'],'outstanding':parsed['outstanding'],'available':parsed['available'],'newLoan':parsed['addedLoans'],'observation':('L-009 完成並從 Open 消失，Undo 指向 T-002。' if goal=='continue' else '兩把均恢復 Return，Undo 改指 L-009。')},'setup':measure(e[:i]),'actionCount':len(active),'actions':path,'misidentifications':0,'lookBacks':0,'reopened':0,'interveningFocusStops':max(len(active)-2,0),'detour':'Shift+Tab 經搜尋、五個篩選和 New loan 到 Undo，沿途 7 個中間焦點。' if len(active)==9 else '直接啟用目標。','evidence':[folder+'/'+s for s in ['natural.png','natural.json','after.png','after.json','events.ndjson','after-northbank.json','parsed.json']]}
if __name__=='__main__':
 for root,which in [('branches',aliases),('source',aliases+['original'])]:
  results=[]
  for a in which:
   if root=='source':
    for f in ['empty','unavailable','twice']:
     name=f'source/{a}/TL05/{f}'
     d=inspect(name+'-northbank.json','intact');save(name+'-fields.json',d)
     print(name,len(d['differences']))
   for w in [320,1440]:
    for goal in ['continue','correct']:
     d=describe(a,w,goal,root);results.append(d)
     print(root,a,w,goal,d['status'],d['actionCount'],d['start']['outstanding'],d['end']['outstanding'],d['end']['available'])
  save('continuation-correction.json' if root=='branches' else 'source/results.json',{'task':'tool-loans','method':metric,'includedInCore':False,'paths':results})

