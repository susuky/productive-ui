from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,difflib
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/release-checks/integration-202";E=R/"evidence/v08/release-checks/integration-202"
assert json.loads((E/"kanso-deployment/deployment.json").read_text())["sameBackendServiceAndProcess"]
assert json.loads((E/"kanso-latest-native-completion/verification.json").read_text())["complete"]
assert json.loads((E/"kanso-latest-fresh-restore/verification.json").read_text())["complete"]
assert json.loads((E/"atlas-native-current/10-complete-native-proof.json").read_text())["integration202Complete"]
for rel in ["ordinary-cold-203/phase1-sealed.md","ordinary-cold-203/phase2-adoption.md","frame-cold-204/report.md","atlas-cold-205/02-phase1-sealed.md"]:
 assert(R/"docs/reviews/v08"/rel).is_file()
receipt=E/"public202-update.json";assert not receipt.exists()
changes=[]
def alter(rel,fn):
 p=R/rel;before=p.read_text();after=fn(before);assert before!=after,rel
 changes.append((rel,before,after))
def row_replace(text,start,replace):
 rows=[row for row in text.splitlines()if row.startswith(start)];assert len(rows)==1,(start,len(rows))
 return text.replace(rows[0],replace(rows[0]),1)
atlas="| Training Atlas 202 | Deployed fZbC-Kf9 preserves the latest source and complete native work: 90-record restore, 83 pending plan fields, full original media and the next Save. Fresh cold205 independently scores this exact build 85.2/100, daily Yes and world-class No; plan reuse, long-plan action placement and unprimed restored-image offline preview are concrete next fixes. | [Current deployment](PREFIXrelease-checks/integration-202/atlas-current-result.md) · [Sealed cold205](PREFIXatlas-cold-205/02-phase1-sealed.md) |"
kanso="| Kanso 202 | Deployed Cxi0QbWP fixes native clear/rewrite, offline save state and original-attachment quick capture. All 25 native binaries and nine note files remain exact through whole-Chrome cold offline reopening; only the export envelope time changes. Nine notes, sixteen versions and all seven original attachments pass empty restoration and the next native Save. | [Actual deployment and complete evidence](PREFIXrelease-checks/integration-202/kanso-current-result.md) · [198 original before/after](PREFIXkanso-evolution-198/README.md) |"
frame="| Frame Studio 201 | An ordinary framing-studio brief produces a working artwork, customer, material-price and quote workflow, including native original-image transfer and offline continuation. Fresh cold204 scores the exact first delivery 90/100 and accepts daily use; record ordering and workspace settings remain a documented round-trip gap. | [Original brief and first-to-final work](PREFIXnovice-builder-201/README.md) · [Independent cold204](PREFIXframe-cold-204/report.md) |"
review_rows=[
("Stillwork 53 / cold203","91.5","Daily Yes; world-class Yes.","ordinary-cold-203/phase1-sealed.md"),
("Book 16 / cold203","92","Daily Yes; world-class Yes.","ordinary-cold-203/phase1-sealed.md"),
("MANRI 20 / cold203","93","Daily Yes; world-class Yes.","ordinary-cold-203/phase1-sealed.md"),
("Morrow refinement3 / cold203","91.5","Daily Yes; world-class No. Responsive score is below its fixed floor.","ordinary-cold-203/phase1-sealed.md"),
("Frame Studio 201 / cold204","90","Daily Yes; world-class full portability gate not passed.","frame-cold-204/phase1-score-sealed.md"),
("Atlas fZbC-Kf9 / cold205","85.2","Daily Yes; world-class No. Fixed first sight 16.2/20.","atlas-cold-205/02-phase1-sealed.md"),
]
for rel,prefix in[("README.md","docs/reviews/v08/"),("docs/reviews/v08/README.md","")]:
 def md(text,prefix=prefix):
  text=row_replace(text,"| Training Atlas 190 |",lambda old:atlas.replace("PREFIX",prefix)+"\n"+kanso.replace("PREFIX",prefix)+"\n"+frame.replace("PREFIX",prefix)+"\n"+old.replace("| Training Atlas 190 |","| Earlier Training Atlas 190 |",1))
  text=row_replace(text,"| Kanso 165, integrated in 168 |",lambda old:old.replace("| Kanso 165,","| Earlier Kanso 165,",1))
  text=row_replace(text,"| Stillwork 53 / 頁邊 16 / MANRI 20 |",lambda old:old.replace("These new 53/20 implementations have no new independent score.","Cold203 independently scores these exact inputs 91.5 / 92 / 93, accepting daily use and its world-class gate for all three. [Sealed review]("+prefix+"ordinary-cold-203/phase1-sealed.md)."))
  text=row_replace(text,"| Morrow refinement 3 |",lambda old:old.replace(" | [Operate"," Cold203 scores this exact input 91.5/100; daily Yes and world-class No because its responsive floor is not met. | [Operate",1))
  anchors=[line for line in text.splitlines()if line.startswith("| [Stillwork 52")];assert len(anchors)==1
  rows="\n".join("| ["+name+"]("+prefix+source+") | "+score+"/100 | "+decision+" |"for name,score,decision,source in review_rows)
  text=text.replace(anchors[0],rows+"\n"+anchors[0],1)
  statement="\nThe [fresh cold203 package review]("+prefix+"ordinary-cold-203/phase2-adoption.md) chooses Productive UI as the sole daily UI/UX Skill and supports removing nine overlapping standing instruction packages. Its four product scores were sealed before reading the Skill and official alternatives. [Cold204]("+prefix+"frame-cold-204/report.md) separately operates an ordinary-brief first delivery and its complete original-media workflow.\n"
  marker="## Current integrated entries and sealed judgments\n"if not prefix else"## Real products, continued improvement\n"
  assert text.count(marker)==1
  return text.replace(marker,marker+statement,1)
 alter(rel,md)
