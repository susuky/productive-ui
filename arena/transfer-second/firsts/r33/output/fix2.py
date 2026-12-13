from pathlib import Path
p=Path('output/app.js')
s=p.read_text().replace("reviewer.classList.remove('error');","reviewer.classList.remove('error');errorEl.textContent='';")
s=s.replace("      let value=defaultDOT;", """      notes=new Map();
      trail=[];position=-1;direction='both';all=$('all').checked=false;view=null;initial=true;
      let value=defaultDOT;""")
s=s.replace("  function refreshLink(){","  function refreshLink(){")
p.write_text(s)
p=Path('output/deep.cjs')
s=p.read_text().replace("await open(m,only);", "console.log('only',only.slice(0,110),await p.isChecked('#include'));await open(m,only);")
p.write_text(s)

