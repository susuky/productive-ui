from pathlib import Path
p=Path('/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-379/after/candidate/source/src/components/BlockEditor.tsx')
t=p.read_text()
old='''      else if (event.key === "Backspace" || event.key === "Delete") { event.preventDefault(); clear(); }'''
new='''      else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a") clear();
      else if (event.key === "Backspace" || event.key === "Delete") { event.preventDefault(); clear(); }'''
assert t.count(old)==1
q=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-379/iterations/BlockEditor-before-paste-fix.tsx');assert not q.exists();q.write_text(t)
p.write_text(t.replace(old,new))
print('Clear pending tail insertion when Select All changes the edit target.')
