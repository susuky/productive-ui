#!/usr/bin/env python3
"""Publish retained native evidence and actual frontend revisions, with frozen judgments."""
from pathlib import Path
from PIL import Image
from datetime import datetime, timezone
import json, shutil, difflib, re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-119'
E=R/'evidence/v08/release-checks/integration-119'
changes={}
def edit(rel,after):
    p=R/rel; before=p.read_text()
    if before==after:return
    dest=E/'public-preimages'/rel;dest.parent.mkdir(parents=True,exist_ok=True)
    assert not dest.exists(),str(dest)
    dest.write_text(before);p.write_text(after);changes[rel]=(before,after)
def pair(product,n,before,after,label,note,previous,current,iteration):
    dest=R/f'docs/cases/products/{product}/v08/iteration-{iteration}';dest.mkdir(parents=True,exist_ok=True)
    size=Image.open(R/before).size
    assert size==Image.open(R/after).size,(before,after)
    paths={}
    for src,name in [(before,'before'),(after,'after')]:
        p=dest/f'{n:02d}-{name}{Path(src).suffix}';shutil.copy2(R/src,p);paths[name]=str(p.relative_to(R/'docs/cases'))
    return dict(id=f'{product}-evolution{iteration}-{n:02d}',label=label,width=size[0],height=size[1],
      description=label,beforeRevision=previous,afterRevision=current,note=note,originalBefore=before,originalAfter=after,**paths)
data=json.loads((R/'docs/cases/product-data.js').read_text().strip().removeprefix('export const cases =').strip().removesuffix(';'))
assert sum(len(c['views']) for c in data)==436
a=next(c for c in data if c['id']=='atlas')
newa=[]
for n,key,label in [(1,'home-actual-exercises','Actual recorded strength · 1440 × 960'),(2,'set-headings','Readable set headings · 1440 × 960')]:
    newa.append(pair('atlas',n,f'evidence/v08/atlas-evolution-112/02-baseline-{key}.png',f'evidence/v08/atlas-evolution-112/05-candidate-{key}.png',label,
      'Same full native workload and viewport. Home uses actually recorded exercises; set headings change from 12px/19.2px to 14px/21px. Interrupted-save notes and first-template creation have separate complete native operations.',
      'Actual integrated Atlas104','Actual integrated Atlas112',112))
a['views']=newa+a['views']
a.update(report='products/atlas/v08/iteration-112/README.md',afterCommit='Seven frontend files integrated and deployed; actual typecheck and production build exit 0',
  changes=['Recover the complete pending note after an immediate reload.','Show actually recorded exercises and their latest strength estimates.','Make set headings readable and make first-template creation explicit.'],
  checks=['Twenty original native records, ordering and 48 relations survive; the authored edit and new template yield 22 records and 52 relations.','Whole browser and runtime closed; full notes and ten sets remain available on offline first navigation.','Fresh source-blind cold115 authors its own workload and freezes integrated112 at 95/100, passing its declared world-class rule.'],
  iteration='Durable note editing, actual recorded strength and readable training.',
  review='Cold115 independently operates integrated112 and freezes 95/100 under its own preregistered world-class threshold. Its four remaining layout and discovery deductions are preserved. Cold107’s 88.5 belongs to integrated104.',
  capture='The two new desktop pairs preserve the same native workload and capture settings. The phone default retains its explicitly named Atlas104 comparison; every historical pair remains attached to its own version.')
a['defaultViews']['desktop']='atlas-evolution112-01'
a['evidence']=[dict(label='Atlas112 actual integration and deployment',href='../reviews/v08/atlas-evolution-112/INTEGRATION.md'),
dict(label='Atlas115 independent frozen UI review',href='../reviews/v08/atlas-cold-115/phase1.md'),
dict(label='Atlas112 complete matched native replay',href='../reviews/v08/atlas-evolution-112/README.md')]+a['evidence']
k=next(c for c in data if c['id']=='kanso');newk=[]
for n,key,label in [(1,'1440x960-normal-overview','Complete note overview · 1440 × 960'),(2,'390x844-normal-overview','Mobile note overview · 390 × 844'),(3,'child-context','Child-note orientation · 1440 × 960'),(4,'quick-text2x','Readable quick entry · 390 × 480 · 2× text')]:
    newk.append(pair('kanso',n,f'evidence/v08/kanso-evolution-113/before-fixture-{key}.png',f'evidence/v08/kanso-evolution-113/after-final-{key}.png',label,
      'Same four complete notes, native tree and capture settings. The candidate retains full title input, opens the selected child’s ancestors, reduces tag keyboard access from nine Tabs to two, and raises prompt contrast from 3.1658 to 4.5919. Full native PNG and CSV download bytes survive a whole-browser and runtime offline restart.',
      'Actual integrated Kanso105','Actual integrated Kanso113',113))
