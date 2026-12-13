from pathlib import Path
p=Path('site/app.js')
s=p.read_text()
s=s.replace('${p.data.dimensions.length} parts · ${p.versions.length} versions',"""${p.data.dimensions.length} part${p.data.dimensions.length===1?'':'s'} · ${p.versions.length} version${p.versions.length===1?'':'s'}""")
s=s.replace("Dimension rows, spans and gap results in mm","Original row units · spans and gaps in mm")
s=s.replace("toast('Imported '+work.name)","toast('Assembly imported')")
s=s.replace("...book.projects.filter(p=>p!==project&&!p.draft&&p.data.dimensions.length)","...book.projects.filter(p=>p!==project&&p.data.id===project.data.id&&!p.draft&&p.data.dimensions.length)")
p.write_text(s)
p=Path('site/style.css')
s=p.read_text().replace('position:sticky;top:5px;z-index:3','position:fixed;top:5px;left:13px;right:13px;z-index:3').replace('color:white;width:100%;min-height:50px','color:white;width:auto;min-height:50px').replace('@media(max-width:730px){\n  #floating{position:fixed;left:13px;right:13px;top:5px;width:auto}\n}\n','')
s=s.replace('.partlabel input:hover{border-color:var(--line)}','.partlabel input:hover{border-color:var(--line)}\n.partlabel input:not(:focus){text-overflow:ellipsis}')
p.write_text(s)

