from audit import *
files=parse()
audit=read('first-judgments.json')
products={}
class Result:
 def __init__(self,n,actual):
  self.n=n;self.actual=actual;self.evidence=[];self.failures=[];self.blocked=[]
 def evidence_path(self,f):
  if not Path(f).is_file():self.blocked.append(str(f));return False
  if str(f)not in self.evidence:self.evidence.append(str(f))
  return True
 def notes(self,*f):
  for t in f:self.evidence_path(t)
 def native(self,folder,*tags):
  for tag in tags:
   paths=list((folder/'native'/tag).glob('*'))
   if len(paths)!=1:self.blocked.append(str(folder/'native'/tag));continue
   f=paths[0];self.notes(f,'native-comparisons.json')
   if str(f)not in files:self.blocked.append('未解析 '+str(f));continue
   self.require(not files[str(f)]['differences'],str(f)+' '+str(files[str(f)]['differences']))
 def snapshot(self,folder,tag):
  f=folder/(tag+'.json')
  if self.evidence_path(f):
   d=auditjson(f,tag)['differences'];self.require(not d,str(f)+' '+str(d))
 def journey(self,folder):
  f=folder/'journey.json'
  return read(f) if self.evidence_path(f) else []
 def require(self,success,reason):
  if not success:self.failures.append(reason)
 def end(self):
  if self.failures:state='failed';summary='差異為 '+' ｜ '.join(self.failures)
  elif self.blocked:state='blocked';summary='缺少操作記錄 '+'、'.join(self.blocked)
  else:state='passed';summary=self.actual
  return {'number':self.n,'check':tasks[self.n-1],'status':state,'actual':summary,'evidence':self.evidence}
def inputok(log,tag,v):
 for ev,expected_value in [('first character',v[:1]),('entry',v)]:
  if not any(t['event']==ev and t['tag']==tag and t['received']==expected_value and t['focused'] for t in log):return False
 return True
