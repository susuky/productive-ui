from pathlib import Path
from datetime import datetime,timezone
import json,difflib
R=Path("/home/nvidia/ping/productive-ui")
D=R/"docs/reviews/v08/release-checks/integration-128";E=R/"evidence/v08/release-checks/integration-128"
for p in (D,E,R/".artifacts/release-integration-128"):p.mkdir(parents=True,exist_ok=True)
changes={}
def edit(rel,after):
    p=R/rel;before=p.read_text()
    if before==after:return
    dest=E/"public-preimages"/rel;assert not dest.exists(),str(dest)
    dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(before);p.write_text(after);changes[rel]=(before,after)
for rel,zh in [("README.md",False),("README.zh-TW.md",True)]:
    s=(R/rel).read_text()
    replacements={
        "| [Training Atlas112](docs/reviews/v08/atlas-cold-115/phase1.md) | 95/100 |":"| [Training Atlas120](docs/reviews/v08/atlas-cold-123/phase1.md) | 94/100 |",
        "| [Kanso105](docs/reviews/v08/kanso-cold-106/phase1.md) | 93/100 | World-class Yes |":"| [Kanso113](docs/reviews/v08/kanso-cold-118/phase1.md) | 8.89/10 | Daily Yes; world-class No |",
        "| [Kanso105](docs/reviews/v08/kanso-cold-106/phase1.md) | 93/100 | 世界級 Yes |":"| [Kanso113](docs/reviews/v08/kanso-cold-118/phase1.md) | 8.89/10 | 日常採用 Yes；世界級 No |"}
    for a,b in replacements.items():
        if a in s:s=s.replace(a,b,1)
    if zh:
        a="Atlas120與Kanso113的後續修改有各自的原生重播及部署紀錄。"
        b="Atlas123對實際Atlas120給出94/100；Kanso118對實際Kanso113給出8.89/10。兩輪皆保留完整長文、原生資料與整個瀏覽器關閉後離線首次載入的結果，也列出所有扣分。"
        assert a in s;s=s.replace(a,b,1)
        marker="## 競品比較與獨立判斷"
        extra="""素材製作可直接搜尋具體照片主題、檢查來源與授權，將圖片、語意tokens和CSS放進專案。[真實素材製作與裁切](docs/reviews/v08/skill-evolution-125/README.md) 包含兩張實際下載的照片、桌機／手機畫面及離線本地檔案。換風格後，舊版遺失的署名紀錄從1→0修為1→1，兩張照片也完整保留2/2。

"""
    else:
        a="Atlas120 and Kanso113 have separate subsequent native replay and actual publication records."
        b="Cold123 operates actual Atlas120 at94/100; cold118 operates actual Kanso113 at8.89/10. Both retain full long-form content, native data and offline-first navigation after closing the entire browser, with every deduction recorded."
        assert a in s;s=s.replace(a,b,1)
        marker="## Comparison and independent judgment"
        extra="""Branded work can search for the actual photographic subject, inspect its source and terms, and produce local images, semantic tokens and CSS. [Real material production and crops](docs/reviews/v08/skill-evolution-125/README.md) includes two acquired photographs, desktop/phone views and an offline local-file delivery. A style change that previously erased attribution from1 to0 records now retains1/1, and both complete records remain with two photographs.

"""
    assert marker in s;s=s.replace(marker,extra+marker,1)
    edit(rel,s)