def zh(text):
 text=row_replace(text,"| Training Atlas 190 |",lambda old:
  "| Training Atlas 202 | 已部署 fZbC-Kf9：90 筆完整原生紀錄、83 個待存課表欄位、原始附件與還原後下一次 Save 均有完整證據。獨立 cold205 對此版本評為 85.2/100，日常 Yes、世界級 No；套用課表、長課表起始動作與還原圖片的離線預覽列為下一輪改善。 | [實際部署](docs/reviews/v08/release-checks/integration-202/atlas-current-result.md) · [封存冷審](docs/reviews/v08/atlas-cold-205/02-phase1-sealed.md) |\n"+
  "| Kanso 202 | 已部署 Cxi0QbWP：原生清空／續寫、離線保存狀態及含原始附件的快速記錄修正完成。整個 Chrome 關閉後離線重開，25 份原生二進位與九份筆記檔全相同；僅匯出時間改變。九篇筆記、16 份版本與七個原始附件通過空白還原與下一次 Save。 | [實際部署與完整證據](docs/reviews/v08/release-checks/integration-202/kanso-current-result.md) · [198 前後對比](docs/reviews/v08/kanso-evolution-198/README.md) |\n"+
  "| 留白 Frame Studio 201 | 一份普通裱框工作室需求，產出作品、客人、四價比較與報價的完整工具。獨立 cold204 對首次交付評為 90/100，願意日常使用；完整資料往返的順序與設定差異仍明列。 | [原始需求與自主改進](docs/reviews/v08/novice-builder-201/README.md) · [獨立冷審](docs/reviews/v08/frame-cold-204/report.md) |\n"+
  old.replace("| Training Atlas 190 |","| 較早 Training Atlas 190 |",1))
 text=row_replace(text,"| Kanso 165，整合 168 |",lambda old:old.replace("| Kanso 165","| 較早 Kanso 165",1))
 text=text.replace("53／20 尚無新的獨立評分。","獨立 cold203 對這三個確切版本評為 91.5／92／93，均願意日用且通過該審查的世界級門檻。")
 anchors=[line for line in text.splitlines()if line.startswith("| [Stillwork 52")];assert len(anchors)==1
 rows="\n".join("| ["+name+"](docs/reviews/v08/"+source+") | "+score+"/100 | "+decision+" |"for name,score,decision,source in review_rows)
 return text.replace(anchors[0],rows+"\n"+anchors[0],1)
