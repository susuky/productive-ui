from pathlib import Path
p=Path('site/app.js')
s=p.read_text().replace("const focus=modal.querySelector('[autofocus], input:not([readonly]),select')","const focus=modal.querySelector('[autofocus]')||modal.querySelector('input:not([readonly]),select')")
s=s.replace("field('part-name','Part name',source.name,adding?'autofocus required':'required')+","'<div class=\"split\">'+field('part-name','Part name',source.name,adding?'autofocus required':'required','long')+")
s=s.replace("""'<div class="split">'+field('part-id','Part ID',source.id,adding?'required':'readonly','long')+order+'</div>'+
    '<div class="split">'+group('direction'""","""field('part-id','Part ID',source.id,adding?'required':'readonly')+'</div>'+
    '<div class="split chooser">'+group('direction'""")
s=s.replace("field('nominal','Nominal',source.nominal,numeric+(adding?'':' autofocus'))+","'<div class=\"split\">'+field('nominal','Nominal',source.nominal,numeric+(adding?'':' autofocus'),'long')+order+'</div>'+")
s=s.replace("const step=Math.max(1,[1,2,2.5,5,10].find(x=>x*base>=raw)*base);","const step=Math.max(1,Math.ceil([1,2,2.5,5,10].find(x=>x*base>=raw)*base));")
s=s.replace("const left=Math.floor(lo/step)*step,right=Math.ceil(hi/step)*step||(!lo?10:0);","const left=Math.floor(lo/step)*step,right=Math.ceil(hi/step)*step||(!lo?10:0);")
p.write_text(s)
p=Path('site/style.css')
s=p.read_text().replace('transition:background .12s','transition:none').replace('#a0b2be','#738997').replace('#bfcdd6','#738997')
p.write_text(s)
