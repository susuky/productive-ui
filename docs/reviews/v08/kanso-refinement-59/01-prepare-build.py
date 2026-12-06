#!/usr/bin/env python3
"""Two frontend fixes: exact search excerpts and explicit note destinations."""
from pathlib import Path
import json,shutil,subprocess,difflib
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/kanso')
W=R/'.artifacts/kanso-refinement-59'; E=R/'evidence/v08/kanso-refinement-59'
S=W/'source'; E.mkdir(parents=True,exist_ok=True); S.mkdir(parents=True,exist_ok=False)
for name in ['src','public','server','shared','scripts','tests']:
 if (A/name).is_dir(): shutil.copytree(A/name,S/name,symlinks=True,ignore=shutil.ignore_patterns('node_modules','__pycache__'))
for name in ['package.json','package-lock.json','index.html','tsconfig.json','vite.config.ts']:
 shutil.copy2(A/name,S/name)
(S/'node_modules').symlink_to(A/'node_modules',target_is_directory=True)
paths=['src/App.tsx','src/components/KnowledgeDesk.tsx']
before={p:(A/p).read_text() for p in paths}
app=before[paths[0]]
def once(text,old,new):
 assert text.count(old)==1,(old[:150],text.count(old))
 return text.replace(old,new,1)
app=once(app,'  const createLabel = defaultCreateKind === "canvas" ? "新增白板" : "新增筆記";','  const createDestination = knowledgeDesk ? defaultNotebook : scope === "notebook" ? notebookId : scope === "inbox" ? "inbox" : defaultNotebook;\n  const createLabel = defaultCreateKind === "canvas" ? "新增白板" : booksById.get(createDestination)?.page ? "新增子頁" : "新增筆記";')
app=once(app,'...(query.trim() ? { search_expenses: "1" } : {}),','...(query.trim() ? { search_expenses: "1", context: "blocks" } : {}),')
app=once(app,'    graphLink?: GraphNoteLink,\n  ) {\n    try {\n      const destination = scope === "notebook" ? notebookId : scope === "inbox" ? "inbox" : defaultNotebook;','    graphLink?: GraphNoteLink,\n    destination = createDestination,\n  ) {\n    try {')
app=once(app,'      if (scope === "favorites") n.favorite = true;\n      if (scope === "tag") n.tags = [tag];','      if (!knowledgeDesk && scope === "favorites") n.favorite = true;\n      if (!knowledgeDesk && scope === "tag") n.tags = [tag];')
app=once(app,'<KnowledgeDesk visible={knowledgeDesk} notes={allNotes} notebooks={notebooks} recent={tabs.recent}', '<KnowledgeDesk visible={knowledgeDesk} notes={allNotes} notebooks={notebooks} defaultNotebook={defaultNotebook} recent={tabs.recent}')
app=once(app,'          onCreate={() => { void createNote(); }}','          onCreate={destination => { void createNote("document", "未命名", undefined, "current", undefined, destination); }}')
desk=before[paths[1]]
desk=once(desk,'  notebooks: Notebook[];','  notebooks: Notebook[];\n  defaultNotebook: string;')
desk=once(desk,'  onCreate: () => void;','  onCreate: (destination: string) => void;')
desk=once(desk,'{ visible, notes, notebooks, archived, recent, onOpen, onCreate, onBrowse, onGraph, onMenu, onWarm }: Props','{ visible, notes, notebooks, defaultNotebook, archived, recent, onOpen, onCreate, onBrowse, onGraph, onMenu, onWarm }: Props')
desk=once(desk,'      if (query.trim()) params.set("search_expenses", "1");','      if (query.trim()) { params.set("search_expenses", "1"); params.set("context", "blocks"); }')
desk=once(desk,'  const selectedBook = books.get(book);','  const selectedBook = books.get(book);\n  const createDestination = book || defaultNotebook;\n  const createBook = books.get(createDestination);\n  const createLabel = createBook?.page ? "新增子頁" : "新增筆記";\n  const createTitle = createLabel + " · " + (createBook?.page?.title || createBook?.name || "收件匣");')
desk=once(desk,'aria-label="新增筆記" title="新增筆記" onClick={onCreate}><Plus size={17}/><span>新增筆記</span>', 'aria-label={createLabel} title={createTitle} onClick={() => onCreate(createDestination)}><Plus size={17}/><span>{createLabel}</span>')
desk=once(desk,'<button type="button" onClick={onCreate}><Plus size={16}/>寫下第一篇筆記</button>','<button type="button" onClick={() => onCreate(createDestination)}><Plus size={16}/>寫下第一篇筆記</button>')
patch=[]
for p,after in zip(paths,[app,desk]):
 (S/p).write_text(after)
 for phase,body in [('source-before',before[p]),('source-after',after)]:
  target=E/phase/p;target.parent.mkdir(parents=True,exist_ok=True);target.write_text(body)
 patch.extend(difflib.unified_diff(before[p].splitlines(True),after.splitlines(True),fromfile='before/'+p,tofile='after/'+p))
(E/'source.patch').write_text(''.join(patch))
(E/'source-scope.json').write_text(json.dumps({'paths':paths,'source':str(S),'actualSourceChanged':False,'serverChanged':False},indent=2)+'\n')
with (E/'build.log').open('w') as log:
 build=subprocess.run(['npm','run','build','--','--outDir',str(W/'dist')],cwd=S,stdout=log,stderr=subprocess.STDOUT)
(E/'build.json').write_text(json.dumps({'exitCode':build.returncode},indent=2)+'\n')
print('BUILD_EXIT',build.returncode,flush=True)
if build.returncode: print((E/'build.log').read_text()[-12000:])
raise SystemExit(build.returncode)
