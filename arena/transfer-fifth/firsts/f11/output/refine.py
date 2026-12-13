from pathlib import Path
css = Path("site/log.css")
s=css.read_text().replace("  .mobile { display: inline; }", """}
section { container: ledger / inline-size; }
header .actions { margin-left: auto; }
#entry { container: form / inline-size; }
#clockText { display: none; }
@container form (max-width: 15em) {
  #clockText { display: block; font-size: .875rem; color: var(--steel); }
}
@container ledger (max-width: 46em) {
  .mobile { display: inline; }""")
s=s.replace("    grid-area: pace; display: flex; align-items: center; gap: 7px;\n    font-size: .82rem; margin-top: 5px; flex-wrap: wrap;", """    grid-area: pace; display: grid; align-items: center; gap: 7px;
    grid-template-columns: minmax(0, 1fr) minmax(0, 8.6em);
    font-size: .82rem; margin-top: 5px;
  }
  .drop td.pace { display: flex; flex-wrap: wrap;""")
s=s.replace(".track { flex: 1 1 20%; height: 7px; }", ".track { width: 100%; height: 7px; }")
s=s.replace(".badge { margin: 0; }", ".badge { margin: 0; }\n  .notes .badge { float: right; margin-left: 4px; }\n  .notes .prior { clear: both; padding-top: 5px; }")
s=s.replace("  .filters button, #explain { font-size: .77rem; }", "  .filters button, #explain { font-size: .77rem; }\n  #median .unit { display: none; }")
s=s.replace("  .filters button { padding-inline: 7px; gap: 3px; }", "  .filters button { padding-inline: 6px; gap: 3px; }")
s=s.replace("  .pair small { font-size: .76rem; }", "  .pair small { font-size: .76rem; }")
s=s.replace("  .prior { margin-top: 6px;", "  .prior { margin-top: 4px;")
s=s.replace("padding: 1px 6px; margin-top: 3px;", "padding: 1px 6px; margin-bottom: 2px;")
s+="""
@container ledger (max-width: 17.5em) {
  tbody tr {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas: "time edit" "total edit" "use use" "pace pace" "note note";
  }
  td.usage { display: flex; align-items: baseline; text-align: left; flex-wrap: wrap; gap: 4px 8px; }
  .notes .badge { float: none; margin: 3px 0; }
  td.pace { grid-template-columns: minmax(0,1fr) 8em; }
  .prior span { flex: auto; }
}
"""
css.write_text(s)
js=Path("site/log.js")
s=js.read_text().replace("  if (!start) {", "  let emphasis\n  if (!start) {").replace("pace.append(badge)","emphasis = badge").replace("if (wh === 0) pace.append(element('span','badge flat','Flat'))", "if (wh === 0) emphasis = element('span','badge flat','Flat')")
s=s.replace("  note.textContent = row.note", "  if (emphasis) note.append(emphasis)\n  if (row.note) note.append(row.note)")
s=s.replace("  byId('median').textContent = median ? 'Median ' + kWh(median) + ' kWh/day' : 'How usage works'", """  const reference = byId('median')
  if (median) reference.replaceChildren('Median ' + kWh(median),element('span','unit',' kWh'),'/day')
  else reference.textContent = 'How usage works'""")
s=s.replace("  panel.replaceChildren()","  panel.replaceChildren()\n  byId('clockText').textContent = when.value.replace('T', ' ')")
s=s.replace("mins && mins + ' min'", "mins && mins + ' min'").replace("hours && hours + ' h'", "hours && hours + ' h'")
js.write_text(s)
html=Path('site/index.html')
s=html.read_text().replace('      <label>Total kWh<input','      <span id="clockText" aria-hidden="true"></span>\n      <label>Total kWh<input')
html.write_text(s)
