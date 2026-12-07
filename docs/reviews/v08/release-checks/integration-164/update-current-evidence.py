from pathlib import Path
from datetime import datetime,timezone
import json,re,difflib
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-164'
E=R/'evidence/v08/release-checks/integration-164'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
edits=[]
def save(rel,new):
 p=R/rel;old=p.read_text()
 if old==new:return
 for name,value in [('copy-before',old),('copy-after',new)]:
  out=E/name/rel;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(value)
 p.write_text(new)
 edits.append({'path':rel,'beforeBytes':len(old.encode()),'afterBytes':len(new.encode())})
 patches.append(''.join(difflib.unified_diff(old.splitlines(True),new.splitlines(True),fromfile='before/'+rel,tofile='after/'+rel)))
def once(text,old,new):
 assert text.count(old)==1,(old[:120],text.count(old))
 return text.replace(old,new,1)
patches=[]
en='Independent159 seals83.86/100 for deployed155: daily adoption Yes, first-sight craft9/10 and sustained world-class No. Its four saved notes, nine version payloads and two original images survive native and cold-offline transfer. The retained unsaved quick-capture draft is omitted from complete-workspace ZIPs; a title replacement after moving a note reverts once, and the short-phone2× destination control is blank. The complete report preserves all observations and raw comparisons.'
zh='獨立159對正式155封存83.86/100：日常採用Yes，第一眼視覺9/10，持續使用的世界級判定No。四篇已存筆記、九份原生版本與兩張原圖通過原生及離線冷啟動搬移；保留在本機的未存快速草稿漏在完整ZIP之外，移動後的標題修改曾回退一次，短手機2×的目的筆記本控制項顯示空白。完整報告保留每個觀察與原始比較。'
for rel,iszh in [('README.md',False),('README.zh-TW.md',True)]:
 t=(R/rel).read_text()
 oldrow=next(x for x in t.splitlines() if x.startswith('| Training Atlas |'))
 newrow=('| Training Atlas | Evolution153 已上線：重新整理日期、週次與長筆記，保留完整工作階段；實際原生設定、記錄、儲存與重新整理驗證公尺／秒及公里／分鐘的轉換。短手機2×標頭的額外80.56px也完整記錄。 | [實際前後畫面、完整資料與部署](docs/cases/products/training-atlas/v08/iteration-153/README.md) |' if iszh else '| Training Atlas | Evolution153 is deployed: revised date, week and long-note composition with the complete session retained. Actual native configuration, entry, Save and Reload verify metre/second and kilometre/minute conversion. The short-phone2× header adds80.56px; its full observed regression remains recorded. | [Actual paired views, full data and deployment](docs/cases/products/training-atlas/v08/iteration-153/README.md) |')
 t=once(t,oldrow,newrow)
 oldrow=next(x for x in t.splitlines() if x.startswith('| Kanso |'))
 newrow=('| Kanso | Evolution155 已上線：單一筆記本導覽與置中的完整長文；390×480的2×固定工具列由183.98降至82.59px，閱讀高度由225.02增至326.41px。 | [相同完整工作區、實際build前後對比](docs/cases/products/kanso/v08/iteration-155/README.md) |' if iszh else '| Kanso | Evolution155 is deployed: one notebook rail and a centered complete manuscript. At390×480 with2× text, the fixed toolbar decreases183.98→82.59px and the reading viewport increases225.02→326.41px. | [Matched complete workspace and actual builds](docs/cases/products/kanso/v08/iteration-155/README.md) |')
 t=once(t,oldrow,newrow).replace('455 paired views','463 paired views').replace('455 組前後對比','463 組前後對比')
 oldrow=next(x for x in t.splitlines() if x.startswith('| [Kanso140]'))
 newrow=('| [Kanso155](docs/reviews/v08/kanso-cold-159/phase1-report.md) | 83.86/100 | 日常採用 Yes；第一眼 Yes；持續世界級 No |' if iszh else '| [Kanso155](docs/reviews/v08/kanso-cold-159/phase1-report.md) | 83.86/100 | Daily Yes; first sight Yes; sustained world-class No |')
 t=once(t,oldrow,newrow)
 if iszh:
  old='Kanso150 的18篇完整筆記、23份原生版本與兩張圖片通過線上及離線冷啟動後搬移；86分的扣分集中在長名稱導覽、固定標頭高度、排程位置與放大搜尋結果的密度。'
  t=once(t,old,zh+' 較早150的86分保留在實際140的原始報告。')
 else:
  old='Kanso150 preserves18 full notes,23 native versions and both images through online and cold-offline transfer; its86 identifies long-name navigation, fixed-header height, scheduling placement and enlarged search density.'
  t=once(t,old,en+' Earlier150 retains86/100 for actual140.')
 # The old ordinary review keeps its operated version, while current entry links name the deployed successor.
 if iszh:
  addition='\n[最新日常產品整合163](docs/reviews/v08/release-checks/integration-163/README.md)提供Stillwork49、書店12與MANRI15，修正實際點擊後的Undo分組、第一次儲存與文字放大操作；567,128-byte書店包已在離線檔案頁、整個瀏覽器重開及完整原生還原後驗證。獨立162正在依自己的準則操作這些新版本。\n'
 else:
  addition='\n[Current ordinary integration163](docs/reviews/v08/release-checks/integration-163/README.md) publishes Stillwork49, bookshop12 and MANRI15 with actual-click Undo grouping, first-Save and enlarged-text refinements. The567,128-byte bookshop package passes file-first offline use, whole-browser restart and complete native restoration. Independent162 is operating these successors under its own rubric.\n'
 marker='\n## 工作方式' if iszh else '\n## How it works'
 t=once(t,marker,addition+marker)
 if not iszh:
  t=t.replace('the current entries are Stillwork48, bookshop11 and MANRI14','those operated entries are Stillwork48, bookshop11 and MANRI14').replace('for those current48/11/14 inputs','for those48/11/14 inputs')
 save(rel,t)
