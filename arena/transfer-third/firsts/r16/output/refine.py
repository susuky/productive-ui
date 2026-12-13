from pathlib import Path
a=Path('site/app.js')
s=a.read_text().replace("'下載「'+r.title+'」原配方 JSON（'+r.servings+' 份）'","'下載「'+r.title+'」原配方 '+r.servings+' 份 JSON'").replace("'切換至「'+r.title+'」',r.id)","'切換至「'+r.title+'」'+fmt(p.servings)+' 份',r.id)")
s=s.replace('    if(state.sample)state=empty()', '    state.sample=false')
s=s.replace('   <button data-do="select"', '   ${dish(r)}\n   <button data-do="select"').replace('      ${dish(r)}<span class="dish-title">${title}</span>', '      <span class="dish-title">${title}</span>${compact.matches?icon(\'down\'):\'\'}')
s=s.replace('aria-label="調整「${title}」"', '''aria-label="${compact.matches?'切換菜色，目前是':'調整'}「${title}」"''')
s=s.replace('    <button data-do="${p?', '    ${dish(r)}\n    <button data-do="${p?').replace('      ${dish(r)}<span class="dish-title">','      <span class="dish-title">')
s=s.replace('    <div class="heading">${head}', '''    <div class="heading" ${compact.matches&&count&&!state.removed.length&&!state.redo.length?'hidden':''}>${head}''')
s=s.replace("button('pick','食譜','book','bare','食譜庫與匯入食譜')","button('pick','食譜','book','bare','食譜庫與匯入食譜')")
s=s.replace('   ${originalButton(r)}\n   ${portionControl(p)}', '''   <div class="source">${originalButton(r)}${compact.matches?'<span>共 '+state.plan.length+' 道</span>':''}</div>
   ${portionControl(p)}''')
s=s.replace("const head = compact.matches&&count?\n    button('pick',count+' 道菜','down','switcher','切換菜色，共 '+count+' 道菜'):",'''const head = compact.matches&&state.removed.length?
    '<span class="last">已移除'+esc(recipe(state.removed.at(-1).id).title)+'</span>':''')
s=s.replace('return (top?button', 'return (top?button')
s=s.replace("    const article=e.target.closest('.planned')\n    if(article)selectDish(article.dataset.item)","""    const article=e.target.closest('.planned')
    if(article)selectDish(article.dataset.item)""")
a.write_text(s)
a=Path('site/app.css')
s=a.read_text()
s=s[:s.index('.identity {\n')]+'''.identity {
  display:flex;grid-area:title;align-self:end;min-height:36px;padding:0;
  gap:5px;line-height:1.42;justify-content:flex-start;text-align:left
}
.identity::before {content:"";position:absolute;inset:0 auto 0 0;width:calc(var(--art) + 9px)}
.dish {width:var(--art);height:auto;display:block;grid-area:dish;pointer-events:none}
.dish-title {font-size:1.25rem;font-family:var(--serif);font-weight:700}
.source {grid-area:source;display:flex;align-items:center;gap:0 12px;flex-wrap:wrap;align-self:start}
.source>span {color:var(--muted);font-size:.8rem;white-space:nowrap}
.last {font-size:.9rem;color:var(--muted);overflow-wrap:anywhere}
''' +s[s.index('.original {grid-area:'):]
s=s.replace('  --art:82px;', '  --art:82px;position:relative;')
s=s.replace('  .planned .identity {grid-area:1/1/3/3}\n','').replace('  .planned .original {grid-area:2/2/3/3}\n','')
s=s.replace('.choice .identity,.planned .identity {grid-area:1/1/3/3}\n','').replace('.choice .original,.planned .original {grid-area:2/2/3/3}\n','')
s=s.replace('width:21px;height:21px;', 'width:24px;height:24px;').replace('  .food input {width:22px;height:22px}\n','')
s=s.replace('  .workspace {display:block;padding-block:8px 42px}', '  .workspace {display:block;padding-block:12px 42px}').replace(' .planned .dish-title {font-size:1.2rem}', ' .planned .dish-title {font-size:1.15rem}')
a.write_text(s)
