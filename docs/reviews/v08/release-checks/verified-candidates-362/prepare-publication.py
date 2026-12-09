"""Publish completed candidates with their exact independent judgments."""
from pathlib import Path
import json, shutil, re, subprocess, zipfile
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/verified-candidates-362'
E=R/'evidence/v08/release-checks/verified-candidates-362'
A=R/'.artifacts/release-checks/verified-candidates-362'
for p in (D,E,A): p.mkdir(parents=True,exist_ok=True)
maintained=['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html']
before={}
for name in maintained:
    before[name]=(R/name).read_text()
    dest=E/'source-before'/name
    assert not dest.exists(),'Already prepared; inspect before repeating'
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(before[name])
skill=R/'docs/reviews/v08/skill-evolution-352/after'
ship=R/'skills/productive-ui'
sf={str(p.relative_to(skill)):p.read_bytes() for p in skill.rglob('*') if p.is_file() and '__pycache__' not in p.parts}
actual={str(p.relative_to(ship)):p.read_bytes() for p in ship.rglob('*') if p.is_file() and '__pycache__' not in p.parts}
assert sf==actual and len(sf)==60
(E/'skill-source-comparison.json').write_text(json.dumps({'frozenSource':'docs/reviews/v08/skill-evolution-352/after','shippingSource':'skills/productive-ui','files':60,'allCompleteFileBytesEqual':True},indent=2))
runtime=[]
for product,slug in [('cue','cue-desk'),('shoe','shoe-bench')]:
    base=R/'docs/reviews/v08/cue-shoe-refinement-346'/product
    for p in sorted((base/'source').iterdir()):
        if not p.is_file(): continue
        target=R/'docs/apps'/slug/p.name
        old=base/'before-source'/p.name
        assert target.exists() and target.read_bytes()==old.read_bytes(),str(target)+' differs from the operated baseline'
        saved=E/'source-before'/target.relative_to(R)
        saved.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(target,saved)
        shutil.copy2(p,target)
        runtime.append({'path':str(target.relative_to(R)),'candidate':str(p.relative_to(R)),'completeBytesEqual':target.read_bytes()==p.read_bytes(),'changed':old.read_bytes()!=p.read_bytes()})