reg=(R/"docs/reviews/v08/README.md").read_text()
assert reg.startswith("# v0.8 review and iteration record\n\n## Latest frozen product and package observations")
reg=reg.replace("## Latest frozen product and package observations","## Earlier observations and publication124",1)
new="""## Latest frozen observations and real material production

| Exact independently operated input | Original score | Daily adoption | World-class under its own rubric |
| --- | ---: | --- | --- |
| [Training Atlas120](atlas-cold-123/phase1.md) | 94/100 | Yes | Yes |
| [Kanso113](kanso-cold-118/phase1.md) | 8.89/10 | Yes | No |
| [Stillwork45](ordinary-cold-117/phase1.md) | 17/20 | Yes | No |
| [頁邊 bookshop8](ordinary-cold-117/phase1.md) | 18/20 | Yes | Yes |
| [MANRI11](ordinary-cold-117/phase1.md) | 19/20 | Yes | Yes |

Atlas123 freezes its UI judgment before source or package reading. It preserves30 native records,1,016 field entries,two complete long notes,ten completed sets and a five-set planned rehearsal through fresh transfer and offline first navigation after closing both runtimes and the entire browser. The original38 owner/envelope differences are retained. Its five deductions concern empty-state height, icon discovery, template reuse, repeated per-set chrome and the note dialog heading.

Kanso118 similarly freezes its original10-point rubric. Four complete notes, three notebooks, two explicit links, seven aliases, version binaries and both5,661-byte attachments survive native transfer and cold offline reading. Its8.89 records the exact remaining first-view, title/orientation, media insertion, offline ZIP export, display-name transfer, enlarged button and OCR feedback deductions. The initial inline-enlargement list overlap was an observation-method artifact; the final stylesheet-based replay shows no list overlap, and the frozen report deducts nothing for it.

The latest package verdict remains [Atlas115 Phase2](atlas-cold-115/phase2.md): **No / Yes / Conditional** for universal nine-specialist removal, autonomous operational-web evolution and novice world-class output. UI scores above are separate sealed judgments of their actual inputs.

[Skill125](skill-evolution-125/README.md) then implements specific photographic-subject search and local acquisition, preserves full source/license metadata, and repairs the observed attribution loss when changing styles. Actual same-input comparison changes1→0 retained records to1→1; both complete records remain with two acquired photographs. The exact local output, inspected crops, offline file opening, original missing-license-URL failure and original403 remain available. [Open the material study](skill-evolution-125/material-proof/index.html).

All447 matched product views remain unchanged. [Publication128](release-checks/integration-128/README.md) preserves the original reviews and separately publishes this material capability.

"""
reg=reg.replace("# v0.8 review and iteration record\n\n","# v0.8 review and iteration record\n\n"+new,1)
edit("docs/reviews/v08/README.md",reg)
data=json.loads((R/"docs/cases/product-data.js").read_text().strip().removeprefix("export const cases =").strip().removesuffix(";"))
assert sum(len(c["views"]) for c in data)==447
for c in data:
    if c["id"]=="atlas":
        c["review"]="Cold123 operates the actual integrated120 build and seals94/100: daily adoption and world-class Yes under its original rubric. All30 native records and complete notes survive fresh transfer and cold offline use. Its five exact deductions remain in the original report."
        c["evidence"].insert(0,{"label":"Latest independent UI judgment: actual Atlas120,94/100","href":"../reviews/v08/atlas-cold-123/phase1.md"})
    if c["id"]=="kanso":
        c["review"]="Cold118 operates actual integrated113 and seals8.89/10: daily adoption Yes, world-class No under its original rubric. Complete native notes, versions and attachments survive transfer and cold offline reading. Its remaining deductions, including unavailable offline ZIP export and display-name transfer, remain public."
        c["evidence"].insert(0,{"label":"Latest independent UI judgment: actual Kanso113,8.89/10","href":"../reviews/v08/kanso-cold-118/phase1.md"})
edit("docs/cases/product-data.js","export const cases = "+json.dumps(data,ensure_ascii=False,indent=2)+";\n")
s=(R/"docs/compare/index.html").read_text()
a='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-106/phase1.md">Kanso actual integrated105</a></td><td>93/100</td><td>World-class Yes</td></tr>'
b='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-118/phase1.md">Kanso actual integrated113</a></td><td>8.89/10</td><td>Daily Yes; world-class No</td></tr>'
assert a in s;s=s.replace(a,b,1)
a='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-115/phase1.md">Training Atlas actual integrated112</a></td><td>95/100</td><td>World-class Yes</td></tr>'
b='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-123/phase1.md">Training Atlas actual integrated120</a></td><td>94/100</td><td>Daily and world-class Yes</td></tr>'
assert a in s;s=s.replace(a,b,1)
a="Atlas120 addresses the four115 findings and is deployed with separate source, native replay and actual publication evidence; Kanso113 repairs the106 findings and offline CSV download failure."
b="Cold123 and118 independently operate the actual Atlas120 and Kanso113 builds. Their full native transfer, long content, whole-browser/runtime offline observations and every original deduction remain public."
assert a in s;s=s.replace(a,b,1)
edit("docs/compare/index.html",s)
report=R/"docs/reviews/v08/skill-evolution-125/README.md"
s=report.read_text();s=s.replace("| Operation | Original shipping input | Final candidate |","| Operation | Recorded original or initial attempt | Final candidate |",1);report.write_text(s)
patch="".join("".join(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile="a/"+rel,tofile="b/"+rel)) for rel,(before,after) in changes.items())
(D/"publication128.patch").write_text(patch)
(E/"publication-changes.json").write_text(json.dumps({"recordedAt":datetime.now(timezone.utc).isoformat(),"files":list(changes),"matchedViewCount":447,"historicalViewObjectsUnchanged":True,"originalFrozenReviewsUnmodified":True,"skill125AlreadyIntegrated":True},indent=2)+"\n")
print(json.dumps({"changed":list(changes),"matchedViews":447},indent=2))
