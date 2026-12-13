#!/usr/bin/env python3
"""Connect the completed mature extension study to the public Arena."""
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
    ('mkdir, cp, readdir', 'mkdir, cp, rename, readdir'),
    (" if(task==='handoff')await cp(join(root,handoffSource),join(candidate,'index.html'));", " if(fixture.matureExtension){\n  await mkdir(join(candidate,'input'));\n  await rename(join(candidate,'app'),join(candidate,'input/app'));\n  await cp(join(candidate,'input/app'),join(candidate,'site'),{recursive:true});\n }\n if(task==='handoff')await cp(join(root,handoffSource),join(candidate,'index.html'));"),
    ("|curve-desk|checkin-desk|map-rounds]", "|curve-desk|checkin-desk|map-rounds|editor-versions]"),
    ("const fourthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-fourth/protocol.json'),'utf8'));",
     "const fourthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-fourth/protocol.json'),'utf8'));\nconst matureExtension=JSON.parse(await readFile(join(root,'arena/mature-extension/protocol.json'),'utf8'));"),
    ("const tasks={", "const tasks={\n ...Object.fromEntries(matureExtension.tasks.map(task=>[task,{fixtureRevision:'mature-extension-inputs-2026-12-13',matureExtension:true}])),"),
    ("const start=(fixture.transferFourth?", "const start=(fixture.matureExtension?'arena/mature-extension/inputs/':fixture.transferFourth?"),
    ("if(fixture.transfer||fixture.transferSecond||fixture.transferThird||fixture.transferFourth){",
     "if(fixture.transfer||fixture.transferSecond||fixture.transferThird||fixture.transferFourth||fixture.matureExtension){"),
    ("run.budget={seconds:(fixture.transferThird||fixture.transferFourth)?900:600",
     "run.budget={seconds:(fixture.transferThird||fixture.transferFourth||fixture.matureExtension)?900:600"),
    ("run.entry=fixture.transferFourth&&", "run.entry=fixture.matureExtension?'site/index.html':fixture.transferFourth&&"),
    ("+(fixture.transferFourth?'\\nFollow arena/transfer-fourth/judging/'",
     "+(fixture.matureExtension?'\\nFollow arena/mature-extension/judging/'+task+'/REVIEW.md for independent browser judgments and functional checks.':fixture.transferFourth?'\\nFollow arena/transfer-fourth/judging/'"),
    ("if(command==='evaluate'){\n  if(taskFor(run.task).transferFourth){",
     "if(command==='evaluate'){\n  if(taskFor(run.task).matureExtension){\n   console.log('Use arena/mature-extension/judging/'+run.task+'/REVIEW.md with the first delivery. Replay the published submissions with arena/mature-extension/prepare-replay.py. No score was created.');\n   process.exit(0);\n  }\n  if(taskFor(run.task).transferFourth){")
])
change("docs/arena/arena.js", [
    (" 'curve-desk':'Fit a calibration curve, correct measurements and export precise sample results.',",
     " 'editor-versions':'Keep named Markdown versions, compare changes and restore with native Undo.',\n 'curve-desk':'Fit a calibration curve, correct measurements and export precise sample results.',"),
    ("const domain=task=>fourthTransfer(task)||",
     "const matureExtension=task=>task==='editor-versions';\nconst domain=task=>matureExtension(task)||fourthTransfer(task)||"),
    ("const method=fourthTransfer(run.task)?",
     "const method=matureExtension(run.task)?'https://github.com/susuky/productive-ui/blob/main/arena/mature-extension/protocol.json':fourthTransfer(run.task)?"),
    ("$('#evaluate-command').textContent=fourthTransfer(task)?",
     "$('#evaluate-command').textContent=matureExtension(task)?'cat arena/mature-extension/judging/'+task+'/REVIEW.md':fourthTransfer(task)?")
])
change("scripts/render-arena-directory.mjs", [
    ("const domains={...fourthTransfer,", "const matureExtension={'editor-versions':'Markdown Versions'};\nconst domains={...matureExtension,...fourthTransfer,"),
    ("(fourthTransfer[task]?'transfer-fourth-study'", "(matureExtension[task]?'mature-extension-study':fourthTransfer[task]?'transfer-fourth-study'"),
    ("if(fourthTransfer[id]||thirdTransfer[id])continue;", "if(matureExtension[id]||fourthTransfer[id]||thirdTransfer[id])continue;"),
    ("const taskRoot=(fourthTransfer[id]?", "const taskRoot=(matureExtension[id]?'arena/mature-extension/inputs/':fourthTransfer[id]?")
])
change("docs/arena/index.html", [
    ('<option value="curve-desk">Calibration Desk</option>',
     '<option value="editor-versions">Markdown Versions</option><option value="curve-desk">Calibration Desk</option>'),
    ('<a href="transfer-fourth-study.html">Calibration, check-in and map rounds</a>',
     '<a href="mature-extension-study.html">Extend the complete Markdown Editor</a> · <a href="transfer-fourth-study.html">Calibration, check-in and map rounds</a>')
])
sitemap = ROOT / "docs/sitemap.xml"
content = sitemap.read_text()
urls = ["https://susuky.github.io/productive-ui/arena/" + name for name in ["mature-extension-study.html", "task-editor-versions.html"]]
items = "".join("  <url><loc>" + url + "</loc></url>\n" for url in urls if url not in content)
if items:
    sitemap.write_text(content.replace("</urlset>", items + "</urlset>"))
print("Connected mature extension task, practice preparation, review method and public links.")
