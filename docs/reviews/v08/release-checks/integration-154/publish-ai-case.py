from pathlib import Path
from datetime import datetime, timezone
import json, shutil, subprocess, difflib
P=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/ai-discoverability')
D=P/'docs/reviews/v08/release-checks/integration-154'
E=P/'evidence/v08/release-checks/integration-154'
C=A/'examples/productive-ui/publication-154'
assert not C.exists()
assert not subprocess.check_output(['git','status','--porcelain'],cwd=A)
previous=subprocess.check_output(['git','rev-parse','HEAD'],cwd=A,text=True).strip()
assert previous=='434148a44ae65d03d42d79c5a9ef9f0b0210ad8f'
obs=json.loads((E/'live/verification.json').read_text())
ci=json.loads((E/'release154-workflows-final.json').read_text())
assert obs['passed'] and len(obs['installedFiles'])==6 and len(obs['publicFilesAndReports'])==7 and len(obs['browserViews'])==6
assert len(ci)==3 and all(x['conclusion']=='success' for x in ci)
C.mkdir(parents=True)
for src,name in [(E/'live/verification.json','public-observation.json'),(E/'release154-workflows-final.json','site-ci.json'),(D/'verify-live-publication.py','executed-observer.py'),(E/'live-first-attempt/verify-live-publication.py','first-observer.py'),(E/'live-first-attempt/process.log','first-observer-error.log'),(D/'live-observer-correction.patch','observer-correction.patch')]:
    shutil.copyfile(src,C/name)
text="""# Productive UI — published evidence and installation, release154

**The comparison, evidence index and gallery pass six desktop/phone observations. Six installed Skill files and seven public source/download deliveries match their complete expected content.**

The observed Productive UI revision is [980aba8](https://github.com/susuky/productive-ui/commit/980aba8df3800d9c2811f9074e0fc4dd78a7f2be), observed at **OBSERVED_AT**. Check, Publish site and Publish install branch all succeeded for that revision.

[Complete observations](public-observation.json) · [Workflow receipts](site-ci.json) · [Exact executed observer](executed-observer.py)

## Measured public delivery

| Surface | Observed result |
| --- | --- |
| Comparison, evidence and gallery | Three pages at1440×960 and390×844; HTTP200, no page errors or root horizontal overflow. |
| Current review tables | All five original scores and adoption judgments remain together inside the phone viewport. |
| Evidence identity | Matching canonical, description and valid structured data citing the current independent151 report. |
| Installed Skill branch | Six complete files equal the tested source: entry, three references, photographic subject script and Hallmark MIT notice. |
| Public display/navigation files | llms.txt, reference.css and the Stillwork cover equal their complete expected sources. |
| Original independent reports | Atlas149, Kanso150 and ordinary151 equal the complete sealed reports at the exact Git revision. |
| Real application download | Chromium clicked the published bookshop link; the566,477-byte downloaded ZIP equals the package already operated offline. |

The raw observation retains actual URLs, metadata, table rows, dimensions and source byte counts. The package is obtained through the entry visible on the production page.

## Current claims and original evidence

| Operated product | Original score | Daily adoption | World-class |
| --- | ---: | --- | --- |
| Training Atlas139 |8.08/10|Yes|No|
| Kanso140 |86/100|Yes|No|
| Stillwork48 |84/100|Yes|No|
| 頁邊 bookshop11 |90/100|Yes|No|
| MANRI14 |90/100|Yes|No|

The current table is in server-delivered HTML. llms.txt links directly to the original reports. Earlier scores retain their exact products, rubrics and deductions. The reader's page, agent navigation index and primary evidence therefore describe the same measured result.

[Comparison](https://susuky.github.io/productive-ui/compare/) · [Evidence](https://susuky.github.io/productive-ui/evidence/) · [Gallery](https://susuky.github.io/productive-ui/work/) · [Agent navigation](https://susuky.github.io/productive-ui/llms.txt)

## Actual deployment-path correction

The first observer requested the ZIP at its checkout-relative Pages path and received404. The existing builder retains archives in Git and rewrites the visible download link to the exact revision. Following that published link in Chromium completed the real download and full-byte comparison.

[Original source](first-observer.py), [original failure](first-observer-error.log) and [the focused correction](observer-correction.patch) remain available. The public download entry already pointed at the correct file. Follow the deployed entry and inspect the file it delivers.

## Search outcome and earlier crawl

The fixed query remains unquoted productive-ui, English results for Taiwan with hl=en, gl=tw and pws=0. The last completed direct Google observation contains eight organic entries: Behance first and neither owned target present. Subsequent observed verification pages provide no ordered result list.

**Organic position1 remains unmet.** This publication records no new Google query or AI-answer citation.

[Original Google results](../publication-91/google-ui-observation.json) · [Original subsequent verification page](../publication-91/release/google-observation.json)

[Release114](../publication-114/README.md) retains its21-route check and12-page crawl:0 findings,162 discovered URLs and150 unvisited. Each record retains its measured release and scope. Release154 examines the new publication, citations, installation files and actual download above.

## Repeat an observation

Open the three pages at the recorded viewport sizes, inspect the current table and its linked sources, and follow the bookshop's visible download entry. The retained execution source records the original checkout paths and every comparison.

For a new bounded crawl with the installed tool, use a separate output:

    python3 skills/ai-discoverability/scripts/audit.py https://susuky.github.io/productive-ui/ --max-pages 12 --output current.json --markdown current.md

Retain the observed URLs, source revision and actual outcomes when the live site advances.
""".replace('OBSERVED_AT',obs['at'])
(C/'README.md').write_text(text)
before={};after={}
def edit(rel,new):
    p=A/rel;old=p.read_text();assert new!=old
    before[rel]=old;after[rel]=new
    q=E/'ai-case154-before'/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_text(old)
    p.write_text(new)
