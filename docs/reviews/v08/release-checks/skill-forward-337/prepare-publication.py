from pathlib import Path
import json, shutil, subprocess, difflib
from datetime import datetime, timezone
from PIL import Image

root=Path('/home/nvidia/ping/productive-ui')
docs=root/'docs'
release=docs/'reviews/v08/release-checks/skill-forward-337'
evidence=root/'evidence/v08/release-checks/skill-forward-337'
source=docs/'reviews/v08/novice-evolution-329'
captures=root/'evidence/v08/novice-evolution-329/captures'
case_dir=docs/'cases/products/silver-room/v08/iteration-329'
release.mkdir(parents=True,exist_ok=True)
evidence.mkdir(parents=True,exist_ok=True)
case_dir.mkdir(parents=True,exist_ok=True)
changed=[
 'README.md','README.zh-TW.md','docs/llms.txt','docs/work/index.html',
 'docs/cases/product-data.js','docs/reviews/v08/skill-evolution-330/README.md'
]
for rel in changed:
 p=root/rel
 target=evidence/'source-before'/rel
 target.parent.mkdir(parents=True,exist_ok=True)
 if not target.exists(): shutil.copy2(p,target)

views=[]
for key,label,width,height,before,after in [
 ('phone','Phone · 390 × 844',390,844,'before-390.png','after-final-matched-390.png'),
 ('desktop','Desktop · 1440 × 1000',1440,1000,'before-desktop.png','after-final-matched-1440.png'),
 ('narrow','Small phone · 320 × 844',320,844,'before-320.png','after-final-matched-320.png')
]:
 for name in [before,after]:
  original=captures/name
  assert Image.open(original).size==(width,height)
  shutil.copy2(original,case_dir/name)
 views.append({
  'id':key,'label':label,'width':width,'height':height,
  'description':'The same original three jobs, selected order, complete requirements and original files.',
  'before':f'products/silver-room/v08/iteration-329/{before}',
  'after':f'products/silver-room/v08/iteration-329/{after}'
 })
