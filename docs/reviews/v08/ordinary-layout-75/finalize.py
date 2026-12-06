from pathlib import Path
import json, shutil, difflib, zipfile
from datetime import datetime, timezone
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/ordinary-layout-75'
E=R/'evidence/v08/ordinary-layout-75'
S39=R/'docs/studies/stillwork/refinement-39/demo'
S40=R/'docs/studies/stillwork/refinement-40/demo'
B2=R/'docs/studies/plain-brief-bookshop/refinement-2'
B3=R/'docs/studies/plain-brief-bookshop/refinement-3'
def load(p):return json.loads(p.read_text())
def save(p,v):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
a=load(E/'attempt1-verification.json')
b=load(E/'bookshop-attempt3/verification.json')
sa=[c for c in a['checks'] if 'stillwork' in c['name'].lower()]
assert len(sa)==33 and all(c['passed'] for c in sa)
assert b['passed'] and all(c['passed'] for c in b['checks'])
fonts=[]
for base in [E,E/'bookshop-attempt3']:
 for p in base.glob('*-fonts.json'):
  proof=load(p)
  vals=proof['values']
  for v in vals:
   assert abs(v['afterFont']-2*v['beforeFont'])<.01
   before=v.get('beforeLine');after=v.get('afterLine')
   try:valid=abs(float(str(after).removesuffix('px'))-2*float(str(before).removesuffix('px')))<.02
   except (TypeError,ValueError):valid=before==after=='normal'
   assert valid,(p.name,before,after)
  fonts.append({'file':str(p.relative_to(E)),'elements':len(vals),'numericLineHeightDoubled':True})
save(E/'completed-verification.json',{'completedAt':datetime.now(timezone.utc).isoformat(),'passed':True,'stillwork':{'input':'refinement-39','output':'refinement-40','checks':sa,'source':'attempt1-verification.json'},'bookshop':{'input':'refinement-2','output':'refinement-3','checks':b['checks'],'source':'bookshop-attempt3/verification.json'},'fontProofs':fonts,'originalAttemptsRetained':['verification.json','attempt1-verification.json','bookshop-attempt2/verification.json'],'score':'No score assigned to either changed input; independent71 scores remain bound to Stillwork38 and bookshop2.'})
parts=[]
for label,before,after,names in [('stillwork',S39,S40,['experience.css','index.html','sw.js']),('bookshop',B2,B3,['app.js','refinement.css','sw.js'])]:
 for name in names:
  x=(before/name).read_text();y=(after/name).read_text()
  parts.extend(difflib.unified_diff(x.splitlines(True),y.splitlines(True),fromfile=f'{label}/before/{name}',tofile=f'{label}/after/{name}'))
  for which,src in [('before',before),('after',after)]:
   dst=E/'source'/label/which/name;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src/name,dst)
(D/'implementation.patch').write_text(''.join(parts))
integrated=[]
for name in ['experience.css','index.html','sw.js']:
 target=R/'docs/demo'/name
 assert target.read_bytes()==(S39/name).read_bytes(),f'Canonical preimage changed: {name}'
 target.write_bytes((S40/name).read_bytes());integrated.append(str(target.relative_to(R)))
