from pathlib import Path
js=Path('app/index.js')
s=js.read_text().replace("let sourceText = '', initialText = '', fileName = '', ready = false;","let fileName = '', ready = false;")
s=s.replace("b.setAttribute('aria-label',b.title);","b.setAttribute('aria-description',b.title);")
s=s.replace("button.setAttribute('aria-label',button.title);","button.setAttribute('aria-label',reading?'Edit document (Alt+R)':'Read document (Alt+R)');")
s=s.replace("editor.getInputField().setAttribute('aria-label','Markdown source');","""editor.getInputField().setAttribute('aria-label','Markdown source');
    const scroller=editor.getScrollerElement();
    scroller.tabIndex=0;
    scroller.setAttribute('aria-label','Markdown editing area');
    scroller.setAttribute('role','region');
    scroller.onfocus=()=>editor.focus();
    editor.getInputField().addEventListener('keydown',e=>{
        if (e.key==='Tab' && e.shiftKey && !editor.somethingSelected()) {
            e.preventDefault();
            e.stopPropagation();
            (panel.querySelector('[aria-current]') && nav.clientWidth?panel.querySelector('[aria-current]'):el('browse')).focus();
        }
    },true);""")
s=s.replace("const placeLabel = p => [chapterAt(p)?.title,getLine(p)].filter(Boolean).join(' · ');","""function placeLabel(p) {
    const chapter=chapterAt(p);
    if(!chapter) return getLine(p);
    const duplicate=chapters.some(h=>h!==chapter && h.title===chapter.title);
    const prefix=duplicate && chapter.parents.length?chapter.parents.at(-1)+' › ':'';
    return prefix+chapter.title+' · '+getLine(p);
}""")
s=s.replace("if (reading) {\n        out.focus", "if (reading) {\n        out.focus")
s=s.replace("function browse(shortcut=false) {","function browse(shortcut=false) {\n    if (!el('recover').hidden && narrow.matches) nav.append(notice);")
s=s.replace("notify('Added “'+name.value.trim()+'”');","notify('Bookmark added');")
s=s.replace("if (explicit) notify('Saved in this browser');","if (explicit || el('recover').textContent==='Retry') notify('Saved in this browser');")
s=s.replace("const p=visible?c:pos(editor.lineAtHeight(top+24,'local'));","const p=visible?c:pos(editor.lineAtHeight(top+24,'local'));")
s=s.replace("const cursor=editor.getCursor();","const cursor=editor.getCursor();")
js.write_text(s)
h=Path('app/index.html')
s=h.read_text().replace('aria-label="Reading mode (Alt+R)"','aria-label="Read document (Alt+R)"').replace('    <link rel="stylesheet" href="lib/sweetalert.css">\n','')
h.write_text(s)
