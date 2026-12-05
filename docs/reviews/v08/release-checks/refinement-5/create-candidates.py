from pathlib import Path
from datetime import datetime,timezone
import shutil,json,difflib
r=Path('/home/nvidia/ping/productive-ui');base=r/'docs/studies/current-input'
for task in ['new-product','existing-product','continuation']:
 before=base/task/'refinement-4/app';after=base/task/'refinement-5/app'
 if after.exists():raise SystemExit(str(after)+' exists')
 shutil.copytree(before,after)
 registration={'createdAt':datetime.now(timezone.utc).isoformat(),'kind':'feedback-informed refinement','input':'refinement-4/app','review':'ordinary-final-cold-14','scope':'A long-name composition/import completion; B attention order/type/success feedback/one-result detail; C unchanged, print probe corrected.'}
 (after.parent/'registration.json').write_text(json.dumps(registration,indent=2)+'\n')
 (after.parent/'TASK.md').write_text('# Refinement 5\n\nFeedback-informed refinement after independent cold review 14. The original ordinary brief and first delivery remain frozen. This is not a new first-pass run.\n\nA: give longer user-entered names the compact illustration layout; close the data menu when a file is chosen and keep brewing metadata readable.\nB: put blocked work first, use legible operational type, keep export feedback in the existing header, and remove duplicated queue/detail presentation when only one result is selected.\nC: keep the application unchanged. The reviewer and implementer independently measured zero print calls before a click and one after; the earlier duplicate was caused by a probe injection expression that returned and invoked its function.\n')
a=base/'new-product/refinement-5/app'
p=a/'app.js';s=p.read_text()
old="(current?.bean||'').length>18";assert old in s;s=s.replace(old,"(current?.bean||'').length>12")
old="const file=e.target.files[0];if(!file)return;";assert old in s;s=s.replace(old,old+"\n closeMenu();")
p.write_text(s)
p=a/'styles.css';p.write_text(p.read_text()+'''
/* Longer names lead the cover; origin and roaster remain easy to read. */
.detail-title{word-break:keep-all;overflow-wrap:anywhere}
.detail-meta{font-size:.875rem}
.detail-cover.long-title{align-items:start}
.detail-cover.long-title .coffee-art{margin-top:3px}
''')
b=base/'existing-product/refinement-5/app'
p=b/'app.js';s=p.read_text()
old="].join(' ').toLowerCase().includes(query.toLowerCase()));";assert old in s
s=s.replace(old,"].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>Number(b.status==='blocked')-Number(a.status==='blocked'));",1)
old="function notify(message, options={}) {\n";assert old in s
s=s.replace(old,"let noticeTimer;\nfunction notify(message, options={}) {\n  clearTimeout(noticeTimer);\n")
old="retryAction=options.retry||null;\n}";assert old in s
s=s.replace(old,"retryAction=options.retry||null;\n  if(!options.error&&!options.undo&&!options.retry)noticeTimer=setTimeout(hideNotice,4500);\n}")
old="const rows=visible();\n";assert old in s
s=s.replace(old,"const rows=visible();\n  $('.workspace').classList.toggle('single-result',rows.length===1);\n",1)
old="notify('Exported '+rows.length+' '+(rows.length===1?'release':'releases')+(exportScope==='all'?' in the original format.':' from this view.'));";assert old in s
s=s.replace(old,"notify('Exported '+rows.length+' '+(rows.length===1?'release.':'releases.'));")
p.write_text(s)
p=b/'styles.css';p.write_text(p.read_text()+'''
/* Attention follows reading order; selected one-result work needs one surface. */
.release-row:has(.badge.blocked):not(.selected){background:#fff8ed}
.row-status.blocked{font-weight:700;color:#85401d}
.selected .row-status.blocked{color:#ffdbac}
#notification{display:flex;flex-wrap:nowrap;align-items:center}
#notification>span{flex:1 1 auto}
@media(min-width:901px){
 .meta,.row-id,.badge,.column-head,.owner-feedback,.inline-owner{font-size:14px}
 .row-summary{font-size:15px}
 .workspace.has-detail{grid-template-columns:minmax(0,1fr) 420px}
 .workspace.has-detail.single-result{grid-template-columns:minmax(0,1fr);max-width:660px;margin-inline:auto}
 .has-detail.single-result .queue-pane{display:none}
}
''')
for task in ['new-product','existing-product','continuation']:
 before=base/task/'refinement-4/app';after=base/task/'refinement-5/app';diff=[]
 for file in sorted(after.rglob('*')):
  if file.is_file() and file.suffix in ['.html','.css','.js']:
   prior=before/file.relative_to(after)
   if prior.exists():
    diff.extend(difflib.unified_diff(prior.read_text().splitlines(True),file.read_text().splitlines(True),fromfile='a/'+str(file.relative_to(after)),tofile='b/'+str(file.relative_to(after))))
 (after.parent/'source.patch').write_text(''.join(diff))
 (after.parent/'README.md').write_text('# Refinement 5\n\n[Working app](app/) · [Scope](TASK.md) · [Source changes](source.patch)\n\n'+('Application body and behavior are unchanged from refinement 4. The print counter correction is recorded in the independent cold review 14.\n' if task=='continuation' else 'Changes follow the frozen cold review 14. Matched operation evidence is collected under docs/studies/current-input/refinement-5-evidence/.\n'))
print('Created R5 A/B refinements and unchanged C copy; all R4 application files retained.')