assert (R/'docs/demo/demo.js').read_bytes()==(S40/'demo.js').read_bytes()
save(E/'canonical-integration.json',{'time':datetime.now(timezone.utc).isoformat(),'from':'Stillwork39','to':'Stillwork40','matchedPreimages':True,'files':integrated,'documentRedoRetained':True})
(S40.parent/'README.md').write_text("""# Stillwork refinement 40

At 320px with actual 2× text, the scene title and options remain separate. The redundant home wordmark leaves the narrow header; the existing scene menu remains the same workspace entry. Normal desktop and phone composition stays intact.

Document Undo and both Redo shortcuts retain the refinement39 behavior, including abandoning a redo branch after a new edit. Complete native document, conversation, activity and unsaved draft values survive viewing, export and a complete offline browser restart.

[Matched layout evidence and replay](../../../reviews/v08/ordinary-layout-75/README.md) · [Document history repair](../../../reviews/v08/stillwork-redo-74/README.md)

The independent71 score of96 belongs to refinement38. This changed input has no new independent score.
""")
(B3/'README.md').write_text("""# 頁邊 — refinement 3

Open index.html directly for the complete local bookshop, or serve this folder over HTTP to install its offline cache. Reservations, complete notes, collection, Undo and native import/export remain in the local workspace.

On phones, the reservation number and status lead into the collection date, followed by the complete customer name. A long multilingual name no longer pushes the date off a short screen at 2× text. Desktop composition is preserved.

The original layout and two actual alternatives were compared with the same complete native reservation. All124 native values are retained, excluding only export time. The final replay includes four viewport sizes, actual font and line-height enlargement, native controls, full-browser offline reopening and complete native export comparisons.

[Matched evidence and replay](https://github.com/susuky/productive-ui/tree/main/docs/reviews/v08/ordinary-layout-75)

The independent71 score of99 belongs to refinement2. This changed input has no new independent score.
""")
(B3/'README.zh-TW.md').write_text("""# 頁邊 — 第三次精修

直接開啟 index.html 即可使用完整店內書店工作站。透過 HTTP 開啟時可安裝離線快取。預留、完整備註、取書、復原及原生資料匯入匯出皆保存在此瀏覽器。

手機的預留資料依序呈現編號與狀態、取書日期、完整姓名。多語長姓名保留全文；390 × 480、文字放大兩倍時，完整取書日期已出現在第一屏。桌機沿用原有版面。

實際比較原版與兩個方案，使用同一份完整原生預留資料。四種視窗、實際字級與行高放大、原生控制項、整個瀏覽器關閉後的離線重開及原生匯出均完成驗證。124個原生欄位保留，僅匯出時間會改變。

獨立71輪的99分屬於第二次精修；本版尚未取得新的獨立評分。
""")
zip_path=B3/'bookshop-refinement-3-offline.zip'
with zipfile.ZipFile(zip_path,'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(B3.iterdir()):
  if p.is_file() and p.suffix!='.zip':z.write(p,p.name)
old=load(E/'bookshop-attempt3/bookshop-before-390x480-text2x.json')
new=load(E/'bookshop-attempt3/bookshop-after-390x480-text2x.json')
before=old['elements']['.receipt-date']['rect'];after=new['elements']['.receipt-date']['rect']
collision_before=load(E/'stillwork-before-header-collision.json')
collision_after=load(E/'stillwork-after-header-collision.json')
(D/'README.md').write_text(f"""# Ordinary layout75 — complete identity in a short viewport

## Shipped changes

Stillwork40 removes the redundant home wordmark only at widths up to360px. The existing scene selector and options remain directly operable. At320px with actual2× text, measured title/options overlap changes from {collision_before['overlapArea']:.2f} to {collision_after['overlapArea']:.2f}px². The document history repair from39 is retained.

Bookshop3 places reservation ID/status and the collection date before the complete customer name on phones. In the same390×480 actual2× scene, the complete date moves from y{before['y']:.2f}–{before['bottom']:.2f} to y{after['y']:.2f}–{after['bottom']:.2f}. The full multilingual name remains present. Desktop uses the existing sequence.

## Actual alternatives and preserved attempts

Bookshop candidateA reduced display-title hierarchy while retaining the original order. Its date still ended below the short viewport; the full matrix and failed result remain in bookshop-attempt2. CandidateB changes the hierarchy through layout and passes the same original data and conditions.

Attempt1 completed all33 Stillwork checks, then stopped because the bookshop harness used an ambiguous label that matched a button and a named dialog. That failure remains verbatim. The corrected harness uses the visible button role. The final bookshop run passes {len(b['checks'])} checks. The aggregate completed-verification.json cites these original runs; it does not replace their outcomes.

## What was verified

Four sizes:1440×960,390×844,390×480,320×780, at normal and actual2× text. The root font size and page zoom remain unchanged; every measured non-root font and numeric line height doubles. Native appearance remains intact.

The complete native originals are imported through the visible interface. Viewing preserves every original value apart from export time. Whole browser processes close before offline first navigation; service-worker origin and full native export continuity are recorded. Stillwork retains full conversation/document relations, activity and unsaved drafts. The bookshop retains full reservation, cart, counter, contact and note values.

The canonical Stillwork integration checks the exact previous three source files before replacing them. demo.js remains identical to39. Bookshop3 includes a complete offline ZIP and original asset licenses.

## Replay and evidence

Run the provided replay.py with --product stillwork or --product bookshop against the existing preview on127.0.0.1:19544. --run-name selects a separate result folder. The Python environment requires Playwright and the installed Chromium path recorded in the script.

[Complete evidence](https://github.com/susuky/productive-ui/tree/main/evidence/v08/ordinary-layout-75) · [Exact source changes](implementation.patch) · [Bookshop offline package](../../../studies/plain-brief-bookshop/refinement-3/bookshop-refinement-3-offline.zip) · [Stillwork40](../../../studies/stillwork/refinement-40/README.md)

Independent71's96/99 scores remain bound to Stillwork38/bookshop2. New implementation results receive no substituted score.
""")
print(json.dumps({'completedChecks':len(sa)+len(b['checks']),'fontMatrices':len(fonts),'canonical':integrated,'zipBytes':zip_path.stat().st_size,'bookDateBefore':before,'bookDateAfter':after},ensure_ascii=False))
