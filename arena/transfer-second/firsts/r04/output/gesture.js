function point(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
}
paper.addEventListener('pointerdown',e=>{
  const target = e.target.closest('[data-id]');
  if (!target || e.button !== 0 || gesture) return;
  document.activeElement.blur();
  const selected = sheet.stickers.find(s => s.id === target.dataset.id);
  paper.setPointerCapture(e.pointerId);
  select(sheet,selected);
  gesture = {id:e.pointerId,start:point(e),cx:e.clientX,cy:e.clientY,x:item.x,y:item.y,before:snapshot()};
});
paper.addEventListener('pointermove',e=>{
  if (e.pointerId !== gesture?.id) return;
  if (!gesture.moved && Math.hypot(e.clientX-gesture.cx,e.clientY-gesture.cy) < (e.pointerType==='touch'?5:1)) return;
  gesture.moved = true;
  paper.classList.add('dragging');
  const p = point(e);
  const x = Math.round((gesture.x + p.x - gesture.start.x)*10)/10;
  const y = Math.round((gesture.y + p.y - gesture.start.y)*10)/10;
  if (x === item.x && y === item.y) return;
  item.x = x;
  item.y = y;
  render();
});
function finishGesture(cancel) {
  const g = gesture;
  if (!g) return;
  gesture = null;
  paper.classList.remove('dragging');
  if (cancel) {
    item.x=g.x;
    item.y=g.y;
    render();
  } else if (g.x!==item.x || g.y!==item.y) record(g.before,'Move');
}
paper.addEventListener('pointercancel',e=>{if (e.pointerId===gesture?.id) finishGesture(true)});
paper.addEventListener('lostpointercapture',e=>{if (e.pointerId===gesture?.id) finishGesture(false)});

document.addEventListener('pointerdown',()=>$('#toast').hidden=true);
document.addEventListener('keydown',e=>{
  if (e.isComposing) return;
  $('#toast').hidden = true;
  if (e.key === 'Escape') {
    if ($('details').open) {
      $('details').open = false;
      $('summary').focus();
    }
    finishGesture(true);
  }
  if (gesture || !item) return;
  const dirs = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if (dirs[e.key] && e.target.closest('#list,#nudge') && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    nudge(...dirs[e.key]);
    return;
  }
  if (!(e.ctrlKey || e.metaKey)) return;
  const key = e.key.toLowerCase();
  if (!['z','s','y'].includes(key)) return;
  if (key!=='s' && e.target.matches('input')) return;
  e.preventDefault();
  document.activeElement.blur();
  if (key === 's') save();
  else travel(e.shiftKey || key==='y');
});
window.addEventListener('resize',()=>{ if(item) requestAnimationFrame(reveal) });
