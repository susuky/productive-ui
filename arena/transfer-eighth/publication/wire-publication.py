#!/usr/bin/env python3
"""Connect the completed eighth study after all first judgments are disclosed."""
from pathlib import Path
ROOT=next(p for p in Path(__file__).resolve().parents if (p/"scripts/arena-run.mjs").is_file())
assert (ROOT/"arena/transfer-eighth/identity-reveal.json").is_file(),"Finish and disclose all nine anonymous reviews first."
def change(path,pairs):
 target=ROOT/path;text=target.read_text()
 for before,after in pairs:
  if after in text:continue
  assert before in text,(path,before)
  text=text.replace(before,after)
 target.write_text(text)
change("scripts/arena-run.mjs",[
 ("|seventh-sound-regions|seventh-image-compare]","|seventh-sound-regions|seventh-image-compare|eighth-cue-desk|eighth-tool-loans|eighth-sql-workspaces]"),
 ("const seventhTransfer=JSON.parse(await readFile(join(root,'arena/transfer-seventh/protocol.json'),'utf8'));","const seventhTransfer=JSON.parse(await readFile(join(root,'arena/transfer-seventh/protocol.json'),'utf8'));\nconst eighthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-eighth/protocol.json'),'utf8'));"),
 ("const tasks={","const tasks={\n ...Object.fromEntries(eighthTransfer.tasks.map(task=>['eighth-'+task,{fixtureRevision:'transfer-eighth-inputs-2026-12-14',transferEighth:true,studyTask:task}])),"),
 ("const start=(fixture.transferSeventh?","const start=(fixture.transferEighth?'arena/transfer-eighth/inputs/':fixture.transferSeventh?"),
 ("fixture.transferFifth||fixture.transferSixth||fixture.transferSeventh){","fixture.transferFifth||fixture.transferSixth||fixture.transferSeventh||fixture.transferEighth){"),
 ("fixture.transferFifth||fixture.transferSixth||fixture.transferSeventh)?900:600","fixture.transferFifth||fixture.transferSixth||fixture.transferSeventh||fixture.transferEighth)?900:600"),
 ("run.entry=fixture.transferSeventh?","run.entry=fixture.transferEighth?(fixture.studyTask==='cue-desk'?'index.html':'product/index.html'):fixture.transferSeventh?"),
 ("+(fixture.transferSeventh?'\\nFollow arena/transfer-seventh/judging/'","+(fixture.transferEighth?'\\nFollow arena/transfer-eighth/judging/'+fixture.studyTask+'/REVIEW.md for independent browser judgments, twelve core checks and designated viewport observations.':fixture.transferSeventh?'\\nFollow arena/transfer-seventh/judging/'"),
 ("if(command==='evaluate'){\n  if(taskFor(run.task).transferSeventh){","if(command==='evaluate'){\n  if(taskFor(run.task).transferEighth){\n   console.log('Use arena/transfer-eighth/judging/'+taskFor(run.task).studyTask+'/REVIEW.md with the first delivery. Replay published submissions with arena/transfer-eighth/prepare-replay.py. No score was created.');\n   process.exit(0);\n  }\n  if(taskFor(run.task).transferSeventh){")
])
change("docs/arena/arena.js",[
 (" 'seventh-payment-match':'Allocate"," 'eighth-cue-desk':'Call and correct a complete rehearsal sheet, undo and hand over the next cue.',\n 'eighth-tool-loans':'Lend multiple physical tools, return individual copies and preserve the complete desk.',\n 'eighth-sql-workspaces':'Keep named SQL drafts and continue the complete native SQLite workspace.',\n 'seventh-payment-match':'Allocate"),
 ("const domain=task=>seventhTransfer(task)||","const eighthTransfer=task=>['eighth-cue-desk','eighth-tool-loans','eighth-sql-workspaces'].includes(task);\nconst domain=task=>eighthTransfer(task)||seventhTransfer(task)||"),
 ("$('#evaluate-command').textContent=seventhTransfer(task)?","$('#evaluate-command').textContent=eighthTransfer(task)?'cat arena/transfer-eighth/judging/'+task.slice(7)+'/REVIEW.md':seventhTransfer(task)?")
])
change("scripts/render-arena-directory.mjs",[
 ("const domains={...seventhTransfer,","const eighthTransfer={'eighth-cue-desk':'Rehearsal cues','eighth-tool-loans':'Tool lending','eighth-sql-workspaces':'Sqlime workspaces'};\nconst domains={...eighthTransfer,...seventhTransfer,"),
 ("(seventhTransfer[task]?'transfer-seventh-study'","(eighthTransfer[task]?'transfer-eighth-study':seventhTransfer[task]?'transfer-seventh-study'"),
 ("(seventhTransfer[task]?task.slice(8):","(eighthTransfer[task]?task.slice(7):seventhTransfer[task]?task.slice(8):"),
 ("if(seventhTransfer[id]||","if(eighthTransfer[id]||seventhTransfer[id]||")
])
change("docs/arena/index.html",[
 ('<a href="transfer-seventh-study.html">Receipts, recording regions and miniPaint</a>','<a href="transfer-eighth-study.html">Cues, tool lending and Sqlime</a> · <a href="transfer-seventh-study.html">Receipts, recording regions and miniPaint</a>')
])
p=ROOT/"docs/sitemap.xml";text=p.read_text()
names=["transfer-eighth-study.html","task-eighth-cue-desk.html","task-eighth-tool-loans.html","task-eighth-sql-workspaces.html"]
urls=["https://susuky.github.io/productive-ui/arena/"+name for name in names]
added="".join("  <url><loc>"+url+"</loc></url>\n" for url in urls if url not in text)
if added:p.write_text(text.replace("</urlset>",added+"</urlset>"))
print("Connected eighth-study tasks, public practice, review paths and study links.")
