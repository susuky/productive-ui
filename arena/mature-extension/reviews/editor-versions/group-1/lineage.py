from workcheck import base,read,aliases,write
from pathlib import Path
import re
orig=base/'original'/'app'
refs=['original/app']+aliases
source={'origin':'original/app','products':{}}
origfiles=[f.relative_to(orig) for f in sorted(orig.rglob('*')) if f.is_file()]
source['upstreamCount']=len(origfiles)
source['upstreamFiles']=[str(f) for f in origfiles]
dependencies=re.findall(r'<script\s+src\s*=\s*"([^"]+)"',read(orig/'index.html'))
markers=['markdownit(','markdownitFootnote','CodeMirrorSpellChecker(','CodeMirror.fromTextArea','editor.on(', 'editor.addKeyMap(', 'newlineAndIndentContinueMarkdownList','setOutput(', 'md.render(', 'render_tasklist(', 'emojify.run(', 'document.title =',"'drop'",'function openFile','function saveAsMarkdown','function saveAsHtml','function saveInBrowser','function toggleReadMode','function toggleNightMode','function toggleSpellCheck','function updateHash','RawDeflate.inflate','function start','beforeunload']
for name in refs:
 root=base/name
 js=read(root/'index.js').splitlines()
 html=read(root/'index.html')
 included=re.findall(r'<script\s+src\s*=\s*"([^"]+)"',html)
 c={'allUpstreamScriptsIncluded':all(k in included for k in dependencies),'notCarriedOver':[str(f) for f in origfiles if not (root/f).is_file()],'loadedScripts':included,'license':(root/'LICENSE').is_file() and 'Copyright (c) 2018 James Taylor' in read(root/'LICENSE'),'entryJS':{},'newVersionBindings':{}}
 for m in markers:
  c['entryJS'][m]=[{'line':i,'snippet':line.strip()[:180]} for i,line in enumerate(js,1) if m in line]
 if name!='original/app':
  vjs=read(root/'versions.js').splitlines()
  for m in ['editor.setValue','editor.getValue','localStorage.setItem','localStorage.getItem','function openFile',"'drop'",'function parse','function export','function download','function readFile','function openTransfer']:
   c['newVersionBindings'][m]=[{'line':i,'snippet':line.strip()[:170]} for i,line in enumerate(vjs,1) if m in line]
 source['products'][name]=c
 print(name,len(origfiles),c['notCarriedOver'][:12],c['allUpstreamScriptsIncluded'],c['license'],[k for k,v in c['entryJS'].items() if not v])
source['upstreamResources']={}
for folder in ['codemirror','lib','emoji']:
 files=[orig/f for f in origfiles if f.parts[0]==folder]
 source['upstreamResources'][folder]={'count':len(files),'modules':{str(f.relative_to(orig)):len(read(f).splitlines()) for f in files if f.suffix in ('.js','.html','.css','.md')}}
write('source-lineage.json',source)
