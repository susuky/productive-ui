from verify import *
from collections import Counter
import re,subprocess
def inventory(root):
 return list(sorted(str(f.relative_to(root)) for f in root.rglob('*') if f.is_file()))
def dependencies(root):
 return re.findall(r'<script[^>]*\ssrc\s*=\s*"([^"]+)"',read(root/'index.html'))
def links(root):
 result={}
 terms=['markdownit(','markdownitFootnote','hljs.highlight','emojify.run','render_tasklist(out.innerHTML)','CodeMirror.fromTextArea',"editor.on('change', update)","editor.addKeyMap(","'Ctrl-B'",'newlineAndIndentContinueMarkdownList',"addEventListener('drop'",'function openFile','function saveAsMarkdown','function saveAsHtml','function saveInBrowser',"localStorage.setItem('content'",'function toggleReadMode','function toggleNightMode','function toggleSpellCheck','RawDeflate.deflate','RawDeflate.inflate','beforeunload']
 for file in ['index.js','versions.js']:
  if not (root/file).exists():continue
  src=read(root/file).splitlines()
  if file=='versions.js':terms=['editor.setValue(','editor.replaceRange(','editor.undo(','localStorage.setItem(','localStorage.getItem(','application/json','JSON.stringify(']
  result[file]={key:[i for i,line in enumerate(src,1) if key in line] for key in terms}
 return result
def analyze():
 orig=base/'original/app'; original=inventory(orig);deps=dependencies(orig)
 result={'original':{'files':len(original),'deps':deps,'sites':links(orig),'directories':dict(Counter(x.split('/')[0] for x in original if '/' in x))}}
 for n in P:
  root=base/n;paths=inventory(root);scripts=dependencies(root)
  out={'files':len(paths),'missing':[x for x in original if x not in paths],'scriptsMissing':[x for x in deps if x not in scripts],'additional':[x for x in paths if x not in original],'scripts':scripts,'sites':links(root),'license':read(orig/'LICENSE')==read(root/'LICENSE')}
  Path('rows',n).mkdir(exist_ok=True,parents=True)
  for filename in ['index.js','index.html','index.css']:
   p=subprocess.run(['diff','-u','--label','original/app/'+filename,'--label',n+'/'+filename,str(orig/filename),str(root/filename)],capture_output=True,text=True)
   if p.returncode>1:raise ValueError(p.stderr)
   Path('rows',n,filename+'.diff').write_text(p.stdout)
  out['spell']=[line.strip()[:230] for line in read(root/'index.html').splitlines() if 'spell' in line.lower()]
  result[n]=out
  print(n,len(paths),out['missing'],out['additional'][:30],out['scriptsMissing'],out['license'],[k for k,v in out['sites']['index.js'].items() if not v])
 put('lineage.json',result)
if __name__=='__main__':analyze()