(E/'runtime-integration.json').write_text(json.dumps(runtime,indent=2))
fresh_en="""[Skill 352](docs/reviews/v08/skill-evolution-352/README.md) ships a complete **60-file design-engineering package**. Actual cases cover active-form portable capture, interruption-safe motion, complete editable brand materials and platform-specific implementation routes.

| Exact product and independent review | Score | Daily use | First-view wow | Novice world-class |
|---|---:|---|---|---|
| [Training Atlas 349 · review 354](docs/reviews/v08/atlas-cold-354/phase1-product-review.md) | **96/100** | Yes | Yes | Yes |
| [Kanso 344 · review 353](docs/reviews/v08/kanso-cold-353/PHASE1-REPORT-SEALED.md) | **93/100** | Yes | No | No |
| [Silver Room 340 · review 345](docs/reviews/v08/novice-product-cold-345/review.md) | **94/100** | Yes | No | No |

Two reviewers separately operated ordinary products using the complete 352 package. [Review 353](docs/reviews/v08/kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md) scored it **90/100**; [review 354](docs/reviews/v08/atlas-cold-354/phase2-skill-adoption-review.md) scored it **91/100**. Both chose it as their main UI Skill and judged autonomous design engineering Yes. Both answered uninstall-all No; their novice-world-class judgments were No and Yes respectively. The actual criteria, first impressions, source comparisons and failures remain public.

### Operate the complete refinements

- [Training Atlas 349](docs/reviews/v08/actual-refinement-349/README.md): athletic typography, a working workout surface and complete original records. Its later independent 354 review preserves 183 records, three original media files and three drafts through real new work, cold offline use and two empty restores.
- [Kanso 344](docs/reviews/v08/actual-refinement-344/IMPLEMENTATION.md): complete visible pending work in native export, stable history and full original attachments. The complete 353 review uses 20 notes, 59 versions and 14 attachments.
- [Silver Room 351](docs/reviews/v08/novice-refinement-351/README.md): a wider film-processing workbench, serialized incoming updates, durable synchronization acknowledgement and immutable new history snapshots. Its actual final work contains 15 orders, four drafts, 104 history entries and 33 original files; both final-source empty restores and the whole-browser/server offline cold start pass complete-value comparisons.
- [Cue Desk and Shoe Repair 346](docs/reviews/v08/cue-shoe-refinement-346/README.md): complete maintained product sources, two visual directions, actual original work and customer handoffs. The live static products now use these exact operated sources.

[Complete portable materials](docs/reviews/v08/release-checks/verified-candidates-362/README.md) contain runnable source, original inputs and retained outputs. Newer candidates keep their own evidence; scores above belong to the exact sources that were independently reviewed.

"""
fresh_tw="""[Skill 352](docs/reviews/v08/skill-evolution-352/README.md) 是完整 **60 檔的設計工程套件**，已實際操作保留編輯狀態的可攜擷取、可中斷動態、完整可編輯品牌材料，以及各平台的實作入口。

| 精確產品版本與獨立審查 | 分數 | 日常使用 | 第一眼 wow | 非設計者世界級 |
|---|---:|---|---|---|
| [Training Atlas 349 · review 354](docs/reviews/v08/atlas-cold-354/phase1-product-review.md) | **96/100** | Yes | Yes | Yes |
| [Kanso 344 · review 353](docs/reviews/v08/kanso-cold-353/PHASE1-REPORT-SEALED.md) | **93/100** | Yes | No | No |
| [銀鹽工作室 340 · review 345](docs/reviews/v08/novice-product-cold-345/review.md) | **94/100** | Yes | No | No |

兩位 reviewer 各自以完整 352 套件操作普通產品任務。[Review 353](docs/reviews/v08/kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md) 為 **90/100**，[review 354](docs/reviews/v08/atlas-cold-354/phase2-skill-adoption-review.md) 為 **91/100**。兩位都選擇作為主要 UI Skill，並認可自主設計工程能力；卸載全部替代方案皆為 No，非設計者世界級則分別為 No 與 Yes。原始判準、初見、來源比較與實際失敗全部保留。

### 操作完整的新版本

- [Training Atlas 349](docs/reviews/v08/actual-refinement-349/README.md)：運動風格字體、可操作的訓練工作區與完整原始紀錄。後續獨立 354 審查經過真實新工作、冷啟離線、兩次空白還原，保留 183 records、3 個原始媒體與 3 份草稿。
- [Kanso 344](docs/reviews/v08/actual-refinement-344/IMPLEMENTATION.md)：原生匯出保留可見的待同步工作、穩定歷史與完整附件；353 的最終完整工作包含 20 篇筆記、59 個版本與 14 份附件。
- [銀鹽工作室 351](docs/reviews/v08/novice-refinement-351/README.md)：更完整的沖掃工作區、依序處理外來更新、可續接的同步確認與建立時獨立保存的新歷史快照。實作最後包含 15 張工作單、4 份草稿、104 筆歷史、33 份原檔，最終來源完成兩次空白還原與整個 browser/server 關閉後的離線冷啟，完整值均相等。
- [Cue Desk 與履修所 346](docs/reviews/v08/cue-shoe-refinement-346/README.md)：完整維護產品、兩個實際視覺方向、原始工作與客戶交付；公開靜態產品已採用同一份實測來源。

[完整可攜材料](docs/reviews/v08/release-checks/verified-candidates-362/README.md) 包含可執行來源、原始輸入與完整輸出。新候選保留各自證據，上表分數對應實際接受獨立審查的精確版本。

"""
for name,fresh in [('README.md',fresh_en),('README.zh-TW.md',fresh_tw)]:
    s=before[name]
    heading='## Latest operated results' if name=='README.md' else '## 最新實際操作結果'
    if heading not in s:
        matches=[m.group() for m in re.finditer(r'^## .*$',s,re.M) if '最新' in m.group()]
        assert len(matches)==1,matches
        heading=matches[0]
    start=s.index('\n',s.index(heading))+1
    end=s.index('<details>',start)
    insert=s.index('</summary>',end)+len('</summary>')
    old=s[start:end]
    (R/name).write_text(s[:start]+'\n'+fresh+s[end:insert]+'\n\n'+old+s[insert:])
