import difflib,datetime
print(subprocess.check_output(['df','-P','/'],text=True))
after=root/'after'
after.mkdir()
for name in ['index.html','styles.css','app.js','seed.json','sw.js']:
 shutil.copy2(root/'first'/name,after/name)
html=(after/'index.html').read_text()
old='<label>Copies<input id="quantity" name="quantity" type="number" min="25" max="2000" step="1" required inputmode="numeric"></label>'
new='<div class="quantity-field"><div class="quantity-label"><label for="quantity">Copies</label><button id="compare" class="compare-trigger" type="button">Compare</button></div><input id="quantity" name="quantity" type="number" min="25" max="2000" step="1" required inputmode="numeric"></div>'
assert old in html
html=html.replace(old,new)
dialog='<dialog id="compare-dialog" aria-labelledby="compare-title"><div class="dialog-heading"><h2 id="compare-title">Compare quantities</h2><button type="button" class="quiet" data-close="compare-dialog" aria-label="Close quantity comparison">✕</button></div><div id="compare-options" class="compare-options"></div></dialog>\n'
html=html.replace('<script src="app.js"',dialog+'<script src="app.js"')
(after/'index.html').write_text(html)
css="""
.quantity-field{min-width:0}.quantity-label{display:flex;align-items:center;justify-content:space-between;gap:.5rem;min-height:1rem;margin-bottom:.45rem}.quantity-label label{display:block}.quantity-field>input{font-size:.9375rem}.compare-trigger{font-size:.75rem;text-decoration:underline;padding:0 .15rem;min-height:24px;line-height:1.2;color:var(--plum)}.compare-options{display:flex;flex-direction:column;gap:.65rem}.quantity-option{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;text-align:left;width:100%;padding:1.15rem;border:1px solid var(--rule);border-radius:4px;background:var(--field)}.quantity-option:hover{border-color:var(--plum);background:var(--desk)}.option-quantity{font:2rem Georgia,serif;letter-spacing:-.04em;margin-right:auto}.option-quantity small{font-family:Arial,sans-serif;letter-spacing:0;font-size:.75rem;margin-left:.35rem}.option-price{display:flex;flex-direction:column;gap:.3rem;text-align:right;min-width:0;overflow-wrap:anywhere}.option-total{font-size:1.5rem;font-variant-numeric:tabular-nums}.option-unit{font-size:.8125rem;color:var(--muted)}.quantity-option[aria-current=true]{border-color:var(--plum)}.quantity-label{flex-wrap:wrap}
"""
(after/'styles.css').write_text((after/'styles.css').read_text()+css)
js=(after/'app.js').read_text()
func="""function compareQuantities(){
 if(!$('#quantity').reportValidity())return;
 const j=readFields(),q=j.quantity,quantities=[...new Set([Math.max(25,Math.round(q*.8)),q,Math.min(2000,Math.round(q*1.4))])];
 $('#compare-options').innerHTML=quantities.map(n=>{const total=cost({...j,quantity:n}).total;return '<button type="button" class="quantity-option" data-quantity="'+n+'" aria-current="'+(n===q)+'" aria-label="Use '+n+' copies, '+money(total)+' total, '+money(total/n)+' per copy"><span class="option-quantity">'+n+'<small>copies</small></span><span class="option-price"><span class="option-total">'+money(total)+'</span><span class="option-unit">'+money(total/n)+' / copy</span></span></button>';}).join('');
 $('#compare-dialog').showModal();
}
"""
js=js.replace('function wire(){',func+'function wire(){')
hook=""" $('#compare').onclick=compareQuantities;
 $('#compare-options').onclick=e=>{const option=e.target.closest('[data-quantity]');if(!option)return;const j=readFields();j.quantity=Number(option.dataset.quantity);draft(j);renderForm();$('#compare-dialog').close();$('#compare').focus({preventScroll:true});};
"""
js=js.replace(" $('#edit-details').onclick=details;",hook+" $('#edit-details').onclick=details;")
(after/'app.js').write_text(js)
(after/'sw.js').write_text((after/'sw.js').read_text().replace('morrow-press-first-v2','morrow-press-after-v1'))
diff=[]
for name in ['index.html','styles.css','app.js','sw.js']:
 diff.extend(difflib.unified_diff((root/'first'/name).read_text().splitlines(True),(after/name).read_text().splitlines(True),fromfile='first/'+name,tofile='after/'+name))
(out/'autonomous-improvement.patch').write_text(''.join(diff))
(out/'implementation-stage.json').write_text(json.dumps({'implementedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'firstJudgmentSealed':(root/'first-judgment-sealed.md').exists(),'fixedMain':'b9cff3fdf2570ea313bdd221402d6031abb94dc9','installBranch':'8de932861f6e86d4253ed5b877c786a625103d7c','feature':'Compare quantities inside existing Copies field'},indent=2))
print('AFTER_BUILT')
