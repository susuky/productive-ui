from pathlib import Path
orig=Path('input/product')
site=Path('site')
app=(orig/'app.js').read_text()
app=app[:app.index('function inspect()')]+Path('output/editor.js').read_text()+'\n'+app[app.index('function record('):]
app=app.replace("if (e.key === 'Escape') $('details').open = false;", """if (e.key === 'Escape') {
    if ($('details').open) {
      $('details').open=false;
      $('summary').focus();
    } else if (document.body.dataset.mode!=='edit') $('#back').click();
  }""")
app=app.replace("JSON.stringify(project,null,2)", "JSON.stringify({...project,selection:{page:sheet.id,sticker:item.id}},null,2)")
app=app.replace("restore({project:next});", "restore({project:next,page:next.selection?.page,sticker:next.selection?.sticker});")
app=app.replace("gesture = {id:e.pointerId,start:", "gesture = {id:e.pointerId,clientX:e.clientX,clientY:e.clientY,start:")
app=app.replace("  const p = point(e);","""  if (!gesture.moved && Math.hypot(e.clientX-gesture.clientX,e.clientY-gesture.clientY)<2) return;
  gesture.moved=true;
  const p = point(e);""")
app=app.replace("paper.addEventListener('lostpointercapture'", """paper.addEventListener('pointercancel',e=>{
  if (e.pointerId!==gesture?.id) return;
  item.x=gesture.x;
  item.y=gesture.y;
  render();
});
paper.addEventListener('lostpointercapture'""")
app=app.replace("  if (!f.validity.valid) return;", """  if (!f.validity.valid) return;""")
app=app.replace("if (!target || e.button !== 0 || gesture) return;", "if (!target || e.button !== 0 || gesture || !e.isPrimary) return;")
(site/'app.js').write_text(app)
css=(orig/'style.css').read_text()
(site/'style.css').write_text(css[:css.index('main {')]+Path('output/layout.css').read_text()+'\n'+css[css.index('@page {'):])

