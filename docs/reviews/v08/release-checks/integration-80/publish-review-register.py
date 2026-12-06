from pathlib import Path
import json,re
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08'
table="""| Frozen input actually operated | Score | Daily adoption | World-class |
| --- | ---: | --- | --- |
| [Kanso actual integrated68](kanso-cold-72/sealed-ui-verdict.md) |93/100|Yes|Conditional|
| [Training Atlas actual integrated67](atlas-cold-73/ui-verdict.frozen.md) |84/100|Yes|No|
| [Stillwork38](ordinary-cold-71/REVIEW.md) |96/100|Yes|Conditional|
| [頁邊 bookshop2](ordinary-cold-71/REVIEW.md) |99/100|Yes|Yes|
| [MANRI5](ordinary-cold-71/REVIEW.md) |93/100|Yes|Conditional|"""
new="""## Latest independent UI observations: ordinary71, Kanso72 and Atlas73

"""+table+"""

Three separate reviewers began without conversation history. Each operated the frozen interface with complete native records, normal and enlarged desktop/phone views, offline reopening and fresh native transfer. UI judgments were sealed before reading the shipping skill, prior reports or nine competitors.

All three choose Productive UI as their default design-engineer workflow for working products. All answer No to uninstalling all nine alternatives. Ordinary71 accepts the bookshop as world-class and treats reliable novice success as conditional on product scope and a complete improvement loop. Kanso72 judges autonomous improvement executable and novice world-class output Conditional. Atlas73 finds the autonomous workflow executable, with the current operated Atlas result below its world-class threshold.

[Ordinary71 complete assessment](ordinary-cold-71/REVIEW.md) · [Kanso72 complete assessment](kanso-cold-72/phase2-assessment.md) · [Atlas73 skill assessment](atlas-cold-73/skill-verdict.md)

The exact remaining deductions are attached to their observations. Stillwork38 lacks document Redo and its narrow enlarged header collides. Bookshop2 places the collection date after a long enlarged customer name. MANRI5 retains delivery, gallery and short-screen composition friction. Kanso68 loses search-list context and gives competing controls equal weight. Atlas67 retains localized enlarged brand/date/RPE collisions, an oversized empty wearable area and four nested food-version changes on a note-only save.

Stillwork39/40 repairs document Redo and the narrow header; bookshop3 reorders the complete collection identity on phones. [The implemented changes and81 matched checks](ordinary-layout-75/README.md) and [26 document-history checks](stillwork-redo-74/README.md) have separate evidence. These changed inputs receive no substituted independent score.

## Earlier independent observations: daily61 and ordinary62
"""
p=D/'README.md';s=p.read_text();old="## Latest independent UI observations: daily61 and ordinary62"
assert old in s;s=s.replace(old,new,1);p.write_text(s)
p=R/'docs/cases/product-data.js';s=p.read_text();prefix='export const cases = ';assert s.startswith(prefix)
cases=json.loads(s[len(prefix):].strip().removesuffix(';'))
updates={
'atlas':('Independent cold73 operated actual integrated67:84/100; daily adoption Yes; world-class No. Complete native transfer and offline continuity pass; localized enlarged controls and daily hierarchy remain in its sealed deductions.','../reviews/v08/atlas-cold-73/ui-verdict.frozen.md','../reviews/v08/daily-cold-61/atlas-ui-verdict-sealed.md'),
'kanso':('Independent cold72 operated actual integrated68:93/100; daily adoption Yes; world-class Conditional. Complete native records and offline continuity pass; search continuity and competing control hierarchy remain in its sealed deductions.','../reviews/v08/kanso-cold-72/sealed-ui-verdict.md','../reviews/v08/daily-cold-61/kanso-ui-verdict-sealed.md')}
def change_links(x,old,new):
 if isinstance(x,dict):
  for k,v in x.items():
   if v==old:x[k]=new
   elif isinstance(v,(dict,list)):change_links(v,old,new)
 elif isinstance(x,list):
  for v in x:change_links(v,old,new)
for c in cases:
 if c['id'] not in updates:continue
 text,url,oldurl=updates[c['id']];oldreview=c['review'];c['review']=text;change_links(c,oldurl,url)
 rp=R/'docs/cases'/c['report'];rt=rp.read_text();assert oldreview in rt;rp.write_text(rt.replace(oldreview,text))
