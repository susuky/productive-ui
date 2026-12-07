from pathlib import Path
from datetime import datetime,timezone
import json,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-130';E=R/'evidence/v08/release-checks/integration-130'
changes={}
def edit(rel,after):
 p=R/rel;before=p.read_text()
 if before==after:return
 pre=E/'public-preimages'/rel;assert not pre.exists(),str(pre)
 pre.parent.mkdir(parents=True,exist_ok=True);pre.write_text(before);p.write_text(after);changes[rel]=(before,after)
frozen=json.loads((R/'docs/reviews/v08/ordinary-cold-129/phase1-frozen.json').read_text())
assert frozen['scores']['stillwork']['total']==98 and frozen['scores']['bookshop']['total']==94 and frozen['scores']['photography']['total']==98
assert not frozen['rubric_changed_after_navigation'] and not frozen['desired_score_supplied']
for rel,zh in [('README.md',False),('README.zh-TW.md',True)]:
 s=(R/rel).read_text()
 rows=[('Stillwork45','Stillwork46','17/20','98/100','Daily Yes; world-class No','Daily and world-class Yes','日常採用 Yes；世界級 No','日常採用與世界級 Yes'),('頁邊書店8' if zh else '頁邊 bookshop8','頁邊書店9' if zh else '頁邊 bookshop9','18/20','94/100','Daily and world-class Yes','Daily Yes; world-class No','日常採用與世界級 Yes','日常採用 Yes；世界級 No'),('MANRI11','MANRI12','19/20','98/100','Daily and world-class Yes','Daily and world-class Yes','日常採用與世界級 Yes','日常採用與世界級 Yes')]
 for old,new,oldscore,newscore,olden,newen,oldzh,newzh in rows:
  a=f'| [{old}](docs/reviews/v08/ordinary-cold-117/phase1.md) | {oldscore} | {oldzh if zh else olden} |'
  b=f'| [{new}](docs/reviews/v08/ordinary-cold-129/phase1.md) | {newscore} | {newzh if zh else newen} |'
  assert a in s,(rel,a);s=s.replace(a,b,1)
 marker='Atlas123對實際Atlas120給出94/100；Kanso118對實際Kanso113給出8.89/10。' if zh else 'Cold123 operates actual Atlas120 at94/100; cold118 operates actual Kanso113 at8.89/10.'
 assert marker in s
 extra=(' [Ordinary129](docs/reviews/v08/ordinary-cold-129/phase1.md) 用自己的完整新資料封存98／94／98；三個首屏皆為15/15。Stillwork與MANRI通過其世界級門檻，書店因兩倍文字下日期與姓名重疊而未通過。四項原始扣分與完整原生重播保留於[整合130](docs/reviews/v08/release-checks/integration-130/README.md)。' if zh else ' [Ordinary129](docs/reviews/v08/ordinary-cold-129/phase1.md) authors its own complete workload and seals98/94/98, with15/15 for all three first views. Stillwork and MANRI pass its world-class gate; bookshop misses it because enlarged pickup dates overlap reader names. All four deductions and the complete native replay remain available in [integration130](docs/reviews/v08/release-checks/integration-130/README.md).')
 paragraph=next(line for line in s.splitlines() if marker in line)
 s=s.replace(paragraph,paragraph+extra,1);edit(rel,s)
