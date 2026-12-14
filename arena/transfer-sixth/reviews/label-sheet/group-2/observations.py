from geometry import *
from collections import Counter
import sys
from datetime import datetime,timezone
def rel(f):return str(f.relative_to(base))
def events(folder):return read(folder/'events.json')['events']
def states(folder):return {e['name']:e for e in events(folder) if e['action']=='read'}
def shown(e,d,i,j):
 page=d['pages'][i];s=page['stickers'][j]
 fields=e['fields'].copy()
 for k in ('x','y','width','height','rotation'):
  try:fields[k]=float(fields[k])
  except:return False
 return e['page']==page['name'] and e['index']==j+1 and same(fields,{k:s[k] for k in ('x','y','width','height','rotation','text','date')}) and [r[0] for r in e['art']]==[t['id'] for t in page['stickers']]
def downloaded(folder,k):return read(folder/(k+'.json'))
def direct(folder,k,d,i,j,selection=True):
 obj=downloaded(folder,k);pg=d['pages'][i]
 return same(native(obj),d) and (not selection or sheet(obj)=={'page':pg['id'],'sticker':pg['stickers'][j]['id']}) and shown(states(folder)[k],d,i,j)
def inspect_geometry(d,e,name=None):
 g=geom(native(d));pg=d['pages'][0];f=g[pg['id']];valid=True
 for row,s,node in zip(e['rows'],pg['stickers'],e['art']):
  warning=row[2];target=f['items'][s['id']]
  valid&=('outside' in warning.lower())==target['outside'] and ('overlap' in warning.lower())==bool(target['overlap'])
  for i,other in enumerate(pg['stickers']):
   if other['id'] in target['overlap']:valid&=('#'+str(i+1)) in warning
  transform=[float(n) for n in re.findall(r'-?\d+(?:\.\d+)?',node[1])]
  valid&=same(transform,[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2])
 flagcount=int((re.match(r'\d+',e['status']) or ['0'])[0]);valid&=flagcount==len(f['flags'])
 if name:valid&=same(oracle(g),solution[name])
 return dict(result=g,status=e['status'],warning=e['warning'],flagsMatch=valid)