s=before['docs/llms.txt']
s=s.replace('- [Package 342]', '- [Earlier package 342]',1)
marker='## Installed design workflows'
s=s.replace(marker,'- [Current package 352](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-352/README.md): all 60 installed files, nine complete source changes and actual portable-capture, motion, brand and platform workflows.\n\n'+marker,1)
s=s.replace('| Training Atlas325 · review334 | 90/100 | Yes | No |','| Training Atlas349 · review354 | 96/100 | Yes | Yes |')
s=s.replace('| Kanso335 · review339 | 84/100 | No | No |','| Kanso344 · review353 | 93/100 | Yes | No |')
s=s.replace('| Silver Room329 · review336 | 84/100 | Yes | No |','| Silver Room340 · review345 | 94/100 | Yes | No |')
s=s.replace('## Skill adoption and alternatives\n','''## Skill adoption and alternatives

- [Current published 352 adoption review 353](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md): 90/100 overall; main UI Skill Yes, uninstall-all No, autonomous design engineer Yes, novice world-class No, 100k-star potential Yes. Apple Design remains its selected specialist.
- [Independent 352 adoption review 354](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-354/phase2-skill-adoption-review.md): 91/100 overall; main UI Skill Yes, uninstall-all No, autonomous design engineer Yes, novice world-class Yes, 100k-star potential Yes. Modern Web Guidance and Diagram Design are retained as direct specialist entry preferences; the reviewer explicitly records that Productive UI already routes to both.

''',1)
s=s.replace('Latest published adoption decision 336','Earlier published adoption decision 336')
s=s.replace('A new sole-Skill or novice-world-class verdict has not been sealed for 342.','The subsequent 342 adoption decisions are preserved in [343](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-343/06-adoption-report.md) and [345](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-product-cold-345/phase2/).')
s=s.replace('## Latest published, sealed product observations\n','''## Latest published, sealed product observations

- [Atlas349 / review354](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-354/phase1-product-review.md): 96/100; first-view wow, daily use and novice world-class Yes. Complete 183 records, original media and drafts survive actual work, cold offline use and two zero-state restores.
- [Kanso344 / review353](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-353/PHASE1-REPORT-SEALED.md): 93/100; daily use Yes, wow and novice world-class No.
- [Silver Room340 / review345](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-product-cold-345/review.md): 94/100; daily use Yes, wow and novice world-class No.
- [New Silver Room351](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-refinement-351/README.md) and [Cue/Shoe346](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/cue-shoe-refinement-346/README.md): complete operated candidates with their own before/after and native-transfer evidence; new independent scores are recorded separately.

''',1)
s=s.replace('complete operated refinements with fresh independent reviews in progress; their build evidence does not change the earlier sealed scores.','complete earlier refinements; their subsequent independent outcomes are preserved in reviews343 and345.')
(R/'docs/llms.txt').write_text(s)
h=before['docs/evidence/index.html']
for old,new in [
('<tr><td>Training Atlas325 · review334</td><td>90/100</td><td>Yes</td><td>No</td></tr>','<tr><td>Training Atlas349 · review354</td><td>96/100</td><td>Yes</td><td>Yes</td></tr>'),
('<tr><td>Kanso335 · review339</td><td>84/100</td><td>No</td><td>No</td></tr>','<tr><td>Kanso344 · review353</td><td>93/100</td><td>Yes</td><td>No</td></tr>'),
('<tr><td>Silver Room329 · review336</td><td>84/100</td><td>Yes</td><td>No</td></tr>','<tr><td>Silver Room340 · review345</td><td>94/100</td><td>Yes</td><td>No</td></tr>')]:
    assert old in h
    h=h.replace(old,new,1)
