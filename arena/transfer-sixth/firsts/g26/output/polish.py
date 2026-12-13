from pathlib import Path
p=Path('site/app.js')
s=p.read_text()
s=s.replace("  warning.replaceChildren();","""  warning.replaceChildren();
  warning.classList.toggle('many',!!alert && alert.overlaps.length > 1);
  warning.scrollTop = warning.scrollLeft = 0;""")
s=s.replace("""      const partner = html('button','partner','#'+(i+1)+' '+(s.text || 'Untitled'));""","""      const partner = html('button','partner','#'+(i+1));
      partner.append(html('span','partner-name',s.text || 'Untitled'));""")
s=s.replace("function notify(text) {","""function dismissToast() {
  $('#toast').hidden = true;
  clearTimeout(toastTimer);
}
document.addEventListener('pointerdown',dismissToast,true);
document.addEventListener('keydown',dismissToast,true);

function notify(text) {""")
s=s.replace("""  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot()};""","""  const hit = sheet.stickers.find(s => s.id === target.dataset.id);
  // A list-selected sticker can sit under another. Drag it without changing
  // the print order. A plain tap still selects the top sticker.
  const covered = hit!==item && document.elementsFromPoint(e.clientX,e.clientY)
    .some(node=>node.closest('#paper [data-id]')?.dataset.id===item.id);
  paper.setPointerCapture(e.pointerId);
  if (!covered) select(sheet,hit);
  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot(),tap:covered?hit:null};""")
s=s.replace("  gesture = null;\n  paper.classList.remove('dragging');","""  if (!gesture.moved && gesture.tap) select(sheet,gesture.tap);
  gesture = null;
  paper.classList.remove('dragging');""")
s=s.replace("      restore({project:next,page:next.page,sticker:next.sticker});", """      const {page,sticker,...loaded} = next;
      restore({project:loaded,page,sticker});""")
p.write_text(s)
p=Path('site/style.css')
s=p.read_text().replace('.partner { color: inherit;', '.partner { gap: 4px; color: inherit;')
s=s.replace('  .partner { display: block; height: auto;', '  .partner { display: block; height: auto;')
s=s.replace('@page { size:', '''@media (max-width: 800px) and (min-height: 400px) and (max-aspect-ratio: 6/5) and (min-aspect-ratio: 4/7) {
  .partner-name { margin-left: 4px }
  #warning.many { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); align-items: stretch; width: 100%; gap: 3px }
  .many .partner-name { display: none }
  .many > span { grid-column: 1 / -1 }
  .many .outside { line-height: 1.25 }
  .many .partner { min-height: 36px }
}
@page { size:''')
s=s.replace('.partner { gap: 4px; color: inherit;', '.partner { gap: 4px; color: inherit;')
p.write_text(s)
