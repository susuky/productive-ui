from pathlib import Path
p=Path('/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/after/candidate/source/src/components/BlockEditor.tsx')
t=p.read_text()
q=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-379/iterations/BlockEditor-v3.tsx');assert not q.exists();q.write_text(t)
old='''    const input = (event: Event) => {
      if (!after) return;
      if (event instanceof InputEvent && !event.inputType.startsWith("insert")) return;'''
new='''    const input = (event: Event) => {
      if (!after) return;
      if (!view.state.selection.empty) { clear(); return; }
      if (event instanceof InputEvent && !event.inputType.startsWith("insert")) return;'''
assert t.count(old)==1
t=t.replace(old,new)
line='''      else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") clear();\n'''
assert t.count(line)==1
p.write_text(t.replace(line,''))
print('Respect the active selection before preparing a new tail paragraph; remove bypassed key handler.')