repo_url='https://github.com/susuky/productive-ui/blob/main/'
case={
 'id':'silver-room','title':'銀鹽 Silver Room',
 'report':'products/silver-room/v08/iteration-329/README.md',
 'task':'Keep each roll, original scan, promise and payment together.',
 'beforeCommit':'Complete supplied 317 app and original native work, retained in novice-evolution-329/before-source and input.',
 'afterCommit':'Frozen forward execution 329, final-source v10, using the complete Skill330 package.',
 'defaultViews':{'desktop':'desktop','phone':'phone'},
 'views':views,
 'capture':'Actual browser screenshots at matched 1440×1000,390×844 and320×844. The selected original job and its full requirements, files and payment state match.',
 'changes':[
  'A persistent order ledger keeps the selected work beside complete per-roll requirements and originals.',
  'Phone requirement text begins at333.53px instead of406.94px at390px, and352.31px instead of519.91px at320px.',
  'Laptop and phone continue shared work through the included service; local pending edits and competing field values remain available.'
 ],
 'checks':[
  'A complete two-roll job was delivered with NT$840 recorded; its customer document returned all four original files byte-for-byte.',
  'Two independent clients continued the work, preserving pending edits and resolving an actual competing change.',
  'Whole-browser/server cold offline return and two genuinely empty restores retained complete native work:984values/9files, then1,051values/10files.',
  'The exact final startup retained1,051native values and all10original files; first failures and source variants remain in the report.'
 ],
 'kept':'All original three jobs, complete prose, original unfinished intake, original files, saved work and correction history.',
 'iteration':'The agent rendered and operated ledger and contact-sheet compositions. After its first usable version, root identified a redundant mobile Back row; the final header gained50.77px. The frozen Skill stayed unchanged.',
 'method':'Before, first usable and final captures remain together. Original input equality, actual downloads, two independent clients and native restore comparisons are public. Run the complete Python service from the repository to share work between devices.',
 'review':'Independent review336 sealed84/100:daily useYes, first-view wowNo, world-classNo. Its first failures and predeclared criteria are retained; Skill adoption is assessed separately.',
 'evidence':[
  {'label':'Complete app and startup','href':repo_url+'docs/reviews/v08/novice-evolution-329/README.md'},
  {'label':'Independent sealed product judgment','href':repo_url+'docs/reviews/v08/novice-product-cold-336/phase1-sealed-score.json'},
  {'label':'Original criteria','href':repo_url+'docs/reviews/v08/novice-product-cold-336/pre-exposure-rubric.json'},
  {'label':'Full implementation report and first failures','href':repo_url+'docs/reviews/v08/novice-evolution-329/report.md'},
  {'label':'Native evidence index','href':repo_url+'docs/reviews/v08/novice-evolution-329/evidence-index.md'},
  {'label':'Matched original native values','href':repo_url+'evidence/v08/novice-evolution-329/matched-final-native-comparison.json'},
  {'label':'Final exact startup comparison','href':repo_url+'evidence/v08/novice-evolution-329/exact-startup-qualified-native-comparison.json'},
  {'label':'Frozen Skill and forward execution','href':repo_url+'docs/reviews/v08/skill-evolution-330/README.md'}
 ]
}
data=docs/'cases/product-data.js'
cases=json.loads(data.read_text().split('=',1)[1].strip().removesuffix(';'))
assert not any(item['id']=='silver-room' for item in cases)
cases.append(case)
data.write_text('export const cases = '+json.dumps(cases,ensure_ascii=False,indent=2)+';\n')
case_report='''# 銀鹽 Silver Room — forward execution329

[Open the matched comparison](https://susuky.github.io/productive-ui/cases/?case=silver-room&mode=compare) · [Complete runnable app](https://github.com/susuky/productive-ui/tree/main/docs/reviews/v08/novice-evolution-329)

A fresh agent received an ordinary film-lab request, the complete existing app and native input, and frozen Productive UI Skill330. It chose and operated two visual compositions, completed a shared phone/laptop service, and retained the first usable result before further feedback.

## Run the shared workspace

From a clone of the repository:

~~~sh
cd docs/reviews/v08/novice-evolution-329
./start.sh
~~~

Open http://localhost:26561 on the laptop. The README explains the shared phone address, offline origin requirements, empty startup and complete native transfers. The delivered workspace contains six jobs, two drafts and ten original files.

## Matched views

The screenshots use the same original three jobs, selected record, full prose, original files and native payment state. Source images were copied without modification.

| View | Original requirement text starts | First usable | Final |
|---|---:|---:|---:|
|1440 ×1000|449.89px|346.89px|346.89px|
|390 ×844|406.94px|384.30px|333.53px|
|320 ×844|519.91px|403.08px|352.31px|

At320px one complete roll is visible in the final first frame; phone body text is16px, up from14.4px. Root's observation about the separate Back row contributed the final50.77px phone improvement after the agent's first result. The full original and first results remain available.

## Complete operated work

The builder completed SR-0043 through two rolls, full requirements, originals, agreed pickup, NT$840 in payments and customer handoff. Four actual original downloads from the customer HTML matched their original bytes. Two independent browser clients preserved pending work and resolved actual competing field edits.

Whole-browser/server cold return retained saved and unfinished work. First empty restore compared984complete values and9original files; after further real work, second empty restore compared1,051values and10original files. Exact final startup matched the latter completely. The first startup omission and its original source remain in the evidence.

## Independent judgment

The independent reviewer336 sealed **84/100**, daily-use **Yes**, first-view wow **No**, and world-class **No**, before reading the Skill or competing repositories. Its own criterion weights and first impression were sealed before the operation chain.

[Sealed product score](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-product-cold-336/phase1-sealed-score.json) · [Predeclared criteria](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-product-cold-336/pre-exposure-rubric.json)

## Sources and native evidence

- [Complete implementation report](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-evolution-329/report.md)
- [Source, before/first/final captures, native downloads, original failures and runtime comparison](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-evolution-329/evidence-index.md)
- [Skill330 and precise contribution attribution](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-330/README.md)

Chrome152 exited withSIGSEGV during the builder's native export. The same saved state and unchanged product path completed in already-installed Chrome for Testing159, whose location root supplied after that failure. Both runtime observations remain recorded.
'''
(case_dir/'README.md').write_text(case_report)

