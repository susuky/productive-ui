from pathlib import Path
import json, difflib
root=Path('/home/nvidia/ping/productive-ui')
doc=root/'docs/reviews/v08/novice-refinement-351'
ev=root/'evidence/v08/novice-refinement-351'
owned=root/'.artifacts/novice-refinement-351'
before=owned/'before/final-source'
work=owned/'working/final-source'
def once(text,old,new):
    assert text.count(old)==1,(old[:100],text.count(old))
    return text.replace(old,new,1)
s=(before/'app.js').read_text()
s=once(s,"draftTimer, urls=[];","draftTimer, urls=[], actionChain=Promise.resolve();\n// Run each user operation and incoming merge against the state left by the preceding operation.\nfunction sequence(action){const job=actionChain.catch(()=>{}).then(action);actionChain=job;return job}")
s=s.replace("await fileChain;","")
s=once(s,"function render(){for(const u of urls)","function render(){const previous={selected:$('#order-list .order-row[aria-current=true]')?.dataset.id,list:$('#order-list')?.scrollTop||0,sheet:$('#sheet')?.scrollTop||0};for(const u of urls)")
s=once(s,"<span class=\"mono\">'+state.orders.filter(o=>orderStatus(o)!=='已交付').length+' 張進行中</span>","<span class=\"mono\" id=\"queue-count\"></span>")
s=once(s,"renderList();renderSheet()}\nfunction renderList()","renderList();renderSheet();if(matchMedia('(min-width:761px)').matches&&!document.body.classList.contains('contact-layout')){const list=$('#order-list'),selected=$('#order-list .order-row[aria-current=true]');list.scrollTop=previous.list;$('#sheet').scrollTop=previous.selected===state.view.selected?previous.sheet:0;if(selected&&previous.selected!==state.view.selected)selected.scrollIntoView({block:'nearest'})}}\nfunction renderList()")
s=once(s,"pending=intakeDrafts().filter(([,o])=>!state.view.query||JSON.stringify(o).toLowerCase().includes(state.view.query.toLowerCase()));$('#order-list').innerHTML=","pending=state.view.filter==='已交付'?[]:intakeDrafts().filter(([,o])=>!state.view.query||JSON.stringify(o).toLowerCase().includes(state.view.query.toLowerCase()));$('#queue-count').textContent=os.length+' 張'+(pending.length?' · '+pending.length+' 草稿':'');$('#order-list').innerHTML=")
start=s.index("document.addEventListener('input'")
end=s.index("document.addEventListener('click'",start)
s=s[:start]+"""document.addEventListener('input',e=>{const field=e.target;if(field.closest('#order-form'))sequence(()=>saveDraft());if(field.id==='search'){const query=field.value;sequence(()=>{state.view.query=query;renderList();renderSheet();preserveView()})}});
document.addEventListener('change',e=>{if(e.target.matches('[data-upload],[data-draft-upload]')){let isDraft=e.target.hasAttribute('data-draft-upload'),id=e.target.dataset.draftUpload||e.target.dataset.upload,list=[...e.target.files],ownerId=isDraft?edits.key:current().id;sequence(async()=>{if(isDraft){syncDraft();$('#order-form').inert=true;status('正在保存原始檔…')}await upload(list,id,isDraft,ownerId)}).catch(err=>{if($('#order-form'))$('#order-form').inert=false;status('原始檔儲存失敗：'+err.message,true)})}});
document.addEventListener('submit',e=>{e.preventDefault();const id=e.target.id;sequence(async()=>{if(id==='order-form')await saveOrder();if(id==='payment-form')await savePayment()}).catch(err=>status(err.message,true))});
document.addEventListener('keydown',e=>{if(e.isComposing&&e.key==='Enter')e.preventDefault()});
$('#dialog').addEventListener('cancel',e=>{e.preventDefault();sequence(()=>closeDialog())});

""" +s[end:]
s=once(s,"document.addEventListener('click',async e=>{let b=e.target.closest('[data-act]');if(!b)return;let a=b.dataset.act;try{","document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(!b)return;sequence(async()=>{let a=b.dataset.act;try{")
s=once(s,"}catch(err){status('操作未完成：'+err.message,true)}});","}catch(err){status('操作未完成：'+err.message,true)}})});")
s=once(s,"nativeImport(e.target.files[0]).catch(err=>status('還原失敗：'+err.message,true))","sequence(()=>nativeImport(e.target.files[0])).catch(err=>status('還原失敗：'+err.message,true))")
s=once(s,"draftTimer=setTimeout(()=>persist().then(","draftTimer=setTimeout(()=>sequence(()=>persist()).then(")
s=once(s,"apply:async(next,updates)=>{if(edits","apply:(next,updates,base)=>sequence(async()=>{next=mergeValues(base,next,state);if(edits")
s=once(s,"finally{receiving=false}}});}","finally{receiving=false}})});}")
(work/'app.js').write_text(s)
ws=(before/'workspace.js').read_text()
ws=once(ws,"const local=h.read(),remoteParts=parts(remote.state),conflicts=[];","const local=h.read(),base=structuredClone(local.state),remoteParts=parts(remote.state),conflicts=[];")
ws=once(ws,"await h.apply({...local.state,...next},updates);","await h.apply({...local.state,...next},updates,base);")
(work/'workspace.js').write_text(ws)
css=(before/'style.css').read_text()+"""
/* Keep a long queue local to its column and give a single roll the full work surface. */
@media(min-width:761px){
 body:not(.contact-layout) #app{height:100dvh;display:grid;grid-template-rows:auto minmax(0,1fr);overflow:hidden}
 body:not(.contact-layout) .workspace{width:100%;min-height:0;overflow:hidden}
 body:not(.contact-layout) .queue{min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr);padding-bottom:0}
 body:not(.contact-layout) #order-list{position:relative;min-height:0;overflow:auto;overscroll-behavior:contain;padding-bottom:16px;scrollbar-gutter:stable}
 body:not(.contact-layout) .sheet{min-height:0;overflow:auto;overscroll-behavior:contain}
 body:not(.contact-layout) .queue-top{align-items:baseline;flex-wrap:wrap}
}
@media(min-width:1280px){
 body:not(.contact-layout) .roll-work:has(>.roll:only-child){grid-template-columns:minmax(0,1fr)}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .roll{padding:24px}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .roll-content{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:28px;align-items:start}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .originals{margin-top:0}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .roll-title{font-size:1.25rem}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .roll-content>.long{font-size:1rem}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .file-grid{display:grid}
 body:not(.contact-layout) .roll-work:has(>.roll:only-child) .file img{max-height:none;aspect-ratio:1.5}
}
"""
(work/'style.css').write_text(css)
(work/'sw.js').write_text((before/'sw.js').read_text().replace("silver-room-340-v5","silver-room-351-v1"))
changes=[]
diff=[]
for p in sorted(before.iterdir()):
    q=work/p.name
    if p.read_bytes()!=q.read_bytes():
        changes.append(p.name)
        diff.extend(difflib.unified_diff(p.read_text().splitlines(True),q.read_text().splitlines(True),fromfile='before/'+p.name,tofile='after/'+p.name))
(doc/'source-changes.patch').write_text(''.join(diff))
(ev/'implementation-source-changes.json').write_text(json.dumps({'base':'complete frozen340 source','input':'complete345 native workspace','changed':changes},ensure_ascii=False,indent=2))
print(json.dumps({'changed':changes,'appBytes':len(s.encode())}))
