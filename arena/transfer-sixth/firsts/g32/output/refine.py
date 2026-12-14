from pathlib import Path
p=Path('site/app.js')
s=p.read_text().replace('let reviewData, currentMove;', 'let reviewData;').replace('rowNodes, initialProject, lastSize;', 'rowNodes, lastSize;')
s=s.replace("row.setAttribute('aria-label',row.title);","""row.setAttribute('aria-label',[title.textContent,detail.textContent,'#'+(i+1),issue(d)?'flagged':''].join(' '));""")
s=s.replace("(-15*scale)","(-21*scale)")
s=s.replace("const {details,index,gap,move}=reviewData;", "const {details,index,gap,move,margin}=reviewData;")
s=s.replace("title.textContent=problems?'Overlaps':", "title.textContent=problems?(d.outside.length?'Overlaps · outside safe area':'Overlaps'):")
s=s.replace("  $('#warning').replaceChildren(...nodes);", """  $('#warning').replaceChildren(...nodes);
  $('#safe-distance').hidden=!!problems;
  $('#safe-distance').textContent='Room to safe line · '+mm(Math.max(0,margin));""")
s=s.replace("reviewData={details,index,gap,move};","reviewData={details,index,gap,move,margin:Math.min(...Object.values(margins(boxes[index])))};")
s=s.replace("form.elements.x.focus({preventScroll:true});\n    if(phone.matches) form.elements.x.blur();","(phone.matches?$('#choose'):form.elements.x).focus({preventScroll:true});")
s=s.replace("function notify(text) {","""function dismissNotice() {
  if(!$('#toast').hidden) $('#toast').hidden=true;
}
document.addEventListener('pointerdown',dismissNotice,true);
document.addEventListener('keydown',dismissNotice,true);
function notify(text) {""")
s=s.replace("if(!valid(next)) throw Error('Invalid project');","if(!valid(next)) throw Error('Invalid project');")
s=s.replace("if(e.target.matches('input')) fieldStart=snapshot();","if(e.target.matches('input')) fieldStart=snapshot();")
s=s.replace("e.altKey?.1:1","e.altKey ? .1 : 1")
p.write_text(s)
p=Path('site/index.html')
s=p.read_text().replace('        <button id="more"', '        <span id="safe-distance"></span>\n        <button id="more"')
p.write_text(s)
p=Path('site/style.css')
s=p.read_text()
css="""
/* Keep adjustments steady as a warning appears and give decimals room. */
#safe-distance { display: none }
@media (min-width:701px) {
  .review { display: grid; grid-template-columns: minmax(0,1fr) auto; min-height: 109px; row-gap: 6px; column-gap: 0 }
  #safe-distance, #resolve { grid-column: 1 / -1; width: 100% }
  #safe-distance { display: flex; align-items: center; font-size: 13px; height: 36px; border-top: 1px solid #176d571f }
  #list button { min-height: 4.3em; height: auto }
  #more { margin-left: 5px }
}
@media (max-width:700px) {
  main {
    container-type: inline-size;
    --tools: max(clamp(103px,31vw,158px),min(47vw,7.25em));
    min-height: max(420px,29em);
    grid-template-rows: max(46px,3.2em) minmax(0,1fr) max(56px,3.93em) max(58px,4.1em)
  }
  header { container-type: inline-size }
  #geometry label,#geometry .rotation label {
    display: grid; grid-template-columns: minmax(0,1fr) auto; grid-template-rows: auto 1fr;
    padding: 1px 7px 0; line-height: 1.12; height: max(3.25em,clamp(39px,8.45dvh,52px));
    align-items: center; font-weight: 600
  }
  #geometry .pair label::after { content: "mm"; color: var(--dim); font-weight: 400; grid-area: 1/2 }
  #geometry input { grid-area: 2/1/3/3; min-height: 24px; width: 100%; height: 100%; text-align: left; line-height: 1.1 }
  #geometry .rotation label span { grid-column: 1/-1 }
  #warning { overflow-y: auto; max-height: 100%; scrollbar-width: thin }
  #warning button { min-height: 26px }
  #warning .partner { text-align: left }
  #status.problem { font-weight: 600 }
  #geometry { scrollbar-width: thin }
  #words { align-items: center; padding-block: 3px }
  .identity>div,#selected-detail { line-height: 1.25 }
  @container (max-width: 20em) {
    .brand > svg,#undo span,.foot,.chevron,#edit-words svg { display: none }
    nav { gap: 0 }
    nav button,nav summary { padding-inline: 5px }
    .page-bar { align-items: stretch; flex-direction: column; gap: 2px; justify-content: center }
    #pages { max-width: 100%; align-self: start }
    #pages button { height: 1.55em; font-size: 13px }
    #status { align-self: start; height: 1.5em }
    #geometry { gap: 5px }
    #geometry label,#geometry .rotation label { height: 3.25em }
    .board { margin-bottom: 10px }
    .selected { flex-wrap: wrap; gap: 2px; padding-block: 2px }
    .current { flex-basis: 100%; gap: 6px }
    .identity>div,#selected-detail { line-height: 1.07 }
    #edit-words { min-height: 1.4em; height: auto; padding: 0 6px }
    .review { align-items: flex-start; overflow-y: auto; flex-wrap: wrap; gap: 3px }
    #warning { flex-basis: 100%; min-height: min-content; max-height: none }
    #warning button,#warning strong { line-height: 1.1 }
    #words { display: none; grid-template-columns: minmax(0,1fr) auto; height: auto; overflow-y: auto }
    #words.editing { display: grid }
    #words label { grid-column: 1/2 }
    #words input { height: 1.4em }
    #done { grid-column: 2/3; grid-row: 1/3 }
    #list button { min-height: 3.1em; height: auto }
  }
}
@media (max-width: 700px) and (min-height: 605px) {
  main { grid-template-rows: max(50px,3.2em) minmax(0,1fr) max(65px,3.93em) max(65px,4.1em) }
}
"""
s=s.replace('@page {',css+'\n@page {')
p.write_text(s)