k['views']=newk+k['views']
k.update(report='products/kanso/v08/iteration-113/README.md',afterCommit='Five frontend files integrated; typecheck/build exit 0 and all 12 served entry assets match',
 changes=['Keep the complete title during immediate typing and preserve native editor history.','Expose child-note ancestry, direct mobile tags and complete metadata width.','Keep both image and CSV attachments downloadable after a completely offline restart.'],
 checks=['Four full notes, native IDs, order, hierarchy, three notebooks, two links and seven aliases survive.','Eight original versions and two native edits remain; full attachment names and bytes match online, offline and after fresh import.','Actual served entry and all 12 assets match the integrated build; concurrent navigation edits are preserved.'],
 iteration='Reliable title entry, immediate orientation and offline native attachments.',
 review='Cold106’s 93/100 and world-class Yes stay attached to integrated105. Evolution113 repairs its five deductions and the subsequently reproduced CSV download failure. A fresh independent review operates integrated113 separately.',
 defaultViews=dict(desktop='kanso-evolution113-01',phone='kanso-evolution113-02'),
 capture='Four new pairs preserve the same complete original workspace and identical viewport/text settings. Original failures and all historical comparisons remain available.')
k['evidence']=[dict(label='Kanso113 actual integration and deployment',href='../reviews/v08/kanso-evolution-113/INTEGRATION.md'),
dict(label='Kanso113 complete native before/after replay',href='../reviews/v08/kanso-evolution-113/report.md')]+k['evidence']
total=sum(len(c['views']) for c in data);assert total==442
edit('docs/cases/product-data.js','export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
for product,iteration,title in [('atlas',112,'Training Atlas112 — durable editing and actual training'),('kanso',113,'Kanso113 — native writing and offline attachments')]:
    p=R/f'docs/cases/products/{product}/v08/iteration-{iteration}/README.md'
    p.write_text(f'# {title}\n\nThe matched pairs retain the same complete original native workload and capture settings. Every image names its before and after revision.\n\n[Complete implementation and native replay](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/{product}-evolution-{iteration}/README.md) · [Actual source integration and existing-service publication](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/{product}-evolution-{iteration}/INTEGRATION.md).\n\nEach independent judgment stays attached to the exact operated build and the reviewer’s original rubric.\n')
for rel,zh in [('README.md',False),('README.zh-TW.md',True)]:
    s=(R/rel).read_text()
    atlas=('| Training Atlas | Evolution112 已上線：立即重載後復原完整筆記、首頁顯示實際記錄的動作、加大組數表頭及清楚的首次建立範本。新無 context reviewer 的 cold115 封存評分為95，通過事前宣告的世界級門檻；剩餘四項扣分公開保留。 | [前後對比、原生操作與部署](docs/cases/products/atlas/v08/iteration-112/README.md) |' if zh else '| Training Atlas | Evolution112 is deployed: complete pending-note recovery, actual recorded exercises, readable set headings and clear first-template creation. Fresh cold115 freezes 95 and passes its declared world-class rule; its four remaining deductions are public. | [Matched views, native operations and deployment](docs/cases/products/atlas/v08/iteration-112/README.md) |')
    kanso=('| Kanso | Evolution113 已上線：完整快速輸入、子頁定位、直接手機標籤、完整欄位與離線附件下載。四篇長筆記、原生關係、歷史版本及PNG／CSV完整內容通過全新匯入和整個瀏覽器／runtime關閉後離線重開。Cold106的93分保留在原版本105。 | [前後對比、原生操作與部署](docs/cases/products/kanso/v08/iteration-113/README.md) |' if zh else '| Kanso | Evolution113 is deployed: complete immediate typing, child orientation, direct mobile tags, full metadata and offline attachments. Four full notes, native relations, versions and PNG/CSV bytes survive fresh import and a whole-browser/runtime offline restart. Cold106’s 93 remains attached to105. | [Matched views, native operations and deployment](docs/cases/products/kanso/v08/iteration-113/README.md) |')
    for start,new in [('| Training Atlas |',atlas),('| Kanso |',kanso)]:
        old=next(l for l in s.splitlines() if l.startswith(start));s=s.replace(old,new,1)
    s=s.replace('436 paired views','442 paired views').replace('436 組前後對比','442 組前後對比')
    prefix='最新封存評分為' if zh else 'Latest sealed product judgments:'
    old=next(l for l in s.splitlines() if l.startswith(prefix))
    new=('最新封存評分為 **Kanso105：93、Atlas112：95、Stillwork44：96、書店7：98、MANRI10：96**。Atlas115與Kanso106通過各自事前宣告的世界級門檻；ordinary111依自己的評分準則把三個產品列為Strong，原始手機版面及攝影時間欄位扣分保留。後續45／8／11改版另有完整原生重播。' if zh else 'Latest sealed product judgments: **Kanso105 93, Atlas112 95, Stillwork44 96, bookshop7 98 and MANRI10 96**. Atlas115 and Kanso106 pass their own preregistered world-class rules. Ordinary111 labels all three products Strong under its own rubric; its mobile-layout and photography timestamp deductions remain public. Successors45/8/11 have separate complete native replay.')
    s=s.replace(old,new,1)
    marker=next(l for l in s.splitlines() if l.startswith('[Atlas107]'))
    follow=('\n\n[Atlas115](docs/reviews/v08/atlas-cold-115/phase1.md) 以自己的完整新資料實際操作已整合112版：20筆原生紀錄、60個時間欄位、兩篇完整長筆記與10組訓練在全新匯入及關閉瀏覽器／runtime後離線續用保持一致，封存95分。' if zh else '\n\n[Atlas115](docs/reviews/v08/atlas-cold-115/phase1.md) independently authors a complete new workload against integrated112:20 native records,60 timestamp fields,two full long notes and ten sets survive fresh import and whole-browser/runtime offline continuation. It freezes95/100.')
    s=s.replace(marker,marker+follow,1)
    edit(rel,s)
reg=(R/'docs/reviews/v08/README.md').read_text().replace('## Latest sealed UI observations: Kanso106, Atlas107 and ordinary103','## Earlier sealed UI observations: Kanso106, Atlas107 and ordinary103',1)
head="""## Latest sealed product observations and actual published successors

| Frozen input actually operated | Score | Reviewer’s declared judgment |
| --- | ---: | --- |
| [Training Atlas integrated112](atlas-cold-115/phase1.md) | 95/100 | World-class Yes |
| [Kanso integrated105](kanso-cold-106/phase1.md) | 93/100 | World-class Yes |
| [Stillwork44](ordinary-cold-111/phase1.md) | 96/100 | Strong |
| [頁邊 bookshop7](ordinary-cold-111/phase1.md) | 98/100 | Strong |
| [MANRI10](ordinary-cold-111/phase1.md) | 96/100 | Strong |

Atlas115 freezes its UI score before source, Skill and competitor reading. Its independently authored20 full native records,60 timestamp fields,two long notes and ten sets survive fresh transfer and a completely closed browser/runtime followed by offline first navigation. Four observed discovery/layout deductions remain in the frozen95.

Ordinary111 retains its own Strong label and all deductions. Its original photography timestamp change remains visible. [Evolution116](ordinary-evolution-116/report.md) publishes Stillwork45,bookshop8 and MANRI11 with matched A/B operations; [canonical integration119](release-checks/integration-119/README.md) replays the complete native records, including photography timestamps, through fresh transfer, native downloads and whole-browser offline reopening. The complete bookshop ZIP also passes extracted-file offline import and browser restart.

[Atlas112](atlas-evolution-112/INTEGRATION.md) and [Kanso113](kanso-evolution-113/INTEGRATION.md) are integrated into the existing real products and published. Kanso113 repairs all five cold106 findings plus the separately reproduced offline CSV download failure. The original scores stay attached to the builds actually reviewed.

The six-product catalogue now contains **442 paired views**. The six new pairs retain actual Atlas112/Kanso113 workloads and matching capture settings; all436 historical pairs remain available. [Operate the catalogue](../../cases/).

"""
reg=reg.replace('# v0.8 review and iteration record\n\n','# v0.8 review and iteration record\n\n'+head,1)
edit('docs/reviews/v08/README.md',reg)
s=(R/'docs/compare/index.html').read_text().replace('436 matched real-product views','442 matched real-product views',1)
start=s.index('<section><h2>Latest operated product reviews.');table_end=s.index('</table>',start)+len('</table>')
old=s[start:table_end];new=old.replace('<th>World-class</th>','<th>Reviewer judgment</th>')
new=new.replace('atlas-cold-107/phase1.md','atlas-cold-115/phase1.md').replace('Training Atlas actual integrated104','Training Atlas actual integrated112').replace('<td>88.5</td><td>No</td>','<td>95</td><td>World-class Yes</td>')
new=new.replace('<td>93</td><td>Yes</td>','<td>93</td><td>World-class Yes</td>')
for before,after,score_old,score_new,judgment in [('Stillwork43','Stillwork44','98','96','Yes'),('頁邊 bookshop6','頁邊 bookshop7','91','98','No'),('MANRI9','MANRI10','91','96','No')]:
    pat=f'<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-103/phase1.md">{before}</a></td><td>{score_old}</td><td>{judgment}</td></tr>'
    assert pat in new,pat
    repl=pat.replace('ordinary-cold-103','ordinary-cold-111').replace(before,after).replace(f'<td>{score_old}</td><td>{judgment}</td>',f'<td>{score_new}</td><td>Strong</td>')
    new=new.replace(pat,repl,1)
s=s[:start]+new+s[table_end:]
marker='<p>Kanso106 preserves four full notes,'
i=s.index(marker);j=s.index('</p>',i)+4
s=s[:i]+"""<p>Atlas115 independently operates integrated112 and freezes95/100 after complete native transfer,60 exact timestamp fields,two full notes and ten sets survive a whole-browser/runtime offline restart. Its remaining four layout/discovery deductions are preserved. Kanso106’s93 belongs to integrated105; integrated113 repairs its five findings and the subsequent CSV download failure. Ordinary111 labels44/7/10 Strong under its own rubric. The new45/8/11 successors preserve full native records, photography timestamps and native deliveries in their separate matched replay.</p>"""+s[j:]
edit('docs/compare/index.html',s)
assets=[('evidence/v08/atlas-evolution-112/05-candidate-home-actual-exercises.png','atlas112.png'),('evidence/v08/kanso-evolution-113/after-final-1440x960-normal-editor.png','kanso113-writing.png'),('evidence/v08/ordinary-evolution-116/stillwork-B-final-initial-1440x960.jpg','stillwork45.jpg'),('evidence/v08/ordinary-evolution-116/photography-B-initial-1440x960.jpg','manri11.jpg'),('evidence/v08/ordinary-evolution-116/bookshop-B-initial-1440x960.jpg','bookshop8.jpg')]
for src,name in assets:shutil.copy2(R/src,R/'docs/work/assets'/name)
s=(R/'docs/work/index.html').read_text()
for before,after in [('assets/atlas104.png','assets/atlas112.png'),('assets/kanso105-writing.png','assets/kanso113-writing.png'),('assets/stillwork43.jpg','assets/stillwork45.jpg'),('assets/manri9.jpg','assets/manri11.jpg'),('assets/bookshop7.jpg','assets/bookshop8.jpg'),('plain-brief-bookshop/refinement-7/','plain-brief-bookshop/refinement-8/')]:
    assert before in s,before;s=s.replace(before,after)
edit('docs/work/index.html',s)
s=(R/'docs/studies/plain-brief-bookshop/index.html').read_text()
s=s.replace('refinement-7/','refinement-8/').replace('bookshop7.jpg','bookshop8.jpg').replace('bookshop-refinement-7-offline.zip','bookshop-refinement-8-offline.zip')
s=s.replace('Current refinement7 gives each cover its own illustration, keeps long titles readable in the narrow reservation list and carries the store’s pickup address and hours into each new reservation. Owner settings are available from the existing data menu. The complete local download preserves full records, pickup snapshots and unfinished drafts through native transfer and whole-browser offline reopening.','Current refinement8 keeps the original illustrated covers, readable long titles and pickup details. Owner settings sit in the existing footer. Complete reservations and unfinished drafts survive native transfer, TXT delivery and a whole-browser offline restart. The downloadable app also passes extracted-file offline use.')
s=s.replace('ordinary-evolution-109/report.md','ordinary-evolution-116/report.md').replace('Refinement7 and its complete matched evidence','Refinement8 and its complete matched evidence')
edit('docs/studies/plain-brief-bookshop/index.html',s)
for rel in ['docs/cases/index.html','docs/work/index.html','docs/compare/index.html','docs/demo/index.html','docs/studies/plain-brief-photography/index.html','docs/studies/plain-brief-bookshop/index.html']:
    p=R/rel;s=p.read_text()
    s=re.sub(r'("dateModified"\s*:\s*")[^"]+(")',r'\g<1>2026-12-06\2',s)
    # Existing canonical metadata is retained; only the real modification date changes.
    if s!=p.read_text():
        if rel in changes:p.write_text(s);changes[rel]=(changes[rel][0],s)
        else:edit(rel,s)
patch=[]
for rel,(before,after) in changes.items():patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'publication119.patch').write_text(''.join(patch))
(E/'publication119-source.json').write_text(json.dumps(dict(at=datetime.now(timezone.utc).isoformat(),files=list(changes),beforeViews=436,afterViews=442,addedViews=6,historicalViewsRetained=True,atlas115=95,ordinary111=dict(stillwork44=96,bookshop7=98,photography10=96),ordinary111Label='Strong',artifacts=assets),ensure_ascii=False,indent=2)+'\n')
print('PUBLICATION119_READY',len(changes),total,flush=True)
