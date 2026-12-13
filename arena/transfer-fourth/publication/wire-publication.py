#!/usr/bin/env python3
"""Connect the completed fourth transfer study to the existing Arena."""
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
def change(path,pairs):
 p=ROOT/path;s=p.read_text()
 for before,after in pairs:
  if after in s:continue
  if before not in s:raise ValueError((path,before))
  s=s.replace(before,after)
 p.write_text(s)
change('scripts/arena-run.mjs',[
 ('|kitchen-batch|room-ledger|json-notes]','|kitchen-batch|room-ledger|json-notes|curve-desk|checkin-desk|map-rounds]'),
 ("const thirdTransfer=JSON.parse(await readFile(join(root,'arena/transfer-third/protocol.json'),'utf8'));","const thirdTransfer=JSON.parse(await readFile(join(root,'arena/transfer-third/protocol.json'),'utf8'));\nconst fourthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-fourth/protocol.json'),'utf8'));"),
 ('const tasks={',"const tasks={\n ...Object.fromEntries(fourthTransfer.tasks.map(task=>[task,{fixtureRevision:'transfer-fourth-inputs-2026-12-13',transferFourth:true}])),"),
 ("const start=(fixture.transferThird?","const start=(fixture.transferFourth?'arena/transfer-fourth/inputs/':fixture.transferThird?"),
 ('if(fixture.transfer||fixture.transferSecond||fixture.transferThird){','if(fixture.transfer||fixture.transferSecond||fixture.transferThird||fixture.transferFourth){'),
 ('run.budget={seconds:fixture.transferThird?900:600','run.budget={seconds:(fixture.transferThird||fixture.transferFourth)?900:600'),
 ("run.entry=task==='markdown-workbench'?","run.entry=fixture.transferFourth&&['checkin-desk','map-rounds'].includes(task)?'app/index.html':task==='markdown-workbench'?"),
 ("+(fixture.transferThird?'\\nFollow arena/transfer-third/judging/'","+(fixture.transferFourth?'\\nFollow arena/transfer-fourth/judging/'+task+'/REVIEW.md for independent browser judgments and functional checks.':fixture.transferThird?'\\nFollow arena/transfer-third/judging/'"),
 ("if(command==='evaluate'){\n  if(taskFor(run.task).transferThird){","if(command==='evaluate'){\n  if(taskFor(run.task).transferFourth){\n   console.log('Use arena/transfer-fourth/judging/'+run.task+'/REVIEW.md with the first delivery. Replay the published submissions with arena/transfer-fourth/prepare-replay.py. No score was created.');\n   process.exit(0);\n  }\n  if(taskFor(run.task).transferThird){")
])
change('docs/arena/arena.js',[
 (" 'kitchen-batch':'Plan meals, correct portions and continue with the complete shopping list.',"," 'curve-desk':'Fit a calibration curve, correct measurements and export precise sample results.',\n 'checkin-desk':'Identify the right guest, record arrival and hand over the complete event.',\n 'map-rounds':'Inspect exact venue points and continue in the original Leaflet map.',\n 'kitchen-batch':'Plan meals, correct portions and continue with the complete shopping list.',"),
 ('const domain=task=>thirdTransfer(task)||',"const fourthTransfer=task=>['curve-desk','checkin-desk','map-rounds'].includes(task);\nconst domain=task=>fourthTransfer(task)||thirdTransfer(task)||"),
 ('const method=thirdTransfer(run.task)?',"const method=fourthTransfer(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/transfer-fourth/protocol.json':thirdTransfer(run.task)?"),
 ("$('#evaluate-command').textContent=thirdTransfer(task)?","$('#evaluate-command').textContent=fourthTransfer(task)?'cat arena/transfer-fourth/judging/'+task+'/REVIEW.md':thirdTransfer(task)?")
])
change('scripts/render-arena-directory.mjs',[
 ('const domains={...thirdTransfer,',"const fourthTransfer={'curve-desk':'Calibration Desk','checkin-desk':'Event Check-in','map-rounds':'Map Rounds'};\nconst domains={...fourthTransfer,...thirdTransfer,"),
 ("(thirdTransfer[task]?'transfer-third-study'","(fourthTransfer[task]?'transfer-fourth-study':thirdTransfer[task]?'transfer-third-study'"),
 ('if(thirdTransfer[id])continue;','if(fourthTransfer[id]||thirdTransfer[id])continue;'),
 ('const taskRoot=(thirdTransfer[id]?',"const taskRoot=(fourthTransfer[id]?'arena/transfer-fourth/inputs/':thirdTransfer[id]?")
])
options='<option value="curve-desk">Calibration Desk</option><option value="checkin-desk">Event Check-in</option><option value="map-rounds">Map Rounds</option>'
change('docs/arena/index.html',[
 ('<option value="kitchen-batch">Kitchen Batch</option>',options+'<option value="kitchen-batch">Kitchen Batch</option>'),
 ('<a href="transfer-third-study.html">Continue across devices</a>','<a href="transfer-fourth-study.html">Calibration, check-in and map rounds</a> · <a href="transfer-third-study.html">Continue across devices</a>')
])
sitemap=ROOT/'docs/sitemap.xml';s=sitemap.read_text()
names=['transfer-fourth-study.html','task-curve-desk.html','task-checkin-desk.html','task-map-rounds.html']
urls=['https://susuky.github.io/productive-ui/arena/'+n for n in names]
items=''.join('  <url><loc>'+url+'</loc></url>\n' for url in urls if url not in s)
if items:sitemap.write_text(s.replace('</urlset>',items+'</urlset>'))
print('Connected fourth-study tasks, practice preparation, review methods and public links.')