reg=(R/'docs/reviews/v08/README.md').read_text()
assert reg.startswith('# v0.8 review and iteration record\n\n## Latest frozen observations and real material production')
reg=reg.replace('## Latest frozen observations and real material production','## Publication128 and earlier frozen observations',1)
head="""## Latest ordinary product review and canonical integration

| Exact independently operated input | Original score | Daily adoption | World-class under its own rubric |
| --- | ---: | --- | --- |
| [Stillwork46](ordinary-cold-129/phase1.md) | 98/100 | Yes | Yes |
| [頁邊 bookshop9](ordinary-cold-129/phase1.md) | 94/100 | Yes | No |
| [MANRI12](ordinary-cold-129/phase1.md) | 98/100 | Yes | Yes |
| [Training Atlas120](atlas-cold-123/phase1.md) | 94/100 | Yes | Yes |
| [Kanso113](kanso-cold-118/phase1.md) | 8.89/10 | Yes | No |

Ordinary129 writes its rubric before navigation, reads no product source, Skill, competitor or previous review, and creates its own full multilingual records. All three first views earn15/15. Its four original deductions concern direct linked-document access, overlapping enlarged pickup dates, staff navigation labels and reference display order. The bookshop's16/20 access dimension and major overlap miss its fixed world-class rule. The complete original screenshots, geometry, native files, byte comparisons, discarded weak text-scaling frames and successful exact scaling remain public.

[Ordinary122](ordinary-evolution-122/report.md) supplies the frozen46/9/12 source revisions and original A/B proof. [Canonical integration130](release-checks/integration-130/README.md) applies the Stillwork and MANRI changes while retaining current metadata, replays all three complete native workloads through fresh import and whole-browser offline first navigation, and tests the extracted566,092-byte bookshop9 ZIP offline. Original117 scores retain their20-point scale and exact prior inputs.

All447 existing paired product views remain unchanged. The latest package judgment remains [Atlas115 Phase2](atlas-cold-115/phase2.md), with its original No / Yes / Conditional answers and source replay. [Skill125's material workflow](skill-evolution-125/README.md) and its actual downloaded photographs remain published.

"""
reg=reg.replace('# v0.8 review and iteration record\n\n','# v0.8 review and iteration record\n\n'+head,1);edit('docs/reviews/v08/README.md',reg)
s=(R/'docs/compare/index.html').read_text()
for old,new,oldscore,newscore,oldjudge,newjudge in [('Stillwork45','Stillwork46','17/20','98/100','Daily Yes; world-class No','Daily and world-class Yes'),('頁邊 bookshop8','頁邊 bookshop9','18/20','94/100','Daily and world-class Yes','Daily Yes; world-class No'),('MANRI11','MANRI12','19/20','98/100','Daily and world-class Yes','Daily and world-class Yes')]:
 a=f'<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-117/phase1.md">{old}</a></td><td>{oldscore}</td><td>{oldjudge}</td></tr>'
 b=f'<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-129/phase1.md">{new}</a></td><td>{newscore}</td><td>{newjudge}</td></tr>'
 assert a in s;s=s.replace(a,b,1)
a='Ordinary117 passes complete native transfer, original timestamps, TXT/EML delivery and whole-browser offline reopening in all three products. Its first-composition, transfer discovery, long-token preview and short enlarged-dialog deductions remain public.'
b='Ordinary129 freezes98/94/98 for Stillwork46, bookshop9 and MANRI12 after complete native transfer, original timestamps, TXT/EML delivery and whole-browser offline reopening. All three first views score15/15. Its four deductions remain public: direct linked-document access, enlarged pickup-date overlap, staff labels and reference display order. The bookshop misses its fixed world-class access gate.'
assert a in s;s=s.replace(a,b,1);edit('docs/compare/index.html',s)
rel='docs/studies/plain-brief-bookshop/index.html';s=(R/rel).read_text()
assert s.count('href="refinement-8/"')==2
s=s.replace('href="refinement-8/"','href="refinement-9/"').replace('packages/bookshop-refinement-8-offline.zip','packages/bookshop-refinement-9-offline.zip').replace('assets/bookshop8.jpg','assets/bookshop9.jpg')
marker='<section><h2>Inspect the complete work.</h2>'
assert marker in s
s=s.replace(marker,marker+'<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-122/report.md">Refinement9</a> gives book details393px of readable height at390×480 with doubled text and keeps staff access in the existing navigation. Its complete local ZIP passes extracted-file offline import and a whole-browser restart. The independent <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-129/phase1.md">cold129 review</a> scores94/100: daily adoption Yes, world-class No, with the original enlarged pickup-date collision and staff-label deductions retained.</p>',1)
edit(rel,s)
rel='docs/work/index.html';s=(R/rel).read_text()
assert s.count('plain-brief-bookshop/refinement-8/')==2
s=s.replace('plain-brief-bookshop/refinement-8/','plain-brief-bookshop/refinement-9/').replace('assets/bookshop8.jpg','assets/bookshop9.jpg');edit(rel,s)
src=R/'evidence/v08/ordinary-evolution-122/bookshop-B-navigation-1440x960-normal.jpg';dst=R/'docs/work/assets/bookshop9.jpg'
assert not dst.exists();shutil.copy2(src,dst)
pairs=json.loads((R/'docs/cases/product-data.js').read_text().strip().removeprefix('export const cases =').strip().removesuffix(';'))
assert sum(len(c['views']) for c in pairs)==447
(D/'publication130.patch').write_text(''.join(''.join(difflib.unified_diff(a.splitlines(True),b.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel)) for rel,(a,b) in changes.items()))
(E/'publication-changes.json').write_text(json.dumps(dict(at=datetime.now(timezone.utc).isoformat(),files=list(changes),newImage=str(dst.relative_to(R)),imageSource=str(src.relative_to(R)),matchedViewCount=447,historicalViewObjectsUnchanged=True,originalFrozenReviewsUnmodified=True),ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(changed=list(changes),newImage=str(dst.relative_to(R)),matchedViewCount=447),ensure_ascii=False))