rel='docs/reviews/v08/README.md';t=(R/rel).read_text()
t=once(t,'## Current actual products, sealed149/150/151 reviews and material152','## Current actual products, sealed149/159/151 reviews and integrated153/155/156')
t=once(t,'| [Kanso140](kanso-cold-150/phase1-report.md) |86/100|Yes|No|','| [Kanso155](kanso-cold-159/phase1-report.md) |83.86/100|Yes|First sight Yes; sustained No|')
anchor='Kanso150 authors18 full notes'
t=once(t,anchor,en+' [Full sealed159 report](kanso-cold-159/phase1-report.md).\n\nEarlier '+anchor)
t=t.replace('supplies current Stillwork48','supplies the recorded Stillwork48').replace('for those current48/11/14 inputs','for those48/11/14 inputs')
old='The catalogue now contains455 paired views. All447 preceding pairs retain their full original objects and files; four Atlas127 layout pairs and four matched actual Kanso126→140 pairs have their exact stages named. Builder native results and later independent judgments keep separate attribution.'
new='The catalogue now contains463 paired views. All455 preceding pairs retain their full original objects and files; four actual Atlas139→153 pairs and four actual Kanso140→155 pairs use the same complete original workloads. [Atlas integration157](release-checks/integration-157/README.md) preserves the measured short-phone2× header regression. [Kanso integration158](release-checks/integration-158/README.md) preserves the initial cramped merged header and its tested correction. Builder native results and later independent judgments retain separate attribution.\n\n[Ordinary integration163](release-checks/integration-163/README.md) supplies current Stillwork49, bookshop12 and MANRI15. Its567,128-byte bookshop package passes file-first offline use, a whole-browser restart and full native restoration. Fresh161 and162 are independently operating Atlas153 and these ordinary successors. [Skill160](skill-improvement-160/README.md) carries the observed actual-click Undo/Redo, Save and stable-editor lessons into the existing interaction and frontend guidance.'
t=once(t,old,new);save(rel,t)
for rel in ['docs/compare/index.html','docs/evidence/index.html']:
 t=(R/rel).read_text()
 old='<tr><th scope="row"><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-150/phase1-report.md">Kanso 140</a></th><td>86/100</td><td>Daily: Yes<br/>World-class: No</td></tr>'
 new='<tr><th scope="row"><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-159/phase1-report.md">Kanso 155</a></th><td>83.86/100</td><td>Daily: Yes<br/>First sight: Yes<br/>Sustained world-class: No</td></tr>'
 t=once(t,old,new)
 # Replace only the current prose sentence; all earlier review sections retain their evidence.
 t,n=re.subn(r'Kanso150 (?:preserves 18 complete notes|retains 18 full notes)[^<]*?enlarged (?:search results|search density)\.',en+' Earlier150 retains86/100 for actual140.',t,count=1)
 assert n==1,rel
 t=t.replace('455 matched real-product views','463 matched real-product views').replace('for current48/11/14','for48/11/14')
 if rel=='docs/evidence/index.html':
  t=t.replace('"https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-150/phase1-report.md"','"https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-159/phase1-report.md"')
  start=t.index('<section><h2>Compare current product changes.</h2>')
  end=t.index('</section>',start)+len('</section>')
  t=t[:start]+'''<section><h2>Compare current product changes.</h2><p>The <a href="../cases/">six-product viewer</a> contains463 matched pairs. Atlas153 and Kanso155 are deployed in the actual applications. Every older pair retains its original source stage; the newest pairs operate matching complete native workspaces.</p><ul><li><a href="../cases/?case=atlas&amp;mode=after">Training Atlas153</a> — revised date, week and full-note composition, native unit conversion and complete offline backup. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-157/README.md">Actual source, deployment and short-phone2× regression</a>.</li><li><a href="../cases/?case=kanso&amp;mode=after">Kanso155</a> — one notebook rail, a centered manuscript and more space for enlarged writing. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-158/README.md">Matched actual builds and complete native replay</a>.</li><li><a href="../work/">Stillwork49, bookshop12 and MANRI15</a> — actual-click Undo grouping, first-Save and enlarged-text operations. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-163/README.md">Current sources and tested portable package</a>.</li></ul><p>Measurements retain their recorded fixture, viewport and source. The independent judgments below operate separately authored workloads.</p></section>'''+t[end:]
 save(rel,t)
