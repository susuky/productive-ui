from pathlib import Path
html=Path('site/index.html')
app=Path('site/app.js')
css=Path('site/style.css')
s=html.read_text().replace('    <div class="tools">','''    <div class="fileShortcuts">
      <button id="quickNew"><i data-icon="new"></i>新增分析</button>
      <button id="quickOpen"><i data-icon="folder"></i>開啟工作檔</button>
    </div>
    <div class="tools">''')
html.write_text(s)
s=app.read_text().replace("$('open').onclick=()=>$('inWork').click();","$('quickNew').onclick=$('new').onclick;\n$('quickOpen').onclick=$('open').onclick=()=>$('inWork').click();")
s=s.replace("if(input!==document.activeElement)input.value=r.response;","input.defaultValue=r.response;\n  if(input!==document.activeElement)input.value=r.response;")
s=s.replace("const tag=v=>v&&Math.abs(v)<1e-5||Math.abs(v)>1e6?v.toExponential(1):String(+v.toPrecision(8));","const tag=v=>(v&&Math.abs(v)<1e-5)||Math.abs(v)>1e6?v.toExponential(2):String(+v.toPrecision(10));")
s=s.replace("const rmax=peak===null?.01:scale(0,max,1).high;","const rmax=peak===null ? .01 : scale(0,max,1).high;")
s=s.replace("if(!model.predict)$('emptyChart').innerHTML=", "if(!model.predict){$('curve').replaceChildren();$('residual').replaceChildren()}\n if(!model.predict)$('emptyChart').innerHTML=")
s=s.replace(" $('graphs').hidden=!model.predict;", " query('.analysis').classList.toggle('noPoints',!points.length);\n $('graphs').hidden=!model.predict;")
s=s.replace("if(!add){$('ry').focus();$('ry').select()}","$('rlabel').value=r.label;\n if(!add){$('ry').focus();$('ry').select()}")
s=s.replace("if(!add)$('delete').onclick", "if(!add)$('delete').onclick")
s=s.replace("if(!model.predict)return;", "if(!model.predict)return;")
s=s.replace("if(!model.predict){$('curve').replaceChildren();", "if(!model.predict){$('curve').replaceChildren();")
app.write_text(s)
css.write_text(css.read_text()+'''
.fileShortcuts{display:none}
@media(min-width:1110px){
 .fileShortcuts{display:flex;align-items:center;gap:4px;margin-right:auto;color:#dae5f9}
 .fileShortcuts:before{content:"";width:1px;height:22px;background:#3b4a64;margin:0 6px 0 1px}
 .project{margin-right:0}
 #menuButton{max-width:19vw}
}
.analysis.noPoints:not(.zoom .analysis){min-height:0;height:484px}
.noPoints #model{background:#f0f5ff;color:#284677}
@media(max-width:570px){
 .analysis.noPoints:not(.zoom .analysis){height:356px}
}
@media(max-width:355px){
 .legend,.graph-title{font-size:12px}
 .legend .line{width:12px}
}
''')
