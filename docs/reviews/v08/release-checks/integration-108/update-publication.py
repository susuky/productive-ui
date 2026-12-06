#!/usr/bin/env python3
"""Publish actual Atlas/Kanso comparisons and the complete sealed ordinary103 verdict."""
from pathlib import Path
from PIL import Image
from datetime import datetime,timezone
import json,shutil,difflib,re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-108'
E=R/'evidence/v08/release-checks/integration-108'
W=R/'.artifacts/release-integration-108'
changes={}
def edit(rel,after):
    path=R/rel;before=path.read_text()
    assert before!=after,rel
    target=E/'public-preimages'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_text(before)
    path.write_text(after);changes[rel]=(before,after)
path=R/'docs/cases/product-data.js'
raw=path.read_text()
data=json.loads(raw.strip().removeprefix('export const cases =').strip().removesuffix(';'))
assert sum(len(c['views']) for c in data)==428
def pair(product,iteration,n,before,after,label,note,br,ar):
    dest=R/f'docs/cases/products/{product}/v08/iteration-{iteration}'
    dest.mkdir(parents=True,exist_ok=True)
    size=Image.open(R/before).size;assert size==Image.open(R/after).size,(before,after)
    paths={}
    for source,name in [(before,'before'),(after,'after')]:
        ext=Path(source).suffix
        target=dest/f'{n:02d}-{name}{ext}';shutil.copy2(R/source,target)
        paths[name]=str(target.relative_to(R/'docs/cases'))
    return {'id':f'{product}-evolution{iteration}-{n:02d}','label':label,'width':size[0],'height':size[1],'description':label,'beforeRevision':br,'afterRevision':ar,'note':note,'originalBefore':before,'originalAfter':after,**paths}
a=next(x for x in data if x['id']=='atlas')
an=[]
for n,key,label in [(1,'1440x960-normal-home','Completed workout · 1440 × 960'),(2,'390x844-normal-home','Completed workout · 390 × 844'),(3,'390x480-2x-home','Next workout · 390 × 480 · 2× text'),(4,'training-320-2x-values','Weight and repetitions · 320 × 568 · 2× text')]:
    before='baseline-'+key if n<4 else 'baseline-training-320-2x-values'
    after='candidate-final-'+key
    an.append(pair('atlas',104,n,f'evidence/v08/atlas-evolution-104/{before}.png',f'evidence/v08/atlas-evolution-104/{after}.png',label,'Same complete native fixture and capture settings. The completed hero is123.41px shorter on the short enlarged phone; weight/repetition input alignment changes33.59→0px. Native event time, notes, next-session recording and completed-row controls have operated evidence.','Actual integrated Atlas96','Actual integrated Atlas104'))
a['views']=an+a['views']
a.update(report='products/atlas/v08/iteration-104/README.md',afterCommit='Six actual frontend files integrated and published; typecheck and production build exit0',changes=['Keep recorded training time stable when editing an old note.','Place New workout and View together in the existing completed-workout action area.','Align enlarged training inputs, show the mobile Notes command and make completed-row controls act on their rows.'],checks=['Same native fixture across all eight long-note editing flows; original IDs, order and relationships retained.','Complete and reload the next native session, then read full notes and sets after a whole-browser offline restart.','Actual public entry loads the new assets with zero page errors; service, environment and configuration remain unchanged.'],iteration='Stable event time, immediate next workout and readable mobile training.',review='Cold100 independently froze actual integrated96 at92.75/100. Its original score and deductions remain attached to that build. Evolution104 implements and verifies the resulting daily-use changes; a fresh review has its own record.',defaultViews={'desktop':'atlas-evolution104-01','phone':'atlas-evolution104-02'})
a['capture']='The latest four pairs use the same complete native fixture and matching viewport/text settings. The original comparisons remain available below.'
a['evidence']=[{'label':'Atlas104 actual integration and deployment','href':'../reviews/v08/atlas-evolution-104/INTEGRATION.md'},{'label':'Atlas104 complete before/after native replay','href':'../reviews/v08/atlas-evolution-104/README.md'}]+a['evidence']
k=next(x for x in data if x['id']=='kanso')
kn=[]
for n,key,label in [(1,'1440x960-1x','Readable overview · 1440 × 960'),(2,'390x844-1x','Readable overview · 390 × 844'),(3,'320x568-2x','Readable overview · 320 × 568 · 2× text')]:
    kn.append(pair('kanso',105,n,f'evidence/v08/kanso-evolution-105/before-overview-{key}.jpg',f'evidence/v08/kanso-evolution-105/after-overview-{key}.jpg',label,'Same original four-note workspace. Full titles and native content survive; the attachment caption replaces a raw filename/address excerpt. The320px enlarged card changes349.53→220.81px.','Actual integrated Kanso98','Kanso105 reviewed frontend'))
