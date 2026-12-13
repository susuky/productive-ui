const shapes = {
  plus:"M12 5v14M5 12h14", minus:"M5 12h14", close:"M6 6l12 12M6 18L18 6",
  down:"M5 9l7 7 7-7", check:"M4 13l5 5L20 6",
  download:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  open:"M3 19V5h7l2 3h7v3M3 19l3-8h16l-3 8H3Z",
  undo:"M9 5 3 11l6 6M3 11h11a6 6 0 016 6v2",
  book:"M4 18V5a2 2 0 012-2h13v14H7a2 2 0 000 4h13M9 3v14M18 17v4",
  next:"m9 5 7 7-7 7"
}
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+shapes[name]+'"/></svg>'
}
for(const node of document.querySelectorAll('[data-icon]'))node.outerHTML=icon(node.dataset.icon)

// A dish is drawn from its ingredients, so the same bowl identifies it on the shelf and the list.
function plate(recipe) {
  const foods=recipe.ingredients.map(i=>i.name).join(' ')
  const soup=/湯|羹|粥/.test(recipe.title)
  const rice=/飯|米/.test(recipe.title+foods)
  const egg=/蛋/.test(foods)
  const cap=/菇/.test(foods)
  const base=soup?'#e9b059':rice?'#f2dfb0':egg?'#ffc449':'#d8dd9d'
  const pottery=soup?'#27645e':rice?'#c3512a':egg?'#bb6e22':'#658439'
  const food=[
    '<ellipse cx="49" cy="86" rx="38" ry="6" fill="#33280a" opacity=".1"/>',
    '<circle cx="50" cy="48" r="44" fill="'+pottery+'"/><circle cx="50" cy="48" r="40" fill="#fff9e5"/>',
    '<circle cx="50" cy="48" r="33" fill="'+base+'"/>',
    '<path d="M19 46q5-25 33-26M78 56q-4 18-20 19" stroke="#99542d" opacity=".45" stroke-width="3" fill="none"/>'
  ]
  if(rice)food.push('<path d="M30 39l3-3M40 26l5-1M43 60l2 4M66 64l-3 5M39 69l2 2M56 30l2 4M23 49l2 4M36 53l3-2M70 41l2-3" stroke="#fff9e5" stroke-width="4" stroke-linecap="round"/>')
  if(egg&&!soup)food.push('<path fill="#fff9e8" d="M42 33q-17-6-19 15q-6 16 12 20q23 9 26-10Q65 40 42 33"/><circle cx="41" cy="51" r="12" fill="#f5a622"/><path d="M33 51q1-6 6-7" stroke="#fff1b1" stroke-width="3" fill="none"/>')
  if(/豆腐/.test(foods))food.push('<path fill="#fff5d8" d="m20 40 19-8 7 18-20 8zm28 20 15-9 8 13-15 10z"/><path fill="#ecdbad" d="m20 40 6 18 2 4 20-8-2-4-20 8z"/>')
  if(/肉|雞腿|豬/.test(foods))food.push('<path fill="#b56533" d="m27 40q0-12 13-10l13 12-12 9q-13 1-14-11m5 16 16-8 9 13-16 8Z"/><path d="m34 36 11 8M39 58l6 5" stroke="#ecaf64" stroke-width="4"/>')
  if(cap)food.push('<path fill="#8a4028" d="M47 41Q38 27 56 23Q74 20 74 37Q67 54 47 41"/><path fill="#f6daa9" d="m46 31 10 1 3-8 2 8 9 1-8 3 2 8-6-7-8 3 5-6Z"/>')
  food.push('<path fill="#316843" d="M67 56Q53 55 55 44Q68 45 67 56M67 57Q68 42 80 44Q77 57 67 57"/><path fill="#729448" d="m30 26 9 1-2 6-7-2zm14 46 2-6 9 2-1 7zm20-10 8-6 2 5-8 6z"/><path fill="#d34920" d="m38 54 3 8-5 2-4-7zm5-30 4 7-4 3-5-7z"/>')
  return '<svg class="plate" aria-hidden="true" viewBox="0 0 100 100">'+food.join('')+'</svg>'
}