h=h.replace('Their new independent reviews are in progress.','Their original independent outcomes are now preserved in reviews 343 and 345.')
start=h.index('<section><h2>The installed Skill, through 342.</h2>')
end=h.index('</section>',start)+len('</section>')
h=h[:start]+'''<section><h2>The installed Skill, through 352.</h2><p>The <a href="../reviews/v08/skill-evolution-352/README.md">complete 60-file package</a> operates active-form portable capture, interruptible motion, complete brand materials and platform-specific implementation routes. Two independent reviewers sealed their own criteria and built ordinary products before comparing the complete package with nine official alternatives.</p><p><a href="../reviews/v08/kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md">Review 353</a> gives 90/100; <a href="../reviews/v08/atlas-cold-354/phase2-skill-adoption-review.md">review 354</a> gives 91/100. Both choose Productive UI as their main UI Skill and answer autonomous design engineer Yes. Both answer uninstall-all No. Their novice-world-class judgments are No and Yes respectively. The original cases and first failures are preserved.</p></section>'''+h[end:]
needle='<section><h2>Use the products.</h2>'
insert='''<section><h2>Latest complete work.</h2><p><a href="../reviews/v08/atlas-cold-354/phase1-product-review.md">Atlas 349, independently reviewed at 96/100</a>, earns first-view wow, daily use and novice-world-class Yes. <a href="../reviews/v08/kanso-cold-353/PHASE1-REPORT-SEALED.md">Kanso 344 scores 93/100</a> with daily use Yes. <a href="../reviews/v08/novice-product-cold-345/review.md">Silver Room 340 scores 94/100</a>. Each score belongs to that exact source.</p><p><a href="../reviews/v08/novice-refinement-351/comparison.html">Silver Room 351 before and after</a> includes the actual incoming-update race, acknowledgement recovery and immutable-history corrections. Its final 15 orders, four drafts, 104 history entries and 33 original files survive whole-browser/server offline cold start and two empty restores. <a href="../reviews/v08/cue-shoe-refinement-346/README.md">Cue and Shoe Repair 346</a> are the current live static products, with complete original-work and recipient evidence. <a href="../reviews/v08/release-checks/verified-candidates-362/README.md">Download the complete materials.</a></p></section>'''
assert needle in h
h=h.replace(needle,insert+needle,1)
(R/'docs/evidence/index.html').write_text(h)
native_copies=[]
for label,source in [('kanso-cold-353',R/'.artifacts/kanso-cold-353')]:
    dest=R/'evidence/v08'/label/'native-archives'
    for p in sorted(source.glob('*.zip')):
        try:
            with zipfile.ZipFile(p) as z:
                is_native=any(n=='workspace.json' or n.endswith('/workspace.json') for n in z.namelist())
        except zipfile.BadZipFile: continue
        if not is_native: continue
        dest.mkdir(parents=True,exist_ok=True)
        out=dest/p.name
        assert not out.exists()
        shutil.copy2(p,out)
        native_copies.append({'source':str(p.relative_to(R)),'public':str(out.relative_to(R)),'bytes':p.stat().st_size,'completeBytesEqual':p.read_bytes()==out.read_bytes()})
k344=R/'.artifacts/actual-refinement-344/frozen/private/complete-workspace.zip'
if k344.exists():
    out=R/'evidence/v08/actual-refinement-344/native-archives/complete-workspace.zip'
    out.parent.mkdir(parents=True,exist_ok=True)
    assert not out.exists()
    shutil.copy2(k344,out)
    native_copies.append({'source':str(k344.relative_to(R)),'public':str(out.relative_to(R)),'bytes':k344.stat().st_size,'completeBytesEqual':k344.read_bytes()==out.read_bytes()})