kn.append(pair('kanso',105,4,'evidence/v08/kanso-evolution-105/after-short-close-obstructed.jpg','evidence/v08/kanso-evolution-105/after-short-panel-390x480-2x.jpg','Context panel close · 390 × 480 · 2× text','Same full long note and panel. The first candidate had a close target obstructed by the enlarged toolbar. The final candidate moves the panel above it and ordinary pointer clicks pass with a44×44px target.','Kanso105 initial candidate with reproduced obstruction','Kanso105 final candidate'))
k['views']=kn+k['views']
k.update(report='products/kanso/v08/iteration-105/README.md',afterCommit='Six actual frontend files integrated with concurrent navigation preserved; typecheck/build exit0 and all12 served assets match',changes=['Keep copy and backlinks together in the note menu and offer backlinks on the selected row.','Use readable native attachment captions in the overview while retaining full search context.','Keep a44×44px context-panel close action above the enlarged mobile toolbar.'],checks=['Four complete notes,124 ordered array paths, native relationships, four document binaries, five version binaries and original attachment bytes survive.','Header/row copy, keyboard relation navigation, full-note reload and normal pointer panel-close operations pass.','Actual integration preserves concurrent tabs.forward/back changes; the existing service publishes all12 entry assets without restart.'],iteration='Consistent note actions and a readable mobile overview.',review='Cold99 independently froze actual integrated98 at96.4/100 and accepted sole-skill daily adoption. The original score stays with that build. Evolution105 implements its observed deductions and preserves the subsequent pointer-obstruction repair.',defaultViews={'desktop':'kanso-evolution105-01','phone':'kanso-evolution105-02'})
k['capture']='The first three new pairs compare the same native workspace before and after105. The fourth preserves a reproduced initial-candidate obstruction and its final repair. Historical inputs and versions remain attached to their own pairs.'
k['evidence']=[{'label':'Kanso105 actual integration and deployment','href':'../reviews/v08/kanso-evolution-105/INTEGRATION.md'},{'label':'Kanso105 original native replay and action checks','href':'../reviews/v08/kanso-evolution-105/README.md'}]+k['evidence']
total=sum(len(c['views']) for c in data);assert total==436
edit('docs/cases/product-data.js','export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
for product,iteration,title in [('atlas',104,'Training Atlas104 — daily training'),('kanso',105,'Kanso105 — note actions and readable overview')]:
    body=f'# {title}\n\nThese pairs preserve the complete original native input and actual capture settings. Each before/after revision is named beside its image.\n\n[Implementation and full replay](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/{product}-evolution-{iteration}/README.md) · [Actual source integration and existing-service deployment](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/{product}-evolution-{iteration}/INTEGRATION.md).\n\nThe preceding independent score remains attached to the version the reviewer actually operated. A later implementation receives its own fresh independent review.\n'
    (R/f'docs/cases/products/{product}/v08/iteration-{iteration}/README.md').write_text(body)

ordinary_en='The newer [ordinary103 package review](docs/reviews/v08/ordinary-cold-103/phase2.md) answers **No / Conditional / Conditional** to sole-skill replacement, ordinary-brief world-class output and autonomous improvement. It would use Productive UI as its main web-product workflow and retain selected specialists. Its operated product scores are **Stillwork43 98, bookshop6 91 and MANRI9 91**. Pickup logistics and the studio inquiry destination drive the next implementation.'
ordinary_zh='較新的 [ordinary103 套件審查](docs/reviews/v08/ordinary-cold-103/phase2.md) 對「只保留這個 Skill／普通需求產出世界級介面／自主改善」依序回答 **No／Conditional／Conditional**。它願意以 Productive UI 作為主要 Web 產品工作流，並保留部分專項工具。實際操作結果為 **Stillwork43：98、書店6：91、MANRI9：91**；取書地點與時間、攝影詢價收件設定是下一輪修正的具體項目。'
for rel,zh in [('README.md',False),('README.zh-TW.md',True)]:
    s=(R/rel).read_text().replace('428','436')
    marker='最新封存評分為' if zh else 'Latest sealed product judgments:'
    old=next(l for l in s.splitlines() if l.startswith(marker))
    new=('最新封存評分為 **Kanso98：96.4、Atlas96：92.75、Stillwork43：98、書店6：91、MANRI9：91**。Stillwork43 通過 ordinary103 事前宣告的世界級門檻；書店6與MANRI9的操作扣分及未通過項目完整公開。每個分數保留原始輸入與評分準則。' if zh else 'Latest sealed product judgments: **Kanso98 96.4, Atlas96 92.75, Stillwork43 98, bookshop6 91 and MANRI9 91**. Stillwork43 passes ordinary103’s preregistered world-class rule; the bookshop and photography deductions and failed gates remain public. Every score stays attached to its frozen input and rubric.')
    s=s.replace(old,new,1)
    s=s.replace('最新 [Kanso99]','[Kanso99]',1) if zh else s.replace('The latest [Kanso99]','The [Kanso99]',1)
    marker2=next(l for l in s.splitlines() if 'phase2.md)' in l and 'Atlas100' in l)
    s=s.replace(marker2,marker2+'\n\n'+(ordinary_zh if zh else ordinary_en),1)
    edit(rel,s)

reg=(R/'docs/reviews/v08/README.md').read_text()
reg=reg.replace('## Latest sealed UI observations: Kanso99, Atlas100 and ordinary95','## Earlier sealed UI observations: Kanso99, Atlas100 and ordinary95',1).replace('The latest [Kanso99 package review]','The [Kanso99 package review]',1).replace('428 paired views','436 paired views')
head='''## Latest sealed UI observations: Kanso99, Atlas100 and ordinary103

| Frozen input actually operated | Score | World-class under its declared rubric |
| --- | ---: | --- |
| [Kanso actual integrated98](kanso-cold-99/phase1.md) | 96.4/100 | Yes |
| [Training Atlas actual integrated96](atlas-cold-100/phase1.md) | 92.75/100 | Yes |
| [Stillwork43](ordinary-cold-103/phase1.md) | 98/100 | Yes |
| [頁邊 bookshop6](ordinary-cold-103/phase1.md) | 91/100 | No |
| [MANRI9](ordinary-cold-103/phase1.md) | 91/100 | No |

Ordinary103 froze its UI scores before reading the skill or competitors. Its 24 representative viewport/text observations preserve complete authored data, native TXT/EML downloads, fresh import and whole-browser offline continuation. Stillwork's enlarged sidebar clips two labels; the bookshop lacks pickup location/hours and has enlarged title/cover deductions; MANRI asks the visitor for the studio recipient and opens credit JSON instead of downloading it. Every original finding stays in its [frozen Phase1 report](ordinary-cold-103/phase1.md).

Its [Phase2 answer](ordinary-cold-103/phase2.md) is **No / Conditional / Conditional** for sole-skill replacement, ordinary-brief world-class output and autonomous improvement. It read all nine official alternatives, ran catalog and Apple guidance probes and operated the rendered audit. Its zero-result Chinese query and incomplete dynamic-text enlargement observation remain recorded. Kanso99 and Atlas100 separately answer Yes to all three questions under their own operated evidence scopes.

[Atlas104](atlas-evolution-104/INTEGRATION.md) and [Kanso105](kanso-evolution-105/INTEGRATION.md) are now integrated and deployed to the existing real products. Their matched before/after checks, complete native comparison and actual publication receipts have separate records. Fresh reviewers operate those actual integrated builds independently.

The six-product catalogue contains **436 paired views**. The latest eight preserve actual Atlas104 and Kanso105 input and capture conditions; every historical pair remains attached to its own revision. [Operate the catalogue](../../cases/).

'''
reg=reg.replace('# v0.8 review and iteration record\n\n','# v0.8 review and iteration record\n\n'+head,1)
edit('docs/reviews/v08/README.md',reg)

p=R/'docs/compare/index.html';s=p.read_text().replace('428 matched real-product views','436 matched real-product views')
for old,new,score_old,score_new in [('Stillwork42','Stillwork43','89.65','98'),('頁邊 bookshop5','頁邊 bookshop6','89.70','91'),('MANRI8','MANRI9','88.40','91')]:
    oldrow=f'<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-95/phase1.md">{old}</a></td><td>{score_old}</td><td>Yes</td><td>No</td></tr>'
    newrow=oldrow.replace('ordinary-cold-95','ordinary-cold-103').replace(old,new).replace(f'>{score_old}<',f'>{score_new}<')
    if old=='Stillwork42':newrow=newrow.replace('<td>No</td>','<td>Yes</td>')
    assert oldrow in s; s=s.replace(oldrow,newrow,1)
s=s.replace('ordinary95 completes native transfer, whole-browser offline use and full multilingual editing in all three products.','ordinary103 completes native transfer, whole-browser offline use and full multilingual editing in all three products. Its bookshop pickup and photography recipient findings remain open in that frozen input.',1)
marker='<p>Kanso92 and Atlas87 accept Productive UI as the sole daily design workflow.'
assert marker in s
s=s.replace(marker,'<p>The newer <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-103/phase2.md">ordinary103 package review</a> answers <strong>No / Conditional / Conditional</strong> to sole-skill replacement, ordinary-brief world-class output and autonomous improvement. It adopts the main web-product workflow while retaining specialists; the observed pickup and recipient details drive the next implementation.</p>'+marker,1)
start=s.index('<section><h2>Latest operated product reviews.');end=s.index('</table>',start)+len('</table>')
table=s[start:end].replace('<th>Daily adoption</th>','')
table=re.sub(r'(<td>(?:96\.4|92\.75|98|91)</td>)<td>Yes</td>',r'\1',table)
s=s[:start]+table+s[end:]
edit('docs/compare/index.html',s)

shutil.copy2(R/'evidence/v08/atlas-evolution-104/candidate-final-1440x960-normal-home.png',R/'docs/work/assets/atlas104.png')
shutil.copy2(R/'evidence/v08/kanso-evolution-105/after-overview-1440x960-1x.jpg',R/'docs/work/assets/kanso105.jpg')
p=R/'docs/work/index.html';s=p.read_text()
assert 'assets/atlas.png' in s and 'assets/kanso89.png' in s
s=s.replace('assets/atlas.png','assets/atlas104.png').replace('src="assets/kanso89.png" width="1440" height="1000" alt="Kanso\'s notebook navigation beside a complete research note"','src="assets/kanso105.jpg" width="1440" height="960" alt="Kanso\'s readable note overview with complete titles and useful native excerpts"')
edit('docs/work/index.html',s)
patch=[]
for rel,(before,after) in changes.items():patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'publication108.patch').write_text(''.join(patch))
(E/'publication108-source.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':list(changes),'beforeViews':428,'afterViews':436,'addedViews':8,'historicalViewsRetained':True,'latestOrdinaryScores':{'Stillwork43':98,'bookshop6':91,'MANRI9':91},'ordinary103Phase2':['No','Conditional','Conditional']},ensure_ascii=False,indent=2)+'\n')
print('PUBLICATION108_READY',len(changes),total,flush=True)