work=docs/'work/index.html'
html=work.read_text()
html=html.replace('Explore fifteen interfaces','Explore sixteen interfaces').replace('All <span>15</span>','All <span>16</span>').replace('>15 projects</p>','>16 projects</p>')
match=__import__('re').search(r'(<script type="application/ld\+json">)(.*?)(</script>)',html,__import__('re').S)
structured=json.loads(match.group(2))
structured['mainEntity']['itemListElement'].append({
 '@type':'ListItem','position':16,'name':'銀鹽 Silver Room',
 'url':'https://susuky.github.io/productive-ui/cases/?case=silver-room&mode=after'
})
html=html[:match.start(2)]+json.dumps(structured,ensure_ascii=False,separators=(',',':'))+html[match.end(2):]
card='''<article class="work-card" data-category="workspaces" data-search="銀鹽 silver room film lab photography rolls scans payments intake shared laptop phone 底片 沖掃 收款">
<a href="../cases/?case=silver-room&amp;mode=after"><div class="work-image"><img src="../cases/products/silver-room/v08/iteration-329/after-final-matched-1440.png" width="1440" height="1000" alt="銀鹽 keeps the selected customer's complete film requirements, original files and payments beside the order ledger" loading="lazy"></div><div class="work-caption"><h2>銀鹽 <span class="name-latin">Silver Room</span></h2><span>Film lab <b aria-hidden="true">↗</b></span></div></a>
</article>
'''
needle='</div>\n<div class="work-empty"'
assert html.count(needle)==1
html=html.replace(needle,card+needle)
work.write_text(html)
for filename,old,new,heading,row,update in [
 ('README.md','Explore fifteen working projects','Explore sixteen working projects','## Latest operated results',
  '| [銀鹽 Silver Room](https://susuky.github.io/productive-ui/cases/?case=silver-room&mode=after) | Continue complete film orders between phone and laptop, preserve original scans, take payments and deliver customer files. | [Run the shared workspace](docs/reviews/v08/novice-evolution-329/README.md) · [Matched before/after](https://susuky.github.io/productive-ui/cases/?case=silver-room&mode=compare) |',
  '[Skill330](docs/reviews/v08/skill-evolution-330/README.md) makes shared access and pending-work preservation explicit. Its fresh-agent [film-lab execution329](docs/reviews/v08/novice-evolution-329/report.md) operates two independent clients, complete customer delivery and two empty restores with1,051native values/10original files retained. [Independent product review336](docs/reviews/v08/novice-product-cold-336/phase1-sealed-score.json) seals84/100, daily useYes, first-view wowNo and world-classNo. Root contributions and first failures remain attributed.'),
 ('README.zh-TW.md','操作十五個實際作品','操作十六個實際作品','## 最新實際結果',
  '| [銀鹽 Silver Room](https://susuky.github.io/productive-ui/cases/?case=silver-room&mode=after) | 在手機與筆電接續完整沖掃訂單，保存原始掃描、收款並交付客戶檔案。 | [啟動共享工作區](docs/reviews/v08/novice-evolution-329/README.md) · [同內容前後對比](https://susuky.github.io/productive-ui/cases/?case=silver-room&mode=compare) |',
  '[Skill330](docs/reviews/v08/skill-evolution-330/README.md) 明確要求先決定跨裝置的共享入口，並保留雙方未完成工作。全新agent的[底片店執行329](docs/reviews/v08/novice-evolution-329/report.md)完成雙獨立客戶端、完整客戶交付及兩次空白還原，保留1,051個原生值與10份原始檔。[獨立產品審查336](docs/reviews/v08/novice-product-cold-336/phase1-sealed-score.json)封存84/100，日常採用Yes、第一眼wow與世界級皆No。root貢獻與原始失敗均保留歸屬。')
]:
 p=root/filename
 text=p.read_text().replace(old,new)
 marker='\n\n'+heading+'\n'
 assert text.count(marker)==1
 text=text.replace(marker,'\n'+row+'\n\n'+heading+'\n\n'+update+'\n',1)
 p.write_text(text)
