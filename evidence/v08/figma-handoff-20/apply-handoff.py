from pathlib import Path
import shutil, subprocess
repo=Path('/home/nvidia/ping/productive-ui')
fhdoc=repo/'docs/studies/figma-handoff'
ds=fhdoc/'design-system'
app=fhdoc/'app'
shutil.copytree(fhdoc/'source-before/app',app,dirs_exist_ok=True)
p=app/'app.js';s=p.read_text()
branch="""function noteMarkup(n){
 if(n.archived)return '<article class="archive-note" data-record="'+esc(n.id)+'"><button class="note archive-open" data-open="'+esc(n.id)+'" aria-label="查看'+esc(n.bean)+'的完整筆記"><span class="archive-origin">'+esc([n.origin,n.roaster].filter(Boolean).join(' · ')||'我的咖啡筆記')+'</span><h2 class="note-title">'+esc(n.bean)+'</h2><span class="note-taste">'+esc(n.flavors?.length?n.flavors.join(' · '):n.notes||'尚未記下風味')+'</span></button><button class="primary archive-restore" data-archive="'+esc(n.id)+'" aria-label="還原'+esc(n.bean)+'">還原</button></article>';
"""
assert 'function noteMarkup(n){' in s
s=s.replace('function noteMarkup(n){',branch,1)
s=s.replace("function render(){","function render(){\n document.documentElement.dataset.designPage=state.view==='archive'?'archive':'journal';",1)
event="$('#noteList').addEventListener('click',e=>{"
assert event in s;s=s.replace(event,event+"\n const restore=e.target.closest('[data-archive]');if(restore){archiveNote(restore.dataset.archive);return;}",1);p.write_text(s)
p=app/'styles.css';s=p.read_text()+"""
/* Figma archive component 6:131. Values come from the shared token source. */
.archive-note{display:flex;align-items:center;gap:16px;padding:var(--space-row) 20px;background:var(--surface);border-bottom:1px solid var(--line);min-width:0}
.archive-note .archive-open{flex:1;min-width:0;width:auto;display:flex;flex-direction:column;gap:6px;padding:0;border:0;border-radius:0;background:transparent;color:var(--ink)}
.archive-note .archive-origin{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:14px;font-weight:500;line-height:1.5;color:var(--muted);overflow-wrap:anywhere}
.archive-note .note-title{font-size:23px;line-height:1.5;margin:0;-webkit-line-clamp:2}
.archive-note .note-taste{font-size:16px;line-height:1.5;white-space:normal;text-align:left;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.archive-note .archive-restore{flex:none;min-width:64px;min-height:44px;padding:9px 15px;border:1px solid var(--forest);border-radius:var(--radius-control);background:var(--forest);color:var(--on-action);font-size:16px;font-weight:500;line-height:1.5}
.archive-note .archive-restore:hover{filter:brightness(.92)}
.archive-note:focus-within{outline:2px solid var(--forest);outline-offset:-2px}
"""
p.write_text(s)
p=app/'index.html';s=p.read_text();s=s.replace('content="index,follow,max-image-preview:large"','content="noindex,follow"');s=s.replace('https://susuky.github.io/productive-ui/apps/coffee-notes/','https://susuky.github.io/productive-ui/studies/figma-handoff/app/');s=s.replace('</head>','<link rel="stylesheet" href="./design-system.css"><link rel="stylesheet" href="./archive-tokens.css">\n</head>');p.write_text(s)
shutil.copyfile(ds/'generated/master/design-system.css',app/'design-system.css');shutil.copyfile(ds/'generated/archive/design-system.css',app/'archive-tokens.css');shutil.copyfile(ds/'generated/archive/design-system.tokens.json',app/'design-system.tokens.json')
p=app/'sw.js';s=p.read_text().replace('aftertaste-offline-refinement-10','aftertaste-figma-handoff-20').replace("'./mark.svg'","'./mark.svg','./design-system.css','./archive-tokens.css','./design-system.tokens.json'");p.write_text(s)
check=subprocess.run(['node','--check',str(app/'app.js')],capture_output=True,text=True);print('HANDOFF_JS',check.returncode,check.stderr)