def check(a,w,run,out):
 b=run['baseline']/a/w/'transfer';ed=run['edit']/a/w/'source';r=run['receive']/a/w;x=run['extra']/a/w;s=run['stack']/a/w/'lower';ar=run['art']/a/w/'art.json'
 drawings=read(ar);z=states(ed);bs=states(b);cases=[];geomvals={};ev=events(ed)
 def add(n,ok,obs,files,first):
  cases.append(dict(id='L%02d'%n,status='pass' if ok else 'fail',observation=obs,firstPath=first,evidence=[rel(f) for f in files]))
 old=modified(sample,1,4,text='Volunteer, 北側')
 m=direct(b,'02-original-saved',old,1,4,False) and direct(b,'03-migrated',old,1,4) and same(native(downloaded(b,'01-original-front')),sample)
 for k,d,i,j in [('04-rotate',modified(old,1,4,rotation=90),1,4),('05-undo',old,1,4),('06-date',modified(old,1,4,date='2027-06-12'),1,4),('07-undo-date',old,1,4),('10-undo-import',old,0,0)]:m&=direct(b,k,d,i,j)
 m&=all(drawings[k]['ok'] for k in ['host-front','host-print','host-spare','updated-spare','updated-print','updated-front'])
 add(1,m,'舊版兩頁共 14 張。重開新版停於 Spare #5，Volunteer, 北側，X=132、Y=72。右旋 90°、日期修改及匯入各以一次 Undo 還原。新舊兩頁圖文相同。',[b/'events.json',b/'02-original-saved.json',b/'03-migrated.json',b/'03-migrated.png',b/'10-undo-import.json',ar],'原版 Spare → Volunteer → Text → Save → 同 context 與 http://product.test/ 切換供檔 → Reload → 匯出及操作舊工具')
 ok=direct(ed,'02-import',given,0,0) and shown(z['03-2027-05-10'],given,0,1) and shown(z['03-back'],given,1,0)
 add(2,ok,'匯出保有 7+2 張。前頁 #1、#2 及背頁 #1 分別為 5/9、5/10、5/11，重複 ticket-a 各留原頁。',[ed/'02-import.json',ed/'02-import.png',ed/'03-2027-05-10.png',ed/'03-back.png',ed/'events.json'],'專案選單 → Import JSON → label-project.json → 前頁依日期查找 → Back')
 moved=modified(given,0,1,x=90)
 statesList=[('02-import',given,'original'),('04-x90',moved,'afterMove'),('05-angle',modified(moved,0,3,rotation=35),None),('05-width',modified(moved,0,3,rotation=35,width=44.5),None),('05-shape',final,'afterShape'),('05-y85',modified(final,0,3,y=85),'afterY85'),('05-restore-y',final,'afterShape'),('05-x72',modified(final,0,3,x=72),'afterX72'),('05-restore-x',final,'afterShape')]
 for k,d,n in statesList:geomvals[k]=inspect_geometry(downloaded(ed,k),z[k],n)
 gf=out/(a+'-'+w+'-geometry.json');save(gf,geomvals)
 ok=geomvals['02-import']['flagsMatch'] and all(shown(z['03-'+k],given,0,j) for j,k in enumerate(['2027-05-10','Crew','Stage','Guide','touch-a','touch-b'],1))
 add(3,ok,'兩個 Entry 交疊 198 mm²。Crew 與 Stage 交疊 81.979350 mm²。Guide 左緣 X=3，超出 5 mm 安全線 2 mm。兩張 Desk 交集為零。畫面標記 #1–5，共五張。',[gf,ed/'02-import.png',ed/'03-Guide.png',ed/'03-touch-a.png',ed/'03-touch-b.png',ed/'events.json'],'逐項選擇清單與紙上的兩張 Desk，讀警示文字、圖形及下載檔')
 ok=direct(ed,'04-x90',moved,0,1) and geomvals['04-x90']['flagsMatch']
 add(4,ok,'只改前頁 #2，X 74 → 90，Y=18。與 #1 間距 10 mm，剩 #3、#4、#5 三張。',[ed/'04-pending.png',ed/'04-x90.json',ed/'04-x90.png',gf],'選 2027-05-10 → X 輸入 90 → Tab → Export JSON')
 ok=all(direct(ed,k,d,0,3) and geomvals[k]['flagsMatch'] for k,d,n in statesList[2:])
 add(5,ok,'Stage 中心 (86.25,114.625)，35°、44.5×23.25 mm。與 Crew 交疊 66.582929 → 0 → 66.582929 → 5.760942 → 66.582929 mm²，警示 3 → 1 → 3 → 3 → 3。',[gf,ed/'events.json']+[ed/(k+t) for k,d,n in statesList[2:] for t in ['.json','.png']],'Stage → Rotation → Width → Height → Y=85 → Undo → X=72 → Undo，各步下載')
 drag=downloaded(ed,'06-drag')['pages'][0]['stickers'][1];pt=(drag['x'],drag['y'])
 ok=pt!=(90,18) and direct(ed,'06-drag',modified(final,0,1,x=pt[0],y=pt[1]),0,1) and direct(ed,'06-drag-undo',final,0,1) and direct(ed,'06-text',modified(final,0,1,text='Entry, 東側'),0,1) and direct(ed,'06-text-undo',final,0,1)
 add(6,ok,'#2 由 (90,18) 拖至 '+str(pt)+'，一次 Undo 回原位。改 Entry, 東側再一次 Undo 回 Entry，前頁 #1 與背頁未變。',[ed/'events.json']+sorted(ed.glob('06-*.json')),'清單選前頁 #2 → 拖中心 → Undo → Text → 修改 → Undo')
 ok=shown(z['07-first'],final,0,0) and shown(z['07-return'],final,0,1) and all(shown(z[k],modified(final,0,1,x=v),0,1) for k,v in [('07-change',91),('07-another',92)]) and all(direct(ed,k,final,0,1) for k in ['07-undo','07-undo-again'])
 tabs=[len(e['list'])-1 for e in ev if e['action']=='tab-order']
 if w=='1440':ok&=len(tabs)==2 and all(z[k]['focus'].startswith('INPUT x') for k in ('focus-91','focus-92'))
 add(7,ok,'#1 切回 #2，X 90 → 91 → 90 → 92 → 90。'+('兩次從現有焦點到 X 各按 Tab '+str(tabs)+' 次，輸入後焦點到 Y。' if w=='1440' else '清單、數值與 Undo 皆可用觸控。'),[ed/'events.json',ed/'07-change.png',ed/'07-undo.json',ed/'07-another.png',ed/'07-undo-again.json'],'依日期來回選擇 → '+('Tab 至 X → Ctrl+A、逐鍵輸入 → Tab → Ctrl+Z，重複' if w=='1440' else '點 X 編輯 → Tab → 點 Undo，重複'))
 ok8=ok9=ok10=ok12=True;files8=[];files9=[];files10=[];files11=[ar];files12=[ar];pdfErrors=[]
 for i,side in enumerate(['Front','Back']):
  j=[3,0][i]
  for k in ['08-saved-'+side,'08-reopened-'+side]:
   ok8&=direct(ed,k,final,i,j);files8.extend([ed/(k+'.json'),ed/(k+'.png')])
  c=r/('continue-'+side);pr=r/('print-'+side);pdf=r/('pdf-'+side)
  ok9&=direct(c,'09-untouched',final,i,j) and direct(ed,'08-reopened-'+side,final,i,j) and all(shown(states(cl)['09-received'],final,i,j) for cl in [pr,pdf])
  files9.extend([ed/('08-reopened-'+side+'.json'),c/'events.json',c/'09-untouched.json',c/'09-untouched.png',pr/'09-received.png',pdf/'09-received.png'])
  for k,d in [('10-edit',modified(final,i,j,x=[64.25,20.25][i])),('10-undo',final),('10-saved',final)]:
   ok10&=direct(c,k,d,i,j);files10.append(c/(k+'.json'))
  files11.extend([ed/(side+'.svg'),c/(side+'.svg'),ar.parent/('receiver-'+side+'-svg.png')])
  for name,place in [('source',ed),('receiver',pr)]:
   observations=[q for q in events(place) if q['action']=='Print' and q['name']==side]
   ok12&=len(observations)==1 and observations[0]['pre']==0 and observations[0]['svg'] and 'before' in observations[0]['times']
   files12.extend([place/'events.json',place/(side+'-print.svg')])
   pdfloc=ed if name=='source' else pdf
   files12.extend([pdfloc/(side+'.pdf'),ar.parent/(name+'-'+side+'-pdf.png')])
   ok12&=any(ev['action']=='PDF' and ev['name']==side and ev['pre']==0 for ev in events(pdfloc))
   pdfErrors.extend(v['maxErrorMM'] for v in drawings[name+'-'+side+'-pdf']['rows'])
 ok11=all(q['ok'] for k,q in drawings.items() if k.endswith('-svg'))
 ok12&=all(q['ok'] for k,q in drawings.items() if k.endswith(('-pdf','-print')))
 add(8,ok8,'兩次重開均保留兩頁全欄位，Front #4 Stage 與 Back #1 Entry 2027-05-11 各自續用。',files8,'Front #4 保存並重開 → Back #1 保存並重開，同 URL 各匯出')
 add(9,ok9,'兩份交接檔直接讀取 version、name、pages，選取從 '+('view' if a=='Y23' else 'selection')+'.page / .sticker 取得。新環境首屏分別為 night-front/angle-b、night-back/ticket-a。',files9,'各用全新 context → 由專案選單匯入真實檔，未補選即讀取頁與標籤')
 add(10,ok10,'接收端 Stage 的 X 64 → 64.25 → 64，另試 Back Entry 20 → 20.25 → 20。保存、重開及再匯出的兩頁九張與原進度相符。',files10,'首屏選取直接改 X → 下載 → Undo → 下載 → Save → 重開再下載')
 add(11,ok11,'兩頁均為 210mm×297mm，viewBox 0 0 210 297。7 與 2 組圖文、旋轉中心、圖案、文字和顏色逐項相符，無選框與輔助線。librsvg 獨立渲染 840×1188。',files11,'原端及接收端各下載 Front、Back → XML → librsvg')
 add(12,ok12,'每頁各一張 A4，209.889×297.011 mm。印前圖與當頁 SVG 一致。PDF 各 40 與 7 條圖形路徑，實體位置及尺寸最大偏差 %.5f mm，全部文字、旋轉和顏色正確。'%max(pdfErrors),files12,'fresh Print → beforeprint 取得當頁圖文，獨立新環境 → 原生 PDF → Poppler 讀文字、向量及成圖')
 for c in cases:assert all((base/f).exists() for f in c['evidence']),c
 return cases
if __name__=='__main__':
 args=sys.argv
 run={k:base/v for k,v in zip(['baseline','edit','receive','extra','stack','art'],args[2:])}
 out=base/args[1];out.mkdir()
 for a in aliases:
  for w in widths:
   checks=check(a,w,run,out);save(out/(a+'-'+w+'.json'),checks)
   print(a,w,len(checks),[k['id'] for k in checks if k['status']!='pass'])
