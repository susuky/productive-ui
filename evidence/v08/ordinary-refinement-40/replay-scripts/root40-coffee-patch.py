coffee40=ordinary40/'after/coffee'
h=(coffee40/'index.html').read_text()
button='<button id="removeExamples" class="examples-control" aria-label="移除示範筆記" title="移除示範筆記">示範 <span aria-hidden="true">×</span></button>'
assert h.count(button)==1
h=h.replace(button,'')
anchor='<button id="importNotes"><svg aria-hidden="true"><use href="#i-upload"/></svg>匯入筆記</button>'
assert h.count(anchor)==1
h=h.replace(anchor,anchor+'\n    <button id="removeExamples" class="menu-example-action">移除示範筆記</button>')
h=h.replace('</svg>值得再喝 <span id="favoriteCount">','</svg><span class="sr-only">值得</span>再喝 <span id="favoriteCount">')
h=h.replace('<option value="">所有沖法</option><option>V60 手沖</option><option>義式濃縮</option><option>愛樂壓</option><option>法式濾壓</option>', '<option value="">沖法</option><option value="V60 手沖">V60</option><option value="義式濃縮">義式</option><option>愛樂壓</option><option value="法式濾壓">法壓</option>')
h=h.replace('?v=17','?v=18')
(coffee40/'index.html').write_text(h)
css="""

/* Revision 18: retain direct filters while giving the first record more space. */
@media(min-width:921px){
 .detail-cover{grid-template-columns:minmax(0,1fr) 112px;margin-top:16px;margin-bottom:12px}
 .coffee-art{width:112px;height:124px}
}
@media(max-width:520px){
 #journal .list-heading{flex-wrap:nowrap;gap:10px;margin-bottom:12px}
 #journal .list-heading h1{font-size:1.375rem;line-height:1.3;flex:0 1 auto}
 #journal .sort-control{flex:0 0 auto;margin-left:auto}
 #journal .sort-control select{width:5.2em;max-width:none;padding-inline:4px 18px}
 #journal .view-filters{gap:10px;min-width:0}
 #journal .view-filters button{gap:4px}
 #journal .method-filter{flex:0 0 auto}
 #journal .method-filter select{width:4.3em;max-width:none;padding-inline:3px 18px}
 #journal .filter-row{flex-wrap:nowrap;gap:6px}
}
"""
(coffee40/'styles.css').write_text((coffee40/'styles.css').read_text()+css)
js=(coffee40/'app.js').read_text()+"\n$('#removeExamples').addEventListener('click',()=>{$('#dataMenu').open=false;});\n"
(coffee40/'app.js').write_text(js)
(coffee40/'sw.js').write_text((coffee40/'sw.js').read_text().replace('v17','v18').replace('?v=17','?v=18'))
syntax=subprocess.run(['node','--check',str(coffee40/'app.js')],capture_output=True,text=True)
print('COFFEE40_SYNTAX',syntax.returncode,syntax.stderr)
assert syntax.returncode==0
