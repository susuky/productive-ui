html=(W/'candidate/index.html').read_text()
html=html.replace('<span id="save-status"', '<button type="button" id="notes-mode" class="quiet" aria-pressed="false">Notes</button><span id="save-status"')
(W/'candidate/index.html').write_text(html)
css=(W/'candidate/app.css').read_text()
css+='\n/* Notes mode keeps the original textarea and its native editing history. */\n.notes-focused{overflow:hidden}.notes-focused main,.notes-focused #detail{height:100dvh}.notes-focused #repair-form{height:100%;display:flex;flex-direction:column}.notes-focused .edit-toolbar{position:static;flex:none}.notes-focused .repair-sheet{width:100%;flex:1;min-height:0;display:flex;flex-direction:column;padding:18px 0}.notes-focused .repair-sheet> :not(.notes-section){display:none}.notes-focused .notes-section{display:flex;flex-direction:column;flex:1;min-height:0;margin:0;border:0;padding:0}.notes-focused .notes-section .section-heading{flex:none}.notes-focused #notes{flex:1;min-height:0;height:100%;resize:none}.notes-focused #notes:focus-visible{outline-offset:1px}\n'
(W/'candidate/app.css').write_text(css)
js=(W/'candidate/app.js').read_text()
js=js.replace("function route(){const repairId=", "function route(){document.body.classList.remove('notes-focused');const repairId=")
js=js.replace("renderDetail();window.scrollTo(0,0);return;", "renderDetail();setNotesMode(new URLSearchParams(location.hash.slice(1)).get('view')==='notes',false);window.scrollTo(0,0);return;")
js+="""
function setNotesMode(enabled,writeUrl=true){
 document.body.classList.toggle('notes-focused',enabled);
 $('#notes-mode').textContent=enabled?'Work':'Notes';
 $('#notes-mode').setAttribute('aria-pressed',String(enabled));
 if(writeUrl&&current){const params=new URLSearchParams(location.hash.slice(1));if(enabled)params.set('view','notes');else params.delete('view');history.replaceState(null,'','#'+params.toString());}
 if(enabled){window.scrollTo(0,0);$('#notes').focus();}
}
$('#notes-mode').addEventListener('click',()=>setNotesMode(!document.body.classList.contains('notes-focused')));
$('#repair-form').addEventListener('invalid',()=>setNotesMode(false),true);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.body.classList.contains('notes-focused')){event.preventDefault();setNotesMode(false);$('#notes-mode').focus();}});
"""
(W/'candidate/app.js').write_text(js)
print('INDEPENDENT_IMPROVEMENT_WRITTEN')