alter("README.zh-TW.md",zh)
link="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/"
new_li='<li><strong>Training Atlas 202</strong> — deployed fZbC-Kf9; full native restoration and next Save verified. <a href="'+link+'release-checks/integration-202/atlas-current-result.md">Current deployment</a>. <a href="'+link+'atlas-cold-205/02-phase1-sealed.md">Cold205: 85.2/100</a>, daily Yes, world-class No; plan reuse, long-plan action placement and restored-image offline preview remain concrete findings.</li><li><strong>Kanso 202</strong> — deployed Cxi0QbWP; native clear/rewrite, offline save state, original-attachment capture and stable edit timestamps. Twenty-five native binaries and nine note entries remain exact through whole-Chrome offline reopening. All nine notes and seven original attachments survive a fresh restore and next Save. <a href="'+link+'release-checks/integration-202/kanso-current-result.md">Complete current deployment and originals</a>.</li><li><strong>Frame Studio 201</strong> — ordinary-brief first delivery independently scored 90/100; daily Yes, with ordered workspace-context portability still actionable. <a href="../studies/frame-studio/">Operate the framing workbench</a> · <a href="'+link+'frame-cold-204/report.md">Sealed cold204</a>.</li>'
for rel in["docs/compare/index.html","docs/evidence/index.html"]:
 def html(text):
  anchor="<li><strong>Training Atlas 190</strong>";assert text.count(anchor)==1
  text=text.replace(anchor,new_li+"<li><strong>Earlier Training Atlas 190</strong>",1)
  text=text.replace("These new 53/20 implementations have no new independent score.","Cold203 scores the exact 53/16/20 inputs 91.5 / 92 / 93; all three pass its daily and world-class gates.")
  text=text.replace("This implementation has no new independent score.","Cold203 scores this exact refinement3 input 91.5/100: daily Yes; its responsive floor keeps world-class acceptance at No.")
  start=text.index('<section id="current-reviews">');pos=text.index("<tbody>",start)+len("<tbody>")
  rows="".join('<tr><th scope="row"><a href="'+link+source+'">'+name+'</a></th><td>'+score+'/100</td><td>'+decision+'</td></tr>'for name,score,decision,source in review_rows)
  text=text[:pos]+rows+text[pos:]
  end=text.index("</section>",start)
  paragraph='<p>The <a href="'+link+'ordinary-cold-203/phase2-adoption.md">cold203 adoption review</a> chooses Productive UI as the sole daily UI/UX Skill and supports removing nine overlapping standing instruction packages after sealing its independent product scores. <a href="'+link+'frame-cold-204/report.md">Cold204</a> separately tests an ordinary-brief first delivery and directly observes its first-to-final autonomous improvement.</p>'
  text=text[:end]+paragraph+text[end:]
  soup=BeautifulSoup(text,"html.parser");node=soup.select_one('script[type="application/ld+json"]');raw=node.get_text();data=json.loads(raw)
  for source in["release-checks/integration-202/atlas-current-result.md","release-checks/integration-202/kanso-current-result.md","ordinary-cold-203/phase1-sealed.md","ordinary-cold-203/phase2-adoption.md","frame-cold-204/report.md","atlas-cold-205/02-phase1-sealed.md"]:
   if link+source not in data.setdefault("citation",[]):data["citation"].append(link+source)
  return text.replace(raw,json.dumps(data,ensure_ascii=False,separators=(",",":")),1)
 alter(rel,html)
def llms(text):
 marker="## Current deployed products\n";assert text.count(marker)==1
 entries="\n- [Training Atlas 202]("+link+"release-checks/integration-202/atlas-current-result.md): Actual deployed fZbC-Kf9, complete 90-record native restore, 83 pending plan fields and next Save. [Cold205 exact-input review]("+link+"atlas-cold-205/02-phase1-sealed.md): 85.2/100, daily Yes, world-class No.\n- [Kanso 202]("+link+"release-checks/integration-202/kanso-current-result.md): Actual deployed Cxi0QbWP fixes native clear/rewrite and original-attachment offline capture; all 25 native binaries and nine note files stay exact through whole-browser offline restart. Nine notes, sixteen versions and seven originals survive fresh restoration and next Save.\n- [Frame Studio ordinary brief]("+link+"novice-builder-201/README.md): First working framing product and autonomous first-to-final improvements. [Independent cold204]("+link+"frame-cold-204/report.md): 90/100, daily Yes; ordered workspace-context portability gate remains open.\n"
 text=text.replace(marker,marker+entries,1)
 text=text.replace("New53/20 builds have no new independent score; cold197 scores remain attached to52/16/19.","Cold203 scores53/16/20 at91.5/92/93, daily and world-class Yes; cold197 stays attached to52/16/19.")
 text=text.replace("[Training Atlas 190 exact deployment]","[Earlier Training Atlas 190 deployment]")
 for line in text.splitlines():
  if line.startswith("- [Morrow refinement 3]"):text=text.replace(line,line.replace("No new independent score.","Cold203:91.5/100, daily Yes, world-class No at its responsive floor."),1)
 marker="## Latest sealed judgments\n";assert text.count(marker)==1
 latest="\n".join("- ["+name+"]("+link+source+"): "+score+"/100. "+decision for name,score,decision,source in review_rows)
 return text.replace(marker,marker+"\n"+latest+"\n\n- [Cold203 sole-Skill adoption]("+link+"ordinary-cold-203/phase2-adoption.md): Yes to sole daily UI/UX Skill and removing nine overlapping standing instruction packages; four exact-input UI scores were sealed first.\n",1)
alter("docs/llms.txt",llms)
for rel,before,after in changes:assert(R/rel).read_text()==before,rel
patch=[]
for rel,before,after in changes:
 for folder,body in[("public-before",before),("public-after",after)]:
  out=E/folder/rel;assert not out.exists();out.parent.mkdir(parents=True,exist_ok=True);out.write_text(body)
 (R/rel).write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile="a/"+rel,tofile="b/"+rel))
(D/"public202-and-sealed-reviews.patch").write_text("".join(patch))
receipt.write_text(json.dumps({"at":datetime.now(timezone.utc).isoformat(),"changed":[x[0]for x in changes],"priorSealedScoresPreserved":True,"newScoresFromSealedInputsOnly":True,"buildScoresInvented":False},indent=2)+"\n")
print(json.dumps({"updated":[x[0]for x in changes],"priorScoresPreserved":True}))