rel='docs/llms.txt';t=(R/rel).read_text()
line=next(x for x in t.splitlines() if x.startswith('- [Kanso140, independent150]'))
t=once(t,line,'- [Kanso155, independent159](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-159/phase1-report.md):83.86/100, daily adoption Yes, first sight9/10, sustained world-class No. Saved notes, versions and both images transfer completely; original deductions record an omitted retained quick draft, one title reversion and a blank enlarged destination control.')
line=next(x for x in t.splitlines() if x.startswith('- [Current ordinary product integration144]'))
t=once(t,line,'- [Current ordinary product integration163](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-163/README.md):Stillwork49/bookshop12/MANRI15, native Undo and Save refinements, complete transfer and a567,128-byte portable bookshop tested offline and after whole-browser restart. Independent162 review is in progress.')
save(rel,t)
rel='docs/cases/product-data.js';t=(R/rel).read_text()
old='A fresh context reviewer159 is operating the frozen deployed155 build under its own preregistration. The preceding sealed150 judgment remains86/100 for actual140, daily Yes/world-class No; it is not reassigned to this successor.'
t=once(t,old,en)
anchor='"label": "Actual155 integration, preserved concurrent CSS and deployment",'
start=t.index('    "evidence": [',t.index('"review": "'+en))
pos=start+len('    "evidence": [')
t=t[:pos]+'''
      {
        "label": "Cold159 sealed judgment of deployed155:83.86/100, daily Yes, first sight Yes, sustained world-class No",
        "href": "../reviews/v08/kanso-cold-159/phase1-report.md"
      },'''+t[pos:]
save(rel,t)
rel='docs/cases/products/kanso/v08/iteration-155/README.md';t=(R/rel).read_text()
old='A fresh reviewer159 is independently operating this frozen successor; its judgment will be attached to its own input and evidence.'
t=once(t,old,en+' [Read the sealed159 report](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-159/phase1-report.md).');save(rel,t)
rel='docs/reviews/v08/release-checks/integration-158/README.md';t=(R/rel).read_text()
old='Fresh independent reviewer159 receives that frozen build and its own empty runtime; no builder scores or previous deductions are supplied.'
new='Fresh independent reviewer159 operated that frozen build and its own empty runtime before reading builder scores or previous deductions.\n\n'+en+' [Original sealed159 report](../../kanso-cold-159/phase1-report.md).'
t=once(t,old,new);save(rel,t)
(D/'current-evidence-copy.patch').write_text(''.join(patches))
(E/'current-evidence-copy.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'sealedKanso':83.86,'files':edits,'historicalReportsUnchanged':True},ensure_ascii=False,indent=2)+'\n')
print(json.dumps(edits,ensure_ascii=False))
