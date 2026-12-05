from pathlib import Path
from datetime import datetime,timezone
import json,difflib
r=Path('/home/nvidia/ping/productive-ui');base=r/'docs/studies/current-input/continuation/refinement-5';app=base/'app'
p=app/'assets/app.js';s=p.read_text()
old="  status.textContent=storageError?'Changes not saved':count?count+' '+(count===1?'draft':'drafts')+' to finish':'Saved on this device';"
new="""  const full=document.createElement('span'),short=document.createElement('span');
  full.className='save-full';short.className='save-short';
  full.textContent=storageError?'Changes not saved':count?count+' '+(count===1?'draft':'drafts')+' to finish':'Saved on this device';
  short.textContent=storageError?'Not saved':count?count+' '+(count===1?'draft':'drafts'):'Saved';
  status.replaceChildren(full,short);"""
assert old in s;p.write_text(s.replace(old,new))
p=app/'assets/style.css';p.write_text(p.read_text()+'''
/* Operational status is real inheritable text, including the compact phone label. */
.header-actions #save-status{font-size:14px}
.header-actions #save-status::before{content:none}
.save-short{display:none}
.context-strip p,.overview,.time .end{font-size:14px}
.context-strip p{flex-wrap:wrap}
#day-time{white-space:nowrap}
@media(max-width:720px){.save-full{display:none}.save-short{display:inline}}
@container mend-header (max-width:720px){.save-full{display:none}.save-short{display:inline}}
''')
for name in ['README.md','TASK.md']:
 p=base/name
 if name=='README.md':p.write_text('# Refinement 5\n\n[Working app](app/) · [Scope](TASK.md) · [Source changes](source.patch)\n\nOperational metadata is 14 px. The compact save state is real DOM text that inherits enlargement, replacing the fixed-size pseudo-element label. Print behavior is unchanged; the earlier duplicate count was a corrected test probe.\n')
 else:
  t=p.read_text();start=t.index('C:');t=t[:start]+'C: raise venue, secondary times and save state to 14 px. Render the compact save state as real inheritable DOM text so text enlargement applies consistently. Keep the existing header and print behavior. The earlier duplicate-print count came from probe injection, not the product.\n';p.write_text(t)
p=base/'registration.json';j=json.loads(p.read_text());j['scope']='C operational typography and real enlarged save-state text; print behavior unchanged.';j['lastImplementationAt']=datetime.now(timezone.utc).isoformat();p.write_text(json.dumps(j,indent=2)+'\n')
before=base.parent/'refinement-4/app';diff=[]
for p in sorted(app.rglob('*')):
 if p.is_file() and p.suffix in ['.html','.js','.css']:
  old=before/p.relative_to(app)
  if old.exists():diff.extend(difflib.unified_diff(old.read_text().splitlines(True),p.read_text().splitlines(True),fromfile='a/'+str(p.relative_to(app)),tofile='b/'+str(p.relative_to(app))))
(base/'source.patch').write_text(''.join(diff))
p=r/'docs/studies/current-input/refinement-5-evidence/README.md';t=p.read_text().replace('C remains unchanged from R4.','C keeps its print behavior and now uses 14 px operational metadata with a real, inheritable compact save-state label.');p.write_text(t)
print('C operational text updated; existing header and print handler retained.')
