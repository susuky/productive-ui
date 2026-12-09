from pathlib import Path
from datetime import datetime,timezone
import json,re,subprocess,tarfile,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/completed-reviews-378'
E=R/'evidence/v08/release-checks/completed-reviews-378'
A=R/'.artifacts/release-checks/completed-reviews-378'
for rel in ['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html']:
    p=E/'source-before'/rel;p.parent.mkdir(parents=True,exist_ok=True)
    assert not p.exists(),str(p)
    p.write_bytes((R/rel).read_bytes())
en=(R/'README.md').read_text()
en,n=re.subn(r'^The subsequent Atlas 368 and Kanso 365 repairs.*$', 'The subsequent Atlas 368 and Kanso 365 repairs have complete implementation evidence and await their own independent judgments. Shipping Skill 359 now has sealed adoption reviews of [88/100](docs/reviews/v08/kanso-cold-361/phase2/adoption-report-sealed.md) and [86/100](docs/reviews/v08/atlas-cold-364/phase2-final.md). Both choose it as their main UI Skill and accept autonomous delivery; both retain specialists and judge the achieved novice result below world-class. Their separately built Soundings products scored 90/100 and 91/100. [Complete source, original attempts and replay](docs/reviews/v08/release-checks/completed-reviews-378/README.md).',en,flags=re.M);assert n==1
en=en.replace('The install branch contains the shipping Skill and its license. Working examples and review records live here.','The install branch contains the shipping Skill and its license. Working examples and review records live here. [Actual Codex, Claude Code and Cursor installations](docs/reviews/v08/release-checks/install-376/README.md) each received all 60 files unchanged.')
(R/'README.md').write_text(en)
zh=(R/'README.zh-TW.md').read_text()
zh,n=re.subn(r'^後續 Atlas 368 與 Kanso 365 修正.*$', '後續 Atlas 368 與 Kanso 365 修正已具備完整實作證據，將接受自己的獨立評分。正式 Skill 359 的採用審查已封存為 [88/100](docs/reviews/v08/kanso-cold-361/phase2/adoption-report-sealed.md) 與 [86/100](docs/reviews/v08/atlas-cold-364/phase2-final.md)。兩位都選它作為主要 UI Skill、認可自主完成，也都保留專門套件，並判定此次非設計者成品尚未達世界級。兩位各自做出的 Soundings 產品為 90/100 與 91/100。[完整來源、原始失敗與重播材料](docs/reviews/v08/release-checks/completed-reviews-378/README.md)。',zh,flags=re.M);assert n==1
zh=zh.replace('安裝分支包含正式 Skill 與授權；實際作品及完整審查紀錄保存在此 repo。','安裝分支包含正式 Skill 與授權；實際作品及完整審查紀錄保存在此 repo。[Codex、Claude Code 與 Cursor 實際安裝](docs/reviews/v08/release-checks/install-376/README.md) 各取得完整 60 檔，內容全部一致。')
(R/'README.zh-TW.md').write_text(zh)
llms=(R/'docs/llms.txt').read_text()
llms=llms.replace('Independent 361 and 364 assessments are in progress.','Independent 361 and364 adoption assessments are sealed at88/100 and86/100; their separately built products scored90/100 and91/100.')
old='- Skill359 is being assessed by fresh reviewers361 and364 through ordinary tasks and nine official source comparisons. No final Skill359 adoption score is assigned in this publication.'
new='- [Skill359 adoption review361](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-361/phase2/adoption-report-sealed.md):88/100; main Skill Yes, sole Skill No, autonomous Yes, novice world-class No and100k potential No at this freeze. Its independently built Soundings product scored90/100.\n- [Skill359 adoption review 364](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-364/phase2-final.md):86/100; main Skill Yes, sole Skill No, autonomous Yes, novice world-class No and100k potential Yes with concrete remaining conditions. Its independently built Soundings product scored91/100.\n- [Complete review replays378](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/completed-reviews-378/README.md): original full work, both product sources, first failures and original sealed outcomes.\n- [Actual public installations376](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/install-376/README.md): Codex, Claude Code and Cursor each installed all 60 files from the public branch; complete bytes equal the reviewed359 source.'
assert old in llms;llms=llms.replace(old,new);(R/'docs/llms.txt').write_text(llms)
html=(R/'docs/evidence/index.html').read_text()
start=html.index('<section><h2>The installed Skill, through 359.</h2>')
end=html.index('</section>',start)+len('</section>')
section='<section><h2>The installed Skill, through 359.</h2><p>The <a href="../reviews/v08/skill-refinement-359/README.md">complete 60-file package</a> has two sealed independent adoption reviews. Each reviewer built and operated a complete ordinary product before reading nine official alternatives.</p><div class="table-wrap"><table><thead><tr><th>Review</th><th>Skill adoption</th><th>Built product</th><th>Main Skill</th><th>Sole Skill</th><th>Novice world-class</th></tr></thead><tbody><tr><td><a href="../reviews/v08/kanso-cold-361/phase2/adoption-report-sealed.md">361</a></td><td>88/100</td><td>90/100</td><td>Yes</td><td>No</td><td>No</td></tr><tr><td><a href="../reviews/v08/atlas-cold-364/phase2-final.md">364</a></td><td>86/100</td><td>91/100</td><td>Yes</td><td>No</td><td>No</td></tr></tbody></table></div><p>Both accepted autonomous delivery and retained specialists. Review 361 would not back 100,000 stars at this freeze; review 364 sees that market potential and calls for a more distinctive result and shorter first success. Their original criteria, scores, complete work and first failures remain in the <a href="../reviews/v08/release-checks/completed-reviews-378/README.md">complete replay material</a>.</p><p><a href="../reviews/v08/release-checks/install-376/README.md">Actual public installations</a> in separate Codex, Claude Code and Cursor projects each received all 60 files unchanged. The earlier 352 judgments remain in <a href="../reviews/v08/kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md">review 353</a> and <a href="../reviews/v08/atlas-cold-354/phase2-skill-adoption-review.md">review 354</a>.</p></section>'
(R/'docs/evidence/index.html').write_text(html[:start]+section+html[end:])
a364=R/'.artifacts/atlas-cold-364/phase2'
d364=R/'docs/reviews/v08/atlas-cold-364'
e364=R/'evidence/v08/atlas-cold-364/phase2'
archive=A/'atlas364-phase2-complete-replay.tar.gz';assert not archive.exists()
parts=[a364/name for name in ['deliverable','first-working-source','skill','runtime','recipient','original-full-day-with-pending.json','invalid-day.json']]
parts += [R/'.artifacts/atlas-cold-364/product/review-tools',e364]
parts += sorted(p for p in d364.iterdir() if p.name.startswith('phase2'))
with tarfile.open(archive,'w:gz') as out:
    for p in parts:out.add(p,arcname=p.relative_to(R).as_posix())
