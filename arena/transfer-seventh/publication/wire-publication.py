#!/usr/bin/env python3
"""Connect the completed seventh study to Arena and public practice."""
from pathlib import Path
ROOT = next(p for p in Path(__file__).resolve().parents if (p / 'scripts/arena-run.mjs').is_file())
assert (ROOT / 'arena/transfer-seventh/identity-reveal.json').is_file(), 'Finish and reveal all anonymous reviews first.'
def change(path, pairs):
    target = ROOT / path
    text = target.read_text()
    for before, after in pairs:
        if after in text:
            continue
        assert before in text, (path, before)
        text = text.replace(before, after)
    target.write_text(text)

change('scripts/arena-run.mjs', [
    ('|sixth-label-sheet|sixth-graph-notes]', '|sixth-label-sheet|sixth-graph-notes|seventh-payment-match|seventh-sound-regions|seventh-image-compare]'),
    ("const sixthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-sixth/protocol.json'),'utf8'));", "const sixthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-sixth/protocol.json'),'utf8'));\nconst seventhTransfer=JSON.parse(await readFile(join(root,'arena/transfer-seventh/protocol.json'),'utf8'));"),
    ('const tasks={', "const tasks={\n ...Object.fromEntries(seventhTransfer.tasks.map(task=>['seventh-'+task,{fixtureRevision:'transfer-seventh-inputs-2026-12-14',transferSeventh:true,studyTask:task}])),"),
    ("const start=(fixture.transferSixth?", "const start=(fixture.transferSeventh?'arena/transfer-seventh/inputs/':fixture.transferSixth?"),
    ('fixture.transferFifth||fixture.transferSixth){', 'fixture.transferFifth||fixture.transferSixth||fixture.transferSeventh){'),
    ('fixture.transferFifth||fixture.transferSixth)?900:600', 'fixture.transferFifth||fixture.transferSixth||fixture.transferSeventh)?900:600'),
    ("run.entry=fixture.transferSixth?", "run.entry=fixture.transferSeventh?(fixture.studyTask==='payment-match'?'index.html':'product/index.html'):fixture.transferSixth?"),
    ("+(fixture.transferSixth?'\\nFollow arena/transfer-sixth/judging/'", "+(fixture.transferSeventh?'\\nFollow arena/transfer-seventh/judging/'+fixture.studyTask+'/REVIEW.md for independent browser judgments, twelve core checks, and their designated viewport observations.':fixture.transferSixth?'\\nFollow arena/transfer-sixth/judging/'"),
    ("if(command==='evaluate'){\n  if(taskFor(run.task).transferSixth){", "if(command==='evaluate'){\n  if(taskFor(run.task).transferSeventh){\n   console.log('Use arena/transfer-seventh/judging/'+taskFor(run.task).studyTask+'/REVIEW.md with the first delivery. Replay published submissions with arena/transfer-seventh/prepare-replay.py. No score was created.');\n   process.exit(0);\n  }\n  if(taskFor(run.task).transferSixth){")
])
change('docs/arena/arena.js', [
    (" 'sixth-heat-sheet':'Seed", " 'seventh-payment-match':'Allocate exact receipt amounts, undo corrections and hand over the complete ledger.',\n 'seventh-sound-regions':'Move and trim recording regions, then continue the editable session on another device.',\n 'seventh-image-compare':'Compare pinned and current artwork while preserving the full miniPaint project.',\n 'sixth-heat-sheet':'Seed"),
    ('const domain=task=>sixthTransfer(task)||', "const seventhTransfer=task=>['seventh-payment-match','seventh-sound-regions','seventh-image-compare'].includes(task);\nconst domain=task=>seventhTransfer(task)||sixthTransfer(task)||"),
    ("$('#evaluate-command').textContent=sixthTransfer(task)?", "$('#evaluate-command').textContent=seventhTransfer(task)?'cat arena/transfer-seventh/judging/'+task.slice(8)+'/REVIEW.md':sixthTransfer(task)?")
])
change('scripts/render-arena-directory.mjs', [
    ('const domains={...sixthTransfer,', "const seventhTransfer={'seventh-payment-match':'Receipt matching','seventh-sound-regions':'Recording regions','seventh-image-compare':'miniPaint comparison'};\nconst domains={...seventhTransfer,...sixthTransfer,"),
    ("(sixthTransfer[task]?'transfer-sixth-study'", "(seventhTransfer[task]?'transfer-seventh-study':sixthTransfer[task]?'transfer-sixth-study'"),
    ("(sixthTransfer[task]?task.slice(6):task)+'\">Study", "(seventhTransfer[task]?task.slice(8):sixthTransfer[task]?task.slice(6):task)+'\">Study"),
    ('if(sixthTransfer[id]||', 'if(seventhTransfer[id]||sixthTransfer[id]||')
])
change('docs/arena/index.html', [
    ('<a href="transfer-sixth-study.html">Swim heats, labels and Graphviz</a>', '<a href="transfer-seventh-study.html">Receipts, recording regions and miniPaint</a> · <a href="transfer-sixth-study.html">Swim heats, labels and Graphviz</a>')
])
f = ROOT / 'docs/sitemap.xml'
t = f.read_text()
names = ['transfer-seventh-study.html', 'task-seventh-payment-match.html', 'task-seventh-sound-regions.html', 'task-seventh-image-compare.html']
urls = ['https://susuky.github.io/productive-ui/arena/' + name for name in names]
new = ''.join('  <url><loc>' + url + '</loc></url>\n' for url in urls if url not in t)
if new:
    f.write_text(t.replace('</urlset>', new + '</urlset>'))
print('Connected seventh-study tasks, public practice, review paths and study links.')