rel='README.md';old=(A/rel).read_text();paragraph=next(p for p in old.split('\n\n') if p.startswith('The [Productive UI live case]'))
new="The [Productive UI live case](examples/productive-ui/README.md) retains its baseline and every observation. Its [latest public record](examples/productive-ui/publication-154/README.md) operates comparison, evidence and gallery at desktop/phone widths, verifies six installed Skill files and seven complete source/download deliveries. Current independent scores are linked in initial HTML and the agent navigation index; all three release workflows succeeded. The [earlier21-route and12-page crawl](examples/productive-ui/publication-114/README.md) retains0 findings,162 discovered URLs and150 unvisited under its original scope. The last completed direct Google page contains8 organic entries with the owned targets absent; later verification pages contain no ordered result list."
edit(rel,old.replace(paragraph,new))
rel='README.zh-TW.md';old=(A/rel).read_text();paragraph=next(p for p in old.split('\n\n') if p.startswith('[Productive UI 正式網站案例]'))
new="[Productive UI 正式網站案例](examples/productive-ui/README.md)保留基線與每輪觀察。[最新公開紀錄](examples/productive-ui/publication-154/README.md)實際操作比較頁、證據頁與作品集的桌面／手機版，核對6個正式Skill檔案及7份完整公開來源／下載交付；最新獨立成績直接出現在初始HTML與agent導覽索引，三項發布CI均成功。[前一輪21條路徑與12頁爬取](examples/productive-ui/publication-114/README.md)保留原本0項finding、162個已發現網址與150個未訪問的範圍。最近一次完整Google結果含8筆自然搜尋、兩個目標皆未出現；後續驗證頁沒有可記錄的排序列表。"
edit(rel,old.replace(paragraph,new))
rel='examples/productive-ui/README.md';old=(A/rel).read_text();paragraph=next(p for p in old.split('\n\n') if p.startswith('**Latest observation:**'))
new="**Latest observation:** [Release154: six desktop/phone views, six complete installed Skill files, seven source/download deliveries and current original review citations](publication-154/README.md). [Release114's route/crawl](publication-114/README.md), [release91](publication-91/README.md) and [release70](publication-70/README.md) retain their exact inputs and observations."
edit(rel,old.replace(paragraph,new))
(D/'ai-case154.patch').write_text(''.join(''.join(difflib.unified_diff(before[p].splitlines(True),after[p].splitlines(True),fromfile='before/'+p,tofile='after/'+p)) for p in before))
selected=list(before)+[str(p.relative_to(A)) for p in C.iterdir() if p.is_file()]
assert not subprocess.check_output(['git','diff','--cached','--name-only'],cwd=A)
subprocess.run(['git','add','--',*selected],cwd=A,check=True)
checked=subprocess.run(['git','diff','--cached','--check'],cwd=A,capture_output=True,text=True)
(E/'ai-case154-diff-check.log').write_text(checked.stdout+checked.stderr);assert checked.returncode==0
for args,log in [(['git','commit','-m','Record current publication and complete install-source verification'],'ai-case154-commit.log'),(['git','push','origin','main'],'ai-case154-push.log')]:
    with (E/log).open('w') as output:result=subprocess.run(args,cwd=A,stdout=output,stderr=subprocess.STDOUT)
    assert result.returncode==0,(log,(E/log).read_text()[-3000:])
head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=A,text=True).strip()
assert subprocess.check_output(['git','ls-remote','origin','refs/heads/main'],cwd=A,text=True).split()[0]==head
(E/'ai-case154-publication.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'previous':previous,'commit':head,'remoteConfirmed':True,'files':selected,'inputProductiveUIRevision':obs['mainCommit'],'shippingSkillUnchanged':True,'originalGoogleObservationUnchanged':True},ensure_ascii=False,indent=2)+'\n')
print('AI_CASE154_PUBLISHED',head,len(selected),flush=True)