kansoarchive=A/'kanso361-phase2-complete-replay.tar.gz'
shutil.copyfile(R/'.artifacts/kanso-cold-361/phase2-complete-replay.tar.gz',kansoarchive)
assets=[{'name':archive.name,'path':archive.relative_to(R).as_posix(),'bytes':archive.stat().st_size,'label':'Atlas reviewer364 · complete Phase2 original/final product, Skill, native work and evidence'},
{'name':'kanso361-phase2-complete-replay.tar.gz','path':kansoarchive.relative_to(R).as_posix(),'bytes':(R/'.artifacts/kanso-cold-361/phase2-complete-replay.tar.gz').stat().st_size,'label':'Kanso reviewer361 · complete Phase2 original/final product, Skill, native work and evidence'}]
for row in assets:row['url']='https://github.com/susuky/productive-ui/releases/download/completed-reviews-378/'+row['name']
(E/'release-assets.json').write_text(json.dumps(assets,indent=2)+'\n')
(E/'preparation.json').write_text(json.dumps({'observedAt':datetime.now(timezone.utc).isoformat(),'sourceBefore':'62767fa326d2415cb71db0e367257e434a67ec21','updated':['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html'],'assets':assets},indent=2)+'\n')
print(json.dumps({'assets':assets,'entryUpdates':4},indent=2),flush=True)
