from pathlib import Path
from datetime import datetime,timezone
import json,re,os,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-190';E=R/'evidence/v08/release-checks/integration-190'
paths=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt'];changes=[];proof=[]
github='https://github.com/susuky/productive-ui/blob/main/'
def local(path,target):return os.path.relpath(R/target,(R/path).parent)
def once(text,a,b):
 assert text.count(a)==1,(a[:100],text.count(a))
 return text.replace(a,b)
newrefs=['docs/reviews/v08/release-checks/integration-190/README.md','docs/reviews/v08/atlas-cold-189/03-phase1-sealed-review.md','docs/reviews/v08/morrow-cold-194/phase1-sealed.md','docs/reviews/v08/release-checks/integration-188/README.md','docs/reviews/v08/release-checks/integration-193/README.md']
for name in paths:
 p=R/name;before=p.read_text();after=before
 if name.endswith('.md'):
  zh=name=='README.zh-TW.md';oldline=next(s for s in before.splitlines()if s.startswith('| Training Atlas 171 |'))
  report=local(name,newrefs[0]);case=local(name,'docs/cases/products/training-atlas/v08/iteration-185/README.md')
  newrow=('| Training Atlas 190 | 完整86筆紀錄、兩份原始PNG與83個未提交計畫欄位通過原生匯出、空白還原及整個瀏覽器／runtime關閉後的離線重開。合併保留24個並行變更路徑，正式部署KTQI，後端程序與設定維持原樣。 | [正式部署與完整證據]('+report+') · [三組新對照]('+case+') |'if zh else'| Training Atlas 190 | All 86 records, both original PNGs and 83 unsubmitted plan fields pass native export, empty-account restoration and whole-browser/runtime-off cold replay. The deployed KTQI build preserves 24 concurrently changed source paths and the existing backend process/configuration. | [Exact deployment and native proof]('+report+') · [Three new paired views]('+case+') |')
  after=once(after,oldline,newrow+'\n'+oldline.replace('Training Atlas 171','Earlier Training Atlas 171'))
  oldcount=('六產品 catalogue 現有 **469 組 matched pairs**：新增 Atlas 171 的五組及 Kanso 165 的一組，原 463 組完整保留。'if zh else'The six-product catalogue contains **469 matched pairs**: five new Atlas 171 pairs and one Kanso 165 pair, with all 463 earlier pairs retained.')
  newcount=('六產品 catalogue 現有 **472 組 matched pairs**：新增 frozen Atlas 185 的三組，原469組及所有來源標記完整保留。'if zh else'The six-product catalogue contains **472 matched pairs**: three new frozen Atlas 185 views, with all 469 earlier view objects and source labels retained.')
  after=once(after,oldcount,newcount)
  marker=next(s for s in after.splitlines()if s.startswith('| [Atlas 153'))
  a=local(name,newrefs[1]);m=local(name,newrefs[2])
  rows=('| [Atlas 2_eg／cold 189]('+a+') | 87/100 | 第一眼88；3項P2：附件入口、長筆記編輯區與離線待同步備份。World-class No。 |\n| [Morrow refinement1／cold 194]('+m+') | 62.5/100 | 自有artwork匯入後，僅修改聯絡資訊會破壞art關聯及下次載入；完整原生／離線保留測試另行通過。World-class No。 |'if zh else'| [Atlas 2_eg / cold 189]('+a+') | 87/100 | First impression88; three P2 findings: attachment discovery, long-note editor and pending-offline backup. World-class No. |\n| [Morrow refinement1 / cold 194]('+m+') | 62.5/100 | Contact-only editing after original-art import corrupts the art reference and next workspace load. Complete native/cold preservation passes separately. World-class No. |')
  after=once(after,marker,rows+'\n'+marker)
  if 'deployed 171 uses `index-Cbyd7Id6.js`'in after:after=after.replace('deployed 171 uses `index-Cbyd7Id6.js`','the earlier deployed 171 used `index-Cbyd7Id6.js`',1)
  if '目前正式 171 為 `index-Cbyd7Id6.js`'in after:after=after.replace('目前正式 171 為 `index-Cbyd7Id6.js`','當時正式171為 `index-Cbyd7Id6.js`；目前190為 `index-KTQI4bNM.js`',1)
  if name=='docs/reviews/v08/README.md':
   after=once(after,'The current Atlas entry is `/assets/index-Cbyd7Id6.js`','The current Atlas entry is `/assets/index-KTQI4bNM.js`')
 elif name.endswith('.html'):
  old='<strong>469 matched pairs</strong>: five new Atlas 171 pairs, one Kanso 165 pair and all 463 earlier pairs.'
  after=once(after,old,'<strong>472 matched pairs</strong>: three new frozen Atlas 185 pairs, preserving all 469 earlier view objects and version labels.')
  oldli=re.search(r'<li><strong>Training Atlas 171</strong>.*?</li>',after).group(0)
  newli='<li><strong>Training Atlas 190</strong> — all 86 records, two complete original PNGs and 83 unsubmitted plan fields pass native transfer and a whole-browser/server-off cold replay on the exact deployed KTQI build. It preserves 24 concurrently changed source paths and the existing backend process. <a href="'+github+newrefs[0]+'">Exact deployed source and complete proof</a> · <a href="'+github+'docs/cases/products/training-atlas/v08/iteration-185/README.md">Three frozen185 paired views</a>.</li>'
  after=once(after,oldli,newli+oldli.replace('Training Atlas 171','Earlier Training Atlas 171'))
  marker='<tbody><tr><th scope="row"><a href="'+github+'docs/reviews/v08/atlas-cold-161/phase1-report.md">'
  rows='<tbody><tr><th scope="row"><a href="'+github+newrefs[1]+'">Atlas 2_eg · cold 189</a></th><td>87/100</td><td>First impression88; three P2 findings.<br>World-class: No</td></tr><tr><th scope="row"><a href="'+github+newrefs[2]+'">Morrow refinement1 · cold 194</a></th><td>62.5/100</td><td>Original-art contact editing corrupts the next workspace load.<br>World-class: No</td></tr><tr><th scope="row"><a href="'+github+'docs/reviews/v08/atlas-cold-161/phase1-report.md">'
  after=once(after,marker,rows)
  match=re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)',after);data=json.loads(match.group(2));prior=list(data.get('citation',[]))
  for ref in newrefs:
   url=github+ref
   if url not in data['citation']:data['citation'].append(url)
  assert data['citation'][:len(prior)]==prior
  after=after[:match.start(2)]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+after[match.end(2):]
 else:
  marker='- [Training Atlas 171 matched cases]'
  first='- [Training Atlas 190 exact deployment]('+github+newrefs[0]+'): Deployed index-KTQI4bNM.js; complete 86 records, two original PNGs and all 83 unsubmitted plan fields pass native and whole-browser/server-off cold replay. All 24 concurrent source paths retained.\n- [Atlas185 paired views]('+github+'docs/cases/products/training-atlas/v08/iteration-185/README.md): Three new full original screenshots at desktop, phone and narrow true2× text. Explicit Cby→Dga version labels.\n'
  after=once(after,marker,first+marker)
  after=once(after,'The six-product catalogue contains469 matched pairs: five Atlas171 and one Kanso165 additions, with all463 earlier pairs retained.','The six-product catalogue contains472 matched pairs: three frozenAtlas185 additions, preserving all469 earlier view objects and source labels.')
  marker='- [Atlas153, cold161]'
  rows='- [Atlas2_eg, cold189]('+github+newrefs[1]+'): Sealed87/100, first impression88, world-classNo; three P2 findings for attachment discovery, long-note editing and backup during a pending offline mutation. Score belongs to2_eg.\n- [Morrow refinement1, cold194]('+github+newrefs[2]+'): Sealed62.5/100, world-classNo. Contact-only Details editing after original-art import corrupts its art reference and next workspace load. Full original-object/media and offline continuation evidence remains public.\n'
  after=once(after,marker,rows+marker)
  after=once(after,'The current deployed171 entry is /assets/index-Cbyd7Id6.js.','The earlier deployed171 entry was /assets/index-Cbyd7Id6.js; current190 is /assets/index-KTQI4bNM.js.')
 assert after!=before
 beforelinks=re.findall(r'https?://[^\s"<>\)]+',before);afterlinks=re.findall(r'https?://[^\s"<>\)]+',after)
 assert all(x in afterlinks for x in beforelinks),(name,'historical URL removed')
 pre=E/'public-entry-preimages'/name;post=E/'public-entry-after'/name;pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before);post.write_text(after)
 changes.append((p,before,after));proof.append({'path':name,'allPriorAbsoluteURLsRetained':True})
for p,before,after in changes:assert p.read_text()==before
patch=[]
for p,before,after in changes:
 p.write_text(after);patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(p.relative_to(R)),tofile='b/'+str(p.relative_to(R))))
(D/'public-entry.patch').write_text(''.join(patch))
(E/'public-entry-update.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'paths':proof,'sealedGradesRetained':True,'ordinary193ContentRetained':True},indent=2)+'\n')
print('PUBLIC190_UPDATED',len(changes))
