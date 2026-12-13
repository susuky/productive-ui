from pathlib import Path
p=Path("site/index.html")
s=p.read_text().replace('aria-label="File and examples"','aria-label="GraphvizOnline file and examples"').replace('<header id="top">','<header id="top">\n <h1 class="sr-only">GraphvizOnline graph review</h1>')
p.write_text(s)
p=Path('site/review.js')
s=p.read_text().replace("const mime = {svg:'image/svg+xml',json:","const mime = {svg:'image/svg+xml',png:'image/svg+xml',json:")
s=s.replace("box.y+box.height*.8","box.y+box.height*.815").replace("class:'duplicate','font-size':8.3","class:'duplicate','font-size':12")
s=s.replace('tag.textContent=node.id;',"""tag.textContent=node.id;
      if (tag.getComputedTextLength()>box.width-8) {
        tag.setAttribute('textLength',box.width-8);
        tag.setAttribute('lengthAdjust','spacingAndGlyphs');
      }""")
s=s.replace("text.getAttribute('y'))-5","text.getAttribute('y'))-6")
s=s.replace("const size = Math.min(75", "const size = Math.min(75")
s=s.replace("$('#settings').onclick = ()=>editor.showSettingsMenu();","""$('#settings').onclick = ()=>{
  editor.showSettingsMenu();
  const close = $('.ace_closeButton');
  if (close) {
    close.setAttribute('role','button');
    close.setAttribute('aria-label','Close settings');
    close.tabIndex=0;
    close.onkeydown = e=>{ if (e.key==='Enter'||e.key===' ') close.click() };
  }
};""")
s=s.replace("if (!options.includes('editable')) root.classList.add('hide-editor-toggle');","""if (!options.includes('editable')) root.classList.add('hide-editor-toggle');""")
p.write_text(s)