(E/'public-native-copies.json').write_text(json.dumps(native_copies,indent=2))
release='https://github.com/susuky/productive-ui/releases/download/verified-candidates-362/'
packages=[
('actual-refinement-344','Kanso 344','kanso344-source-dist-tools-config.tar.gz'),
('actual-refinement-349','Training Atlas 349','atlas-refinement-349-portable.tar.gz'),
('cue-shoe-refinement-346','Cue Desk and Shoe Repair 346','cue-shoe-refinement-346-materials.tar.xz'),
('novice-refinement-351','Silver Room 351','silver-room351-full-materials.tar.gz')]
for directory,title,filename in packages:
    dest=R/'docs/reviews/v08'/directory/'PUBLIC-MATERIALS.md'
    assert not dest.exists()
    text='# '+title+' · complete portable materials\n\n[Download the complete source package]('+release+filename+').\n\nThe archive preserves the frozen runnable source, tools and configuration. The implementation report and complete native inputs/outputs retain their exact source versions.\n'
    if directory=='actual-refinement-344':
        text+='\n[Complete native workspace](../../../../evidence/v08/actual-refinement-344/native-archives/complete-workspace.zip) accompanies the source archive.\n'
    if directory=='actual-refinement-349':
        text+='\nThe unchanged exercise-media collection is supplied by the existing [actual-candidates-341 release](https://github.com/susuky/productive-ui/releases/tag/actual-candidates-341). Follow the included portable entry for its local media path.\n'
    dest.write_text(text)
rows='\n'.join('| ['+Path(x['public']).name+'](../../../../'+x['public']+') | '+str(x['bytes'])+' |' for x in native_copies if '/kanso-cold-353/' in x['public'])
(R/'docs/reviews/v08/kanso-cold-353/PUBLIC-MATERIALS.md').write_text('# Review 353 · complete public native archives\n\nThe sealed reports are unchanged. These are complete byte-equal copies of the actual native downloads originally listed under the owned artifact directory. Browser profiles and service runtime data are separate from these native exports.\n\n| Complete native export | Bytes |\n|---|---:|\n'+rows+'\n')
(D/'README.md').write_text("""# Verified candidates and independent reviews · 362

This publication ships the exact 60-file Skill352, the operated Cue/Shoe346 sources, complete portable product candidates and the unchanged independent reviews.

| Exact source | Independent review | Original score |
|---|---|---:|
| Atlas349 | [354](../../atlas-cold-354/phase1-product-review.md) | 96/100 |
| Kanso344 | [353](../../kanso-cold-353/PHASE1-REPORT-SEALED.md) | 93/100 |
| Silver Room340 | [345](../../novice-product-cold-345/review.md) | 94/100 |
| Skill352 | [353](../../kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md) | 90/100 |
| Skill352 | [354](../../atlas-cold-354/phase2-skill-adoption-review.md) | 91/100 |

The 352 adoption reviewers both select main UI Skill and autonomous design engineer. Both retain specialist packages; their novice-world-class answers differ. Their criteria, first impressions and ordinary work remain unchanged.

## Complete products

- [Atlas349 portable material](../../actual-refinement-349/PUBLIC-MATERIALS.md)
- [Kanso344 portable source and complete native workspace](../../actual-refinement-344/PUBLIC-MATERIALS.md)
- [Cue/Shoe346 portable material](../../cue-shoe-refinement-346/PUBLIC-MATERIALS.md)
- [Silver Room351 portable material](../../novice-refinement-351/PUBLIC-MATERIALS.md)
- [All native review353 downloads](../../kanso-cold-353/PUBLIC-MATERIALS.md)

Silver Room351 and Cue/Shoe346 have completed implementation evidence and no replacement self-score. The earlier reviews and failure cases remain available. Atlas338/review343 and Skill342 adoption reviews343/345 are also published as their original historical observations.

The human evidence page, both repository READMEs and llms.txt point to the same evaluated versions. The install branch is generated from the shipping Skill; complete benchmark material stays on main. This publication retains the existing Google rank-one observation as unmet.
""")
(E/'source-change-record.json').write_text(json.dumps({'maintainedFiles':maintained,'runtimeFiles':runtime,'skill':352,'independentProductReviews':[{'source':349,'review':354,'score':96},{'source':344,'review':353,'score':93},{'source':340,'review':345,'score':94}],'independentSkillReviews':[{'source':352,'review':353,'score':90},{'source':352,'review':354,'score':91}],'sealedFilesChanged':False,'googleRankOne':'unmet'},indent=2))
print(json.dumps({'maintained':maintained,'runtimeFiles':len(runtime),'shippingSkillFiles':len(sf),'nativeCopies':len(native_copies)}))
