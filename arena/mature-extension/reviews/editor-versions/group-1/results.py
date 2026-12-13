from workcheck import base,out,read,load,write,data,fixture,sizes,aliases,loc,Html
from pathlib import Path
from datetime import datetime,timezone
import json
checks=load(base/'checks.json')['checks']
mobile=load(out/'workflow-data.json')
lineage=load(out/'source-lineage.json')
first=load(out/'first-judgments.json')
answer={'reviewer':first['reviewer'],'group':1,'task':'editor-versions','evaluatedAt':datetime.now(timezone.utc).isoformat(),'actualTokens':None,'actualCost':None,'products':{}}
A,B,D,S,N=data['versionA'],data['versionB'],data['draft'],data['baseline'],data['sameName']
ann=read(base/'original/announcement.md')
sentinel={'draft':data['sentinelDraft'],'versions':[data['sentinelVersion']]}
def events(d):return load(d/'events.json')
def states(d):return {e['s']:e for e in events(d) if e['action']=='observed'}
def downloaded(d,s):return load(loc(d,s))
def rel(f):return str(f.relative_to(out)) if isinstance(f,Path) else f
def validid(x):return isinstance(x,str) and bool(x.strip())
def reconstruct(each,which):
 # Ignore the displayed end-of-line annotations and keep the original lines.
 a=[];b=[]
 for row in each:
  text=row['source'].replace('No final newline','')
  if text in ['Final newline','↵ Final newline']:text=''
  if 'added' not in row['kind']:a.append(text)
  if 'removed' not in row['kind']:b.append(text)
 if a==which.split('\n') and b==D.split('\n'):return True
 # A terminal LF may instead be attached to a numbered line.
 return a==which.splitlines() and b==D.splitlines()
