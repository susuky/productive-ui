#!/usr/bin/env python3
"""Apply a small frontend composition change to the owned candidate and build both snapshots."""
from pathlib import Path
import difflib, json, subprocess, time
root=Path("/home/nvidia/ping/productive-ui")
art=root/".artifacts/kanso-refinement-48"
docs=root/"docs/reviews/v08/kanso-refinement-48"
ev=root/"evidence/v08/kanso-refinement-48"
before=art/"source-before"; candidate=art/"source-candidate"
def replace_once(text,old,new):
    if text.count(old)!=1: raise RuntimeError("Expected one source location: "+old[:100])
    return text.replace(old,new,1)
paths=["src/App.tsx","src/components/KnowledgeDesk.tsx","src/components/CanvasEditor.tsx","src/workspace-modern.css"]
app=(before/paths[0]).read_text()
app=replace_once(app,'<button className="nav-capture icon-button" title="快速記錄" onClick={() => void openCapture()}>\n          速記\n        </button>','<button className="nav-capture icon-button" aria-label="快速記錄" title="快速記錄" onClick={() => void openCapture()}>\n          <SquarePen size={17} />\n        </button>')
app=replace_once(app,'<div className="primary-nav">\n          {(','<div className="primary-nav library-nav">\n          {(')
child='                    <button onClick={()=>void createChildPage(active.id)}><Plus size={15}/>{active.kind==="database"?"新增資料列":"新增子頁面"}</button>\n'
sibling='                    {active.parentPageId&&!active.record&&<button onClick={()=>void createChildPage(active.parentPageId!)}><Plus size={15}/>新增同層頁面</button>}\n'
app=replace_once(app,child,"")
app=replace_once(app,sibling,"")
anchor='                    <button type="button" onClick={event => {\n                      const trigger = event.currentTarget.closest("details")?.querySelector("summary");'
app=replace_once(app,anchor,child+sibling+anchor)
(candidate/paths[0]).write_text(app)
desk=(before/paths[1]).read_text()
start=desk.index('      <header className="desk-heading">')
end=desk.index('      </header>',start)+len('      </header>')
header=desk[start:end]
desk=desk[:start]+desk[end:]
anchor='<h2>{label}<span aria-live="polite">{currentRows ? total.toLocaleString("zh-TW") : ""}</span></h2>'
desk=replace_once(desk,anchor,anchor+"\n"+header)
desk=replace_once(desk,'<div className="desk-empty">','<div className="desk-empty" data-first-use={!filtered || undefined}>')
(candidate/paths[1]).write_text(desk)
canvas=(before/paths[2]).read_text()
start=canvas.index('  function addStickyNote()')
end=canvas.index('  async function addGraph()',start)
sticky=canvas[start:end]
sticky=replace_once(sticky,'x: center.x - 110,','x: center.x - 180,')
sticky=replace_once(sticky,'y: center.y - 90,','y: center.y - 110,')
sticky=replace_once(sticky,'width: 220,','width: 360,')
sticky=replace_once(sticky,'height: 180,','height: 220,')
sticky=replace_once(sticky,'label: { text: "便條貼", fontSize: 18, fontFamily: 2,','label: { text: "便條貼", fontSize: 20, fontFamily: 2, textAlign: "left", verticalAlign: "top",')
canvas=canvas[:start]+sticky+canvas[end:]
(candidate/paths[2]).write_text(canvas)
(candidate/paths[3]).write_text((before/paths[3]).read_text()+"\n\n"+(docs/"direction-a.css").read_text())
patch="".join("".join(difflib.unified_diff((before/p).read_text().splitlines(True),(candidate/p).read_text().splitlines(True),fromfile="a/"+p,tofile="b/"+p)) for p in paths)
(docs/"source.patch").write_text(patch)
(ev/"changed-paths.json").write_text(json.dumps(paths,indent=2))
for name,source in (("before",before),("candidate",candidate)):
    commands=[["npm","exec","--","tsc","--noEmit"],["npm","exec","--","vite","build","--outDir",str(art/("dist-"+name))]]
    for index,argv in enumerate(commands):
        log=ev/(name+("-typecheck.log" if index==0 else "-build.log"))
        with log.open("w") as output:
            result=subprocess.run(argv,cwd=source,stdout=output,stderr=subprocess.STDOUT)
        print(json.dumps({"step":name,"argv":argv,"exit":result.returncode,"log":str(log)}),flush=True)
        if result.returncode: raise SystemExit(result.returncode)
(ev/"build-complete.json").write_text(json.dumps({"completed":True,"changedPaths":paths},indent=2))