p.write_text(prefix+json.dumps(cases,ensure_ascii=False,indent=2)+';\n')
p=R/'docs/compare/index.html';s=p.read_text();soup=BeautifulSoup(s,'html.parser')
section=next(h.find_parent('section') for h in soup.find_all('h2') if h.get_text()=='Latest operated product reviews.')
replacement="""<section><h2>Latest operated product reviews.</h2><p>Three fresh reviewers sealed their interface judgments before reading the skill, older reports or competitors. Every score remains attached to the exact operated input.</p><div class="table-wrap"><table><thead><tr><th>Frozen input</th><th>Score</th><th>Daily adoption</th><th>World-class</th></tr></thead><tbody><tr><td>Stillwork38</td><td>96</td><td>Yes</td><td>Conditional</td></tr><tr><td>頁邊 bookshop2</td><td>99</td><td>Yes</td><td>Yes</td></tr><tr><td>MANRI5</td><td>93</td><td>Yes</td><td>Conditional</td></tr><tr><td>Kanso actual integrated68</td><td>93</td><td>Yes</td><td>Conditional</td></tr><tr><td>Atlas actual integrated67</td><td>84</td><td>Yes</td><td>No</td></tr></tbody></table></div><p>All three choose Productive UI as a default workflow for working products. All answer No to uninstalling all nine alternatives. Novice world-class output remains conditional in ordinary71 and Kanso72; Atlas73 rejects the current Atlas result. Their original actions include complete native import/export, whole-browser offline reopening and full-content editing.</p><p>Stillwork40 and bookshop3 implement the observed document-history and enlarged-layout repairs. Their81 matched layout/native checks and24 canonical workspace checks are recorded separately from the preceding independent scores.</p><p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-71/REVIEW.md">Ordinary71</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-72/phase2-assessment.md">Kanso72</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-73/skill-verdict.md">Atlas73</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/README.md">Full review register and original scores</a> · <a href="../cases/">414 matched real-product views</a> · <a href="../studies/current-input/">Use the applications</a></p></section>"""
heading=s.index('Latest operated product reviews.');start=s.rfind('<section',0,heading);end=s.index('</section>',heading)+len('</section>');p.write_text(s[:start]+replacement+s[end:])
for file,heading,paragraph in [
('README.md','## Comparison and independent judgment','Latest sealed product judgments: **Stillwork38 96, bookshop2 99, MANRI5 93, Kanso68 93, Atlas67 84**. All five receive daily adoption; bookshop2 receives Yes for world-class. The three fresh reviewers choose Productive UI as a default workflow and answer No to uninstalling all nine alternatives. Their complete deductions drive the subsequent implementation; scores stay with the frozen inputs.'),
('README.zh-TW.md','## 競品比較與獨立判斷','最新封存產品評分為 **Stillwork38：96、書店2：99、MANRI5：93、Kanso68：93、Atlas67：84**。五個產品都得到日常採用；書店2得到世界級 Yes。三位無前文評審都選擇 Productive UI 作為預設工作流，對卸載全部九個替代方案回答 No。完整扣分項已進入下一版實作，分數保持對應當時受測的版本。')]:
 p=R/file;s=p.read_text();assert heading in s;p.write_text(s.replace(heading,heading+'\n\n'+paragraph,1))
p=R/'docs/studies/plain-brief-bookshop/index.html';s=p.read_text();s=s.replace('href="refinement-2/"','href="refinement-3/"').replace('refinement-2/yebian-refinement-2.zip','refinement-3/bookshop-refinement-3-offline.zip');anchor='<div class="bookshop-actions">';assert anchor in s
s=s.replace(anchor,'<p>Latest refinement: the complete collection date stays in the390×480 first viewport at actual2× text, with the full customer name retained. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-layout-75/README.md">Matched alternatives and complete native replay</a>.</p>\n'+anchor,1);p.write_text(s)
p=R/'docs/studies/current-input/index.html';s=p.read_text();s=s.replace('../plain-brief-bookshop/refinement-2/','../plain-brief-bookshop/refinement-3/');p.write_text(s)
print('Published current71/72/73 judgments and current bookshop3 entry in source.')