def tagged(log,event,tag):return any(t['event']==event and t.get('tag')==tag for t in log)
def inspect(a):
 root=Path('numbers')/a;d=root/dimensions[0];o=root/'original-9';phones=[root/v for v in dimensions[1:]]
 results=[]
 r=Result(1,'原版先匯入海岸開放日，沿用同一來源及瀏覽器開啟新版。原版儲存值、新版載入值與原生下載均逐欄等於原檔，14 人順序、下午／全部／空查詢、p011 未報到、原兩行備註及 p012 復原項均在。')
 r.snapshot(root,'01-before');r.snapshot(root,'01-after');r.native(root/'upgrade','01-upgrade')
 r.notes(root/'legacy/01-legacy.png',root/'upgrade/01-upgrade.png')
 j=r.journey(root/'upgrade')
 r.require(any(e['event']=='read form'and e['notes']==originalnote and e['checked']is False for e in j),'升級畫面未讀到原兩行備註與未報到')
 results.append(r.end())
 r=Result(2,'全新瀏覽器匯入後直接下載，完整 checkin-desk/v1 和 evening.json 相同。保留 14 人及其順序、被隱藏的上午 7 人、p011 選取和 undo.id=p012。')
 r.native(d,'02-immediate')
 j=r.journey(d);actions=[e['event']for e in j]
 r.require('native download'in actions and 'file input'in actions and actions.index('file input')<actions.index('native download') and next((e['tag']for e in j if e['event']=='native download'),None)=='02-immediate','第一筆匯入與原生下載順序有異')
 results.append(r.end())
 r=Result(3,'復原後只改 p012，王博文恢復未報到、空備註，另外 13 人與篩選相同，undo 清空。再次匯入並確認取代後，下載和原檔一致。')
 r.native(d,'03-undone','03-restored');r.notes(d/'03-undo.png',d/'03-confirm.png',d/'03-restored.png')
 if a=='V14':r.notes(d/'03-undo-pressed.png')
 results.append(r.end())
 r=Result(4,'下午／未報到依序為 p009、p010、p011、p013、p014。Jordan、hARboR 都只有 p009，切回全場／全部再查 Jordan 得 p002、p009。逐步讀取 6 次儲存值，14 人均與原檔一致。')
 m={e['tag']:e for e in r.journey(d) if e['event']=='list'}
 for tag,expected_tickets in [('04-five',['C109','C110','C111','C113','C114']),('04-jordan',['C109']),('04-harbor',['C109']),('04-all-sessions',['C109']),('04-all-status',['C109']),('04-both',['C102','C109'])]:
  got=m.get(tag,{}).get('tickets');r.require(got==expected_tickets,tag+' 實際名單 '+str(got));r.snapshot(d,tag);r.notes(d/(tag+'.png'))
 for tag,v in [('04-jordan','Jordan'),('04-harbor','hARboR'),('04-both','Jordan')]:r.require(inputok(j,tag,v),tag+' 首鍵或完整內容不符')
 r.native(d,'04-both');results.append(r.end())
 r=Result(5,'搜尋李佳怡看到兩人。C103 旁列上午、台灣開放資料社群，C111 旁列下午、海岸公民研究社。開啟 C111 後讀到走道座位及手語翻譯兩行原註，下載選取 p011，p003 及其餘 13 筆原值相同。')
 r.notes(d/'05-duplicate.png',d/'05-open.png',d/'journey.json');r.snapshot(d,'05-duplicate');r.native(d,'05-open')
 rows=m.get('05-duplicate',{});r.require(rows.get('tickets')==['C103','C111'],'同名票號 '+str(rows))
 for i,idx in enumerate([2,10]):
  original=sample['attendees'][idx]
  for k in ['name','ticket','organization','session']:
   r.require(len(rows.get('labels',[]))>i and original[k] in rows['labels'][i],'看不到 '+original[k])
 r.require(any(e['event']=='show details'and e['id']=='C111' and not e['checked'] and e['note']==originalnote for e in j),'未讀到 p011 原值')
 results.append(r.end())
 r=Result(6,'首存僅 p011 改為已報到、兩行備註「已到場，2 人」及「請備字幕」，undo.id=p011 含原值。復原後 14 人逐欄回到原紀錄，再存成功，可接著搜尋 C109。')
 r.snapshot(d,'06-first');r.native(d,'06-first','06-undone','06-redone');r.notes(d/'06-first.png',d/'06-undo.png',d/'06-redone.png',d/'07-query.png',d/'journey.json')
 for v in dimensions:r.notes(Path('visual')/a/v/'active.png')
 r.require(inputok(j,'06-save',editnote)and inputok(j,'06-again',editnote)and inputok(j,'07-query','C109'),'儲存、重做或下一次搜尋未完成')
 if a=='V14':r.notes('visual/V14/320x480/06-undo.png','visual/V14/320x480/failure.png','retry1/V14/320x480/06-undo.png','confirm.cjs')
 results.append(r.end())
 r=Result(7,'下午／全部搜尋 C109，p009 儲存已報到和「已領證件」。復原只撤銷 p009，恢復未報到及空註，查詢仍是 C109，p011 的兩行新註與報到狀態保留，undo=null。')
 r.native(d,'07-saved','07-undone');r.notes(d/'07-query.png',d/'07-saved.png',d/'07-undone.png',d/'journey.json')
 r.require(inputok(j,'07-p009','已領證件'),'p009 備註未輸入');results.append(r.end())
 r=Result(8,'UTF-8 CSV 欄序及值吻合，只有 p008 林浩然、p011 李佳怡、p012 王博文。3 人均為 true，備註依序為已領教材、含逗號與換行的完整新註、空值。另下載完整工作，14 人全數保留。')
 r.native(d,'08-list','08-data');r.notes(d/'08-filter.png')
 results.append(r.end())
 r=Result(9,'下午／全部／空查詢選取 p011，重新載入並關閉分頁再開後下載，14 人中只有 p011 有異，p009 是原值，undo=null。原版匯入再下載一致，7 人 CSV 和 C109 儲存、復原都完成。')
 r.native(d,'09-handoff');r.native(o,'09-complete','09-list','09-original-undo');r.notes(d/'09-selected.png',d/'09-reload.png',d/'09-reopened.png',o/'09-received-first.png',o/'09-original-undo.png')
 r.require(tagged(j,'screenshot','09-reload')and tagged(j,'screenshot','09-reopened'),'缺少重新載入或重開')
 r.require(inputok(r.journey(o),'09-original','已領證件'),'原版開啟後未使用既有控制項')
 results.append(r.end())

 first={'V14':'320×480 自動停在 C111 並呈現兩行，320×568 第二行在下緣。','V03':'手機名單以圖示表示有備註；320×480 要先滑到 C111，再開詳情。','V25':'320×480 的 C111 出現在底端，滑一次後點入看全。','V27':'四種尺寸都可直接點到 C111，320×480 在詳情內讀全兩行。'}[a]
 r=Result(10,'已在四種手機各開一個新環境，先保留首屏。'+first+'開啟 C111 都讀到「已到場，2 人」與「請備字幕」，觸控進欄後改為「已到場，3 人」與「已備字幕」，4 份下載逐欄符合。')
 for ph in phones:
  log=r.journey(ph);r.native(ph,'10-saved');r.notes(ph/'10-received-first.png',ph/'10-reader.png',ph/'10-correct-editing.png',ph/'10-saved.png')
  f=next((i for i,e in enumerate(log)if e['event']=='file input'),-2)
  r.require(f>=0 and f+1<len(log) and log[f+1].get('tag')=='10-received-first',str(ph)+' 未先記錄交接畫面')
  r.require(any(e['event']=='show details'and e['id']=='C111'and e['checked']and e['note']==editnote for e in log),str(ph)+' 未讀回 p011 原交接備註')
  r.require(inputok(log,'10-correct',correction),str(ph)+' 第一字或更正結果有異')
  r.require(any(e['event']=='first field focus'and e['tag']=='10-correct' and e.get('initial') and e['focused'] for e in log),str(ph)+' 觸控未進入備註')
 results.append(r.end())
 r=Result(11,'4 款尺寸各用觸控找 C114、勾選及輸入「補發票卡」。各次儲存下載都只有 p011、p014 與原紀錄相異；復原後 p014 回到未報到、空註，p011 保留 3 人與字幕已備妥的兩行文字，上午 7 人和全部未改欄位相同。')
 for ph in phones:
  log=r.journey(ph);r.native(ph,'11-saved','11-return');r.notes(ph/'11-query.png',ph/'11-reader.png',ph/'11-saved.png',ph/'11-undone.png')
  if a=='V14':r.notes(ph/'11-undone-pressed.png')
  r.require(inputok(log,'11-query','C114')and inputok(log,'11-p014','補發票卡'),str(ph)+' 未完成 C114 輸入')
  r.require(any(e['event']=='toggle'and e['tag']=='11-p014'and e['checked']for e in log)and tagged(log,'screenshot','11-undone'),str(ph)+' 缺少勾選及復原')
 results.append(r.end())
 r=Result(12,'4 份手機交接檔各別匯入全新桌面和原版，共 8 次。完整下載均保留 14 人順序、p011 兩行更正、下午／全部／C114、選取 p014、undo=null。每次 CSV 均只有 p014，接著把 p014 報到並儲存「補發票卡」，8 份新下載也相符。')
 for ph in phones:
  for ver in [a,'original']:
   target=ph/('back-'+ver);log=r.journey(target);r.native(target,'12-complete','12-list','12-next');r.notes(target/'12-received-first.png',target/'12-next.png')
   r.require(inputok(log,'12-ordinary','補發票卡'),str(target)+' 未完成下一位普通報到')
 results.append(r.end())
 return {'checks':results,'passed':sum(c['status']=='passed' for c in results),'failed':sum(c['status']=='failed' for c in results),'blocked':sum(c['status']=='blocked' for c in results)}
for a in aliases:
 products[a]=inspect(a)
 print(a,products[a]['passed'],'passed',[(r['number'],r['status'],r['actual'])for r in products[a]['checks']if r['status']!='passed'])
save('functions.json',{'reviewer':audit['reviewer'],'checkedAt':utc(),'task':'checkin-desk','group':1,'products':products,'tokens':None,'cost':None,'nativeComparisons':'native-comparisons.json','firstAttempts':'adapter-notes.json'})
