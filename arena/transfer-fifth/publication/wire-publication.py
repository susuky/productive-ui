#!/usr/bin/env python3
"""Connect the completed fifth study to Arena and its public practice CLI."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
def change(path, pairs):
    target = ROOT / path
    content = target.read_text()
    for before, after in pairs:
        if after in content:
            continue
        if before not in content:
            raise ValueError((path, before))
        content = content.replace(before, after)
    target.write_text(content)

change("scripts/arena-run.mjs", [
    ("|map-rounds|editor-versions]", "|map-rounds|editor-versions|clearance-stack|meter-intervals|svg-palettes]"),
    ("const matureExtension=JSON.parse(await readFile(join(root,'arena/mature-extension/protocol.json'),'utf8'));",
     "const matureExtension=JSON.parse(await readFile(join(root,'arena/mature-extension/protocol.json'),'utf8'));\nconst fifthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-fifth/protocol.json'),'utf8'));"),
    ("const tasks={", "const tasks={\n ...Object.fromEntries(fifthTransfer.tasks.map(task=>[task,{fixtureRevision:'transfer-fifth-inputs-2026-12-13',transferFifth:true}])),"),
    ("const start=(fixture.matureExtension?", "const start=(fixture.transferFifth?'arena/transfer-fifth/inputs/':fixture.matureExtension?"),
    (" if(fixture.matureExtension){\n  await mkdir(join(candidate,'input'));",
     " if(fixture.transferFifth){\n  if(task==='meter-intervals')await cp(join(candidate,'baseline'),join(candidate,'site'),{recursive:true});\n  else if(task==='clearance-stack')await mkdir(join(candidate,'site'));\n }\n if(fixture.matureExtension){\n  await mkdir(join(candidate,'input'));"),
    ("if(fixture.transfer||fixture.transferSecond||fixture.transferThird||fixture.transferFourth||fixture.matureExtension){",
     "if(fixture.transfer||fixture.transferSecond||fixture.transferThird||fixture.transferFourth||fixture.matureExtension||fixture.transferFifth){"),
    ("run.budget={seconds:(fixture.transferThird||fixture.transferFourth||fixture.matureExtension)?900:600",
     "run.budget={seconds:(fixture.transferThird||fixture.transferFourth||fixture.matureExtension||fixture.transferFifth)?900:600"),
    ("run.entry=fixture.matureExtension?", "run.entry=fixture.transferFifth?(task==='svg-palettes'?'app/dist/editor/index.html':'site/index.html'):fixture.matureExtension?"),
    ("+(fixture.matureExtension?'\\nFollow arena/mature-extension/judging/'",
     "+(fixture.transferFifth?'\\nFollow arena/transfer-fifth/judging/'+task+'/REVIEW.md for independent browser judgments and all twelve fixed checks.':fixture.matureExtension?'\\nFollow arena/mature-extension/judging/'"),
    ("if(command==='evaluate'){\n  if(taskFor(run.task).matureExtension){",
     "if(command==='evaluate'){\n  if(taskFor(run.task).transferFifth){\n   console.log('Use arena/transfer-fifth/judging/'+run.task+'/REVIEW.md with the first delivery. Replay the published submissions with arena/transfer-fifth/prepare-replay.py. No score was created.');\n   process.exit(0);\n  }\n  if(taskFor(run.task).matureExtension){")
])
change("docs/arena/arena.js", [
    (" 'editor-versions':'Keep named Markdown versions, compare changes and restore with native Undo.',",
     " 'clearance-stack':'Calculate assembly clearances, compare saved revisions and transfer editable work.',\n 'meter-intervals':'Read adjacent meter use, check durations and correct unusual intervals.',\n 'svg-palettes':'Save named palettes in the complete SVG-Edit editor and keep native file editing.',\n 'editor-versions':'Keep named Markdown versions, compare changes and restore with native Undo.',"),
    ("const domain=task=>matureExtension(task)||",
     "const fifthTransfer=task=>['clearance-stack','meter-intervals','svg-palettes'].includes(task);\nconst domain=task=>fifthTransfer(task)||matureExtension(task)||"),
    ("const method=matureExtension(run.task)?",
     "const method=fifthTransfer(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/transfer-fifth/protocol.json':matureExtension(run.task)?"),
    ("$('#evaluate-command').textContent=matureExtension(task)?",
     "$('#evaluate-command').textContent=fifthTransfer(task)?'cat arena/transfer-fifth/judging/'+task+'/REVIEW.md':matureExtension(task)?")
])
change("scripts/render-arena-directory.mjs", [
    ("const domains={...matureExtension,",
     "const fifthTransfer={'clearance-stack':'Clearance Stack','meter-intervals':'Meter Intervals','svg-palettes':'SVG Palettes'};\nconst domains={...fifthTransfer,...matureExtension,"),
    ("(matureExtension[task]?'mature-extension-study'", "(fifthTransfer[task]?'transfer-fifth-study':matureExtension[task]?'mature-extension-study'"),
    ("if(matureExtension[id]||fourthTransfer[id]||thirdTransfer[id])continue;",
     "if(fifthTransfer[id]||matureExtension[id]||fourthTransfer[id]||thirdTransfer[id])continue;"),
    ("const taskRoot=(matureExtension[id]?", "const taskRoot=(fifthTransfer[id]?'arena/transfer-fifth/inputs/':matureExtension[id]?")
])
change("docs/arena/index.html", [
    ('<a href="mature-extension-study.html">Extend the complete Markdown Editor</a>',
     '<a href="transfer-fifth-study.html">Clearance, meter intervals and SVG-Edit</a> · <a href="mature-extension-study.html">Extend the complete Markdown Editor</a>')
])
sitemap = ROOT / "docs/sitemap.xml"
content = sitemap.read_text()
names = ["transfer-fifth-study.html", "task-clearance-stack.html", "task-meter-intervals.html", "task-svg-palettes.html"]
urls = ["https://susuky.github.io/productive-ui/arena/" + name for name in names]
items = "".join("  <url><loc>" + url + "</loc></url>\n" for url in urls if url not in content)
if items:
    sitemap.write_text(content.replace("</urlset>", items + "</urlset>"))
print("Connected fifth-study tasks, practice CLI, review paths and public study links.")
