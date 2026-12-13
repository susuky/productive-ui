from pathlib import Path
p=Path('site/app.js')
s=p.read_text()
s=s.replace("button('original','原配方 '+r.servings+' 份'", "button('original','原配方 '+r.servings+' 份 JSON'")
s=s.replace('!state.removed.length&&!state.redo.length?', '!state.removed.length?')
s=s.replace("'+state.plan.length+' 道</span>':''}</div>", "'+state.plan.length+' 道</span>':''}${compact.matches&&active&&!state.removed.length?historyTools():''}</div>")
s=s.replace('type="checkbox" data-key="${esc(r.id)}"', '''type="checkbox" aria-label="${esc([r.name,r.variant,duplicate?r.itemId:'','採買總量',fmt(r.total),r.unit].filter(Boolean).join(' '))}" data-key="${esc(r.id)}"''')
s=s.replace("  if(!b){\n    const article", "  if(!b){\n    const article")
s=s.replace("const count=", "const count=")
s=s.replace("let count=state.plan.length", "const count=state.plan.length")
s=s.replace("button('pick','食譜','book','bare','食譜庫與匯入食譜')", "button('pick','食譜','book','bare','食譜庫與匯入食譜')")
p.write_text(s)
p=Path('site/app.css')
s=p.read_text().replace('gap:0 12px;flex-wrap:wrap;align-self:start','gap:0 8px;flex-wrap:wrap;align-self:start').replace('  .choice .identity {column-gap:5px}', '  .choice .identity {column-gap:5px}\n  .source {column-gap:6px}\n  .original {font-size:.77rem}')
s+='''.source .plain {min-width:32px;min-height:34px;padding:4px}
.source .plain .icon {width:17px;height:17px}
@media(max-width:365px) {
  .planned.active {--art:52px}
  .planned.active .remove {min-width:36px}
}
'''
p.write_text(s)