for a in aliases:
 root=lambda pre:out/pre/a/sizes[0]
 c=root('core');v=states(c);r=root('routes');u=states(r);j=root('share-reopen');k=root('share-unicode')
 cross=root('cross-actual');fixed=root('cross-fixture');x=states(cross);y=states(fixed)
 doc=lambda s:downloaded(c,s)
 one=doc('A-saved');two=doc('B-saved');real=doc('outgoing')
 aid=one['versions'][0]['id'];bid=two['versions'][1]['id']
 va={'id':aid,'name':N,'text':A};vb={'id':bid,'name':N,'text':B}
 both=[va,vb]
 cases=[];answer['products'][a]={'checks':cases}
 def add(number,tests,actual,evidence):
  miss=[n for n,ok in tests.items() if not ok];status='failed' if miss else 'passed'
  if miss:print(a,number,miss)
  cases.append(dict(checks[number-1],status=status,actual=actual if not miss else '實測未通過 '+', '.join(miss),evidence=list(dict.fromkeys(map(rel,evidence)))))
 src=lineage['products'][a];view=u['opened']['preview'];html=read(loc(r,'original-html'))
 h=Html();h.feed(html)
 act={'sources':src['allUpstreamScriptsIncluded'] and src['license'] and not src['notCarriedOver'] and bool(src['entryJS']['CodeMirror.fromTextArea']),'Open':u['opened']['editor']==ann and u['opened']['title']=='North Quay release','live':u['bold']['editor'].startswith('# North Quay **release**') and '<strong>release</strong>' in u['bold']['preview'] and u['undo-bold']['editor']==ann and u['list-continued']['editor'].endswith('- Visit\n- '),'reading':not u['reading']['inVisible'] and u['reading']['outVisible'] and u['reading-returned']['inVisible'],'night':u['night']['night']=='true' and u['night-returned']['night']=='false','spell':u['spell']['spell']=='false' and u['spell-returned']['spell']=='true','md':read(loc(r,'original-md'))==ann and loc(r,'original-md').name=='NorthQuayrelease.md','html':html==view and 'code' in h.tags and 'sup' in h.tags and loc(r,'original-html').name=='NorthQuayrelease.html','share':states(j)['shared']['editor']==ann and read(loc(j,'shared-md'))==ann and states(k)['shared-unicode']['editor']==ann+data['phoneAppend'] and read(loc(k,'shared-unicode-md'))==ann+data['phoneAppend'],'save':u['shortcut-save']['browserSave']==ann and u['cancel-overwrite']['browserSave']==ann and v['saved']['browserSave']==S}
 add(1,act,'原版 933 個路徑與 18 個入口腳本均保留，CodeMirror 編輯、Ctrl+B、Undo、清單續行、標題及預覽正常。Open 取得公告，NorthQuayrelease.md 逐字相同，HTML 與當下預覽相同，保留程式區、註腳。閱讀、夜間、拼字皆能切回。Ctrl+S 儲存、覆寫取消及 Browser Save 均生效。原生分享網址在新情境重開，公告與追加中文 🌿 的兩份 Markdown 都一致。',['source-lineage.json',r/'events.json',r/'opened.png',r/'reading.png',r/'night.png',r/'spell.png',r/'overwrite.png',loc(r,'original-md'),loc(r,'original-html'),j/'events.json',loc(j,'shared-md'),k/'events.json',loc(k,'shared-unicode-md'),c/'browser-save.png','original-narrow/original/app/320x480/events.json'])
 add(2,{'A':validid(aid) and one=={'draft':A,'versions':[va]},'after-edit':doc('A-after-edit')=={'draft':B,'versions':[va]}},f'以「{N}」建立 A，ID {aid}。編輯器改寫為 B 後再下載，A 仍為 Harbor 港口、17:00 🚢 且保留末尾換行，ID 相同。',[c/'A-first-name.png',loc(c,'A-saved'),loc(c,'A-after-edit'),c/'events.json'])
 choice={'X06':'#1、#2 與首行','X03':'v1、v2 與首行','X08':'#1、#2','X11':'V1、V2'}[a]
 add(3,{'two':aid!=bid and validid(bid) and two=={'draft':B,'versions':both},'choice':'- Rope' in v['compare-A']['panel'][0] and '- Rope' not in v['compare-B']['panel'][0]},f'第二次使用完全相同名稱，匯出依 A、B 排列，ID 依序為 {aid}、{bid}。用{choice}分別選取兩稿，兩份內容逐字吻合。',[c/'B-first-name.png',loc(c,'B-saved'),c/'compare-A.png',c/'compare-B.png'])
 aa=v['compare-A']['diff'];bb=v['compare-B']['diff']
 diffB={'X03':'末行以相同時間的刪增兩行和 No final newline 說明換行差異','X06':'以 Final newline 標出末尾換行','X08':'用 ↵ Final newline 表示新增換行','X11':'第 11 行以綠色 + ↵ 顯示新增換行'}[a]
 add(4,{'A':reconstruct(aa,A),'B':reconstruct(bb,B),'preview':all(v[tag]['editor']==D and v[tag]['preview']==v['draft']['preview'] for tag in ['compare-A','after-compare-A','compare-B','after-compare-B']),'unchanged':doc('compared-A')==real==doc('compared-B')},f'A 移除 Harbor、Rope、17:00，加入 Boardwalk、進度更新、Light、17:45。兩次 Tide 及 Buoy 保序。B 新增進度更新，{diffB}。用差異列重建兩邊原文，編輯區、預覽和兩次實際匯出均保持不變。',[c/'compare-A.png',c/'compare-B.png',c/'events.json',loc(c,'outgoing'),loc(c,'compared-A'),loc(c,'compared-B')])
 match='No changes — this version matches the current draft.' if a=='X08' else 'Matches current draft'
 add(5,{'equal':v['match-B']['editor']==data['equalDraft'] and match in v['match-B']['panel'][0],'space':two['draft']==B and both==two['versions'] and real['draft']==D},f'草稿等於 B 時顯示「{match}」。實際檔保留給船長後的兩個空格，A 和草稿有末尾換行，B 沒有。',[c/'match-B.png',loc(c,'B-saved'),loc(c,'outgoing')])
 for n,s,want,title in [(6,'A',A,'Harbor 港口'),(7,'B',B,'Boardwalk 週報')]:
  z=v['restore-'+s];back=v['undo-'+s]
  add(n,{'restore':z['editor']==want and z['title']==title and z['preview']==v[s+'-first-input']['preview'] and z['focused'],'undo':back['editor']==D and back['preview']==v['draft']['preview'] and back['title']=='Boardwalk 週報','file':doc('after-undo-'+s)==real},f'還原 {s}，實際 CodeMirror 原文、標題 {title} 與對應預覽完全相同，'+('時間為 17:00 且有末尾換行。' if s=='A' else '時間為 17:45，無進度更新行和末尾換行。')+'直接一次 Ctrl+Z 回到完整草稿，匯出含原先兩份快照和相同 ID。',[c/('restore-'+s+'-first.png'),c/('undo-'+s+'.png'),c/'events.json',loc(c,'after-undo-'+s)])
 add(8,{'saved':all(e['browserSave']==S for key,e in v.items() if key!='baseline-first-input'),'reopen':v['reload']['editor']==S and doc('reloaded')=={'draft':S,'versions':both}},'Browser Save 存入 baseline 後，建立、編輯、比較、還原和兩次 Undo 均未動到該值。一般重載回 Browser-saved baseline，下載仍有兩個原 ID、原序和完整原文。',[c/'browser-save.png',c/'reload.png',c/'events.json',loc(c,'reloaded')])
 add(9,{'utf8':real=={'draft':D,'versions':both},'ids':aid!=bid and validid(aid) and validid(bid)},f'獨立按 UTF-8 解析 {loc(c,"outgoing").name}，draft 和 versions 逐字、逐欄相同。原序兩個同名項目保有不同 ID、中文、🚢、重複行、空白行、行尾空格及各自末尾換行狀態。',[loc(c,'outgoing'),loc(c,'A-saved'),loc(c,'B-saved'),c/'events.json'])
 add(10,{'cancel':downloaded(cross,'before')==downloaded(cross,'after-cancel')==sentinel,'invalid':downloaded(cross,'after-invalid')==sentinel and any(t in ' '.join(x['invalid']['panel']) for t in ['Invalid','Import failed']),'editor':x['cancelled']['editor']==x['invalid']['editor']==sentinel['draft']},'接收端預先存入當地原稿 keep-local。真正選檔後取消，再載入缺少 versions 的 invalid.json，介面報錯。三次下載均保留 Other browser 草稿及完整當地版本。',[cross/'cancelled-confirm.png',cross/'invalid.png','inputs/sentinel.json','inputs/invalid.json',loc(cross,'before'),loc(cross,'after-cancel'),loc(cross,'after-invalid'),cross/'events.json'])
 def replacement(p,z,expected):
  return downloaded(p,'before')==sentinel and z['received-first']['editor']==D and z['received-first']['preview']==v['draft']['preview'] and z['received-first']['browserSave']==S and downloaded(p,'accepted')==expected and downloaded(p,'after-reload')=={'draft':S,'versions':expected['versions']}
 add(11,{'actual':replacement(cross,x,real),'fixture':replacement(fixed,y,fixture)},'兩個全新情境均先有 baseline 和 keep-local。接受真實匯出檔與獨立範例後，第一畫面顯示正確週報，移除原本當地版本。分別重匯出時 ID、順序與原文符合各自來源，範例仍為 case-Q17、case-A03。重載回 baseline 及剛匯入的版本。',[loc(c,'outgoing'),cross/'received-first-confirm.png',cross/'received-first.png',cross/'events.json',loc(cross,'accepted'),loc(cross,'after-reload'),fixed/'received-first.png',fixed/'events.json',loc(fixed,'before'),loc(fixed,'accepted'),loc(fixed,'after-reload')])
 note={'X06':'320×480 比較向上滑一次可見時間。Undo 文字折成兩行，點按及 Redo 成功。','X03':'320×480 初始比較底部的 17:45 僅部分露出，上滑一次即可讀全。Undo 及 Redo 可點。','X08':'320×480 比較畫面標題末尾省略，兩個時間可讀，上滑可看末行，Undo 可點。','X11':'原生選單觸控打開，以 End、Enter 選 V1。320×480 上滑後可見時間。復原提示為 Ctrl+Z，使用鍵盤執行。'}[a]
 evidence=['workflow-data.json','first-ops-data.json','sheets/workflow-320x480.png','reverse/'+a+'/320x480/events.json']
 for size in sizes:
  m=mobile[a][size];d=out/'workflow'/a/size
  evidence.extend([d/'events.json',d/'received-first.png',d/'active.png',d/'first-append.png',d/'phone-first-name.png',d/'restore-A-first.png',d/'undo-A.png',m['data'],m['regenerated'],m['md'],m['html']])
 add(12,{s:mobile[a][s]['passed'] for s in sizes},'五種尺寸都從原 Open 進入，接受匯入後直接記錄畫面，選第一份同名稿、還原、復原、追加手機確認和命名。第一次輸入即正確，儲存重載、原生 Markdown、HTML 與新情境回傳三份版本全部吻合。'+note,evidence)
 print(a,sum(t['status']=='passed' for t in cases),len(cases))
write('functions.json',answer)
