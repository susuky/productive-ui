from pathlib import Path
path=Path('site/meet.js')
s=path.read_text()
s=s.replace("  $('saved').innerHTML = warning ?", "  $('saveMini').innerHTML = warning ? 'Unsaved' : ico('check')+' Saved';\n  $('saved').innerHTML = warning ?")
s=s.replace('const number = `<span class="lane">${lane}</span>`;', '''const number = `<span class="lane">${lane}${row && scratch(row) ? '<small>Vacant</small>' : ''}</span>`;''')
s=s.replace('<span class="detail">${row.team} <span>·</span> ${row.swimmer_id}</span>','<span class="detail">${row.team} <span>· ${row.swimmer_id}</span></span>')
s=s.replace('<span>Seed time</span><span class="swapLabel">','<span>Seed time</span><span class="editLabel">Edit</span><span class="swapLabel">')
s=s.replace('Outside the heats','Scratches &amp; unassigned entries')
s=s.replace('  render(ids);','''  render(ids);
  if (ids.length && matchMedia('(pointer:fine)').matches) {
    document.querySelector(`[data-edit="${ids[0]}"]`)?.focus({preventScroll:true});
  }''')
s=s.replace("  const selected = state.selected_event;", "  const selected = state.selected_event;")
s=s.replace("    commit('Scratched '+label(row),()=>{","    commit('Scratched '+label(row),()=>{")
s=s.replace("    if (scratch(row) && (!Number.isInteger(row.prior_heat) || row.prior_heat < 1 || !lanes.includes(row.prior_lane))) return false;", """    if (scratch(row) && !(row.prior_heat===null && row.prior_lane===null && row.heat===null) &&
        (!Number.isInteger(row.prior_heat) || row.prior_heat < 1 || !lanes.includes(row.prior_lane))) return false;""")
s=s.replace("const earlier = r => `Heat","const earlier = r => !r.prior_heat ? 'Unassigned' : `Heat")
s=s.replace("  const original = place(row.prior_heat,row.prior_lane);", "  if (!row.prior_heat) return move(row);\n  const original = place(row.prior_heat,row.prior_lane);")
s=s.replace("  const title = unplaced?", "  const title = unplaced?")
path.write_text(s)
path=Path('site/index.html')
s=path.read_text().replace('<h1 id="name"></h1>','<div class="nameLine"><h1 id="name"></h1><span id="saveMini"></span></div>')
path.write_text(s)
path=Path('site/layout.css')
s=path.read_text().replace('.swapLabel{grid-column:5}', '''.swapLabel{grid-column:5}
.editLabel{text-align:center}
.nameLine{display:flex;align-items:center;justify-content:space-between}
#saveMini{display:none}
.detail span{white-space:nowrap}
.out .lane{display:flex;flex-direction:column;justify-content:center;gap:2px}
.out .lane small{font-size:12px;font-style:normal;font-weight:400}''')
s=s.replace('  .identity,.labels span:nth-child(2){padding-left:14px}', '  .editLabel{display:none}\\n  .identity,.labels span:nth-child(2){padding-left:14px}'.replace('\\n','\n'))
s=s.replace('  #open span,#print span,.eventNo{display:none}', '''  #open svg,#print span,.eventNo{display:none}
  #saveMini{display:inline-flex;align-items:center;gap:3px;font-size:13px;color:var(--blue)}
  #saveMini svg{width:16px}''')
s=s.replace('--pencil:0px;--time:77px','--pencil:22px;--time:71px').replace('  .pool,.pencil{display:none}','  .pool{display:none}')
s=s.replace('.detail span{padding-inline:2px}', '.detail span{padding-inline:2px}')
path.write_text(s)

