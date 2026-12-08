from pathlib import Path
import html, json, re
repo=Path("/home/nvidia/ping/productive-ui")
target=repo/"docs/reviews/v08/skill-refinement-259"
source=repo/"docs/reviews/v08/ordinary-polish-254/index.html"
evidence=repo/"evidence/v08/release-checks/integration-263"
style=re.search(r"<style>(.*?)</style>",source.read_text(),re.S).group(1) + '\nh1,h2{letter-spacing:-.025em}\n'
groups=[
("desktop-roster","Desktop roster",1440,960,"roster","Compact course navigation gives the populated records the first working view."),
("desktop-editor","Desktop editor",1440,960,"editor","The selected participant and the live form keep the same type, paper and count relationship."),
("phone-roster","Phone roster",390,844,"roster","Name, participant count and Edit share the first record group. Full contacts and notes follow."),
("phone-editor","Phone editor",390,844,"editor","The actual name and party-size fields carry the visual hierarchy. The original note stays complete."),
("narrow-roster","Narrow roster",320,568,"roster","The same record and 44 px Edit control remain usable at the narrow width."),
("narrow-editor","Narrow editor",320,568,"editor","The active field region scrolls while the existing Save and draft actions remain reachable.")
]
def figure(label,name,width,height,alt):
    path="images/"+name
    assert (target/path).is_file(),path
    return '<figure><figcaption>'+html.escape(label)+'</figcaption><a href="'+path+'"><img src="'+path+'" width="'+str(width)+'" height="'+str(height)+'" alt="'+html.escape(alt)+'" loading="lazy"></a></figure>'
sections=[]
for slug,title,w,h,state,meaning in groups:
    figures="".join(figure(label+" · "+str(w)+" × "+str(h),side+"-"+str(w)+"-"+state+".jpg",w,h,title+" — "+label.lower()) for side,label in [("before","Before"),("after","After")])
    sections.append('<section id="'+slug+'"><h2>'+title+'</h2><p>'+meaning+'</p><div class="pair '+("phone" if w<600 else "")+'">'+figures+'</div></section>')
for state in ["roster","editor"]:
    figures=figure("Ledger","ledger-1440-"+state+".jpg",1440,960,"Original ledger direction, "+state)+figure("Ticket","ticket-first-1440-"+state+".jpg",1440,960,"Initial attendance-ticket direction, "+state)
    sections.append('<section id="directions-'+state+'"><h2>Two working directions · '+state+'</h2><p>Both use the same complete original records.</p><div class="pair">'+figures+'</div></section>')
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Registration desk — Productive UI native comparisons</title><meta name="description" content="Six original before-and-after views of a working registration desk, plus two structural design comparisons. Complete records continue into real editing."><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-259/"><link rel="stylesheet" href="../../../site.css"><style>'''+style+'''</style></head><body><main>
<header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header>
<h1>Registration, from list to edit</h1><p class="lead">Six matched views. Two courses, two complete people, the original notes and cancellation history.</p>
<nav aria-label="Comparison views"><a href="#desktop-roster">Desktop</a><a href="#phone-roster">Phone</a><a href="#narrow-roster">Narrow</a><a href="#directions-roster">Two directions</a><a href="final-source/">Open the working example</a></nav>
'''+''.join(sections)+'''
<section><h2>The same data, earlier in view</h2>
<table><thead><tr><th>Original viewport</th><th>Roster top before</th><th>Roster top after</th></tr></thead><tbody>
<tr><td>1440 × 960</td><td>499.78 px</td><td>255.13 px</td></tr>
<tr><td>390 × 844</td><td>421.56 px</td><td>380.44 px</td></tr>
<tr><td>320 × 568</td><td>421.56 px</td><td>380.44 px</td></tr>
</tbody></table>
<p>The native creation, correction, cancellation, restored seats, unfinished edit, failed write and retry journeys retain complete records. Four 200% text-enlargement cases include a real capacity error and a successful correction.</p>
<div class="actions"><a href="HANDOFF.md">Implementation and native results</a><a href="package.patch">Three-file Skill patch</a><a href="example.patch">Example source patch</a><a href="source-map.json">Sources and original captures</a></div>
</section></main></body></html>'''
(target/"index.html").write_text(page)
receipt={"beforeAfterPairs":6,"directionComparisons":2,"nativeImages":16,"source":str(source.relative_to(repo)),"output":str((target/"index.html").relative_to(repo)),"images":"Existing untouched native files from frozen259 images directory"}
(evidence/"gallery-259-publication.json").write_text(json.dumps(receipt,indent=2)+"\n")
print(json.dumps(receipt))