llms=docs/'llms.txt'
llms.write_text(llms.read_text().replace('fifteen working projects','sixteen working projects'))
skill_note=docs/'reviews/v08/skill-evolution-330/README.md'
text=skill_note.read_text()
old="A separate fresh reviewer is evaluating the frozen application before reading this Skill or the nine competing repositories. Its product score and adoption judgments will remain separate from the builder's observed measurements. This revision records the changed instructions and forward execution; acceptance follows the independent findings."
new="Independent reviewer336 sealed the frozen product at **84/100**, with daily-use **Yes**, first-view wow **No**, and world-class **No**, before reading this Skill or the nine competing repositories. Its [sealed product judgment](../novice-product-cold-336/phase1-sealed-score.json), [predeclared rubric](../novice-product-cold-336/pre-exposure-rubric.json) and [first impression](../novice-product-cold-336/first-impression.json) remain unchanged. The separate Skill-adoption assessment follows that sealed product phase."
assert old in text
skill_note.write_text(text.replace(old,new))

diff=[]
for rel in changed:
 p=root/rel
 target=evidence/'source-after'/rel
 target.parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(p,target)
 before=(evidence/'source-before'/rel).read_text().splitlines(True)
 after=p.read_text().splitlines(True)
 diff.extend(difflib.unified_diff(before,after,fromfile='before/'+rel,tofile='after/'+rel))
(release/'publication.patch').write_text(''.join(diff))
record={
 'preparedAt':datetime.now(timezone.utc).isoformat(),
 'baseCommit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(),
 'newCase':'silver-room','caseViews':3,'allCases':len(cases),
 'allViews':sum(len(x['views']) for x in cases),
 'galleryCount':16,'changedPublicFiles':changed,
 'matchedImages':[{'source':str((captures/name).relative_to(root)),'copy':str((case_dir/name).relative_to(root)),'bytes':(case_dir/name).stat().st_size,'equal':(captures/name).read_bytes()==(case_dir/name).read_bytes()} for name in ['before-desktop.png','before-390.png','before-320.png','after-final-matched-1440.png','after-final-matched-390.png','after-final-matched-320.png']],
 'skillPackageFrozen':all((root/'skills/productive-ui'/rel).read_bytes()==(docs/'reviews/v08/skill-evolution-330/after'/rel).read_bytes() for rel in ['SKILL.md','references/interaction.md']),
 'independentScoreFile':'docs/reviews/v08/novice-product-cold-336/phase1-sealed-score.json'
}
assert record['skillPackageFrozen'] and all(x['equal'] for x in record['matchedImages'])
(evidence/'prepared-publication.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
(release/'README.md').write_text('''# Skill330 and film-lab forward execution329

This publication ships the unchanged frozen Skill330 package and the complete329 source, original inputs, native work, before/first/final captures and original failures. The new Silver Room case uses three matched before/after views; the work gallery now has16projects.

Independent reviewer336 sealed the exact product at84/100, daily-useYes, first-view wowNo and world-classNo. Its immutable score, first impression and predeclared rubric accompany this publication. Later repairs keep those observations.

## Sources

- [Skill revision and forward execution](../../skill-evolution-330/README.md)
- [Runnable film-lab application](../../novice-evolution-329/README.md)
- [Native evidence index](../../novice-evolution-329/evidence-index.md)
- [Matched public case](../../../../cases/products/silver-room/v08/iteration-329/README.md)
- [Sealed independent product judgment](../../novice-product-cold-336/phase1-sealed-score.json)

The final source, startup, final-native-work and frozen-runtime are retained. Mutable runtime files and Python bytecode are excluded from publication. Root's mobile-header contribution and runtime location assistance remain explicitly attributed. Public-source tests use an isolated checkout; formal Atlas/Kanso applications remain read-only.

Preparation and actual verification results are stored under evidence/v08/release-checks/skill-forward-337. The previous333 publication's completed CI and public HTTP receipts are retained alongside their original failed attempts.
''')
print(json.dumps(record,ensure_ascii=False))
