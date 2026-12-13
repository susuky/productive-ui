from pathlib import Path
path=Path('site/meet.js')
s=path.read_text().replace("const action = swap ? 'Swapped '+row.name+' and '+other.name :", """const action = swap ? 'Swapped '+label(row)+' and '+label(other) :""")
s=s.replace("  timer = setTimeout(()=>node.replaceChildren(),4200);","  timer = setTimeout(()=>node.replaceChildren(),3500);")
s=s.replace("function close() {","window.addEventListener('scroll',()=>{ if ($('message').firstChild) $('message').replaceChildren(); },{passive:true});\nfunction close() {")
s=s.replace("This replaces the meet on this device. Undo will bring back this copy.", "This replaces the current meet. Undo restores the previous copy on this device.")
s=s.replace('''      <span class="identity">
        <span class="person">${row.name}</span>
        <span class="detail">${row.team} <span>· ${row.swimmer_id}</span></span>''','''      <span class="identity ${row.team.length>12?'wide-team':''}">
        <span class="person">${row.name}</span>
        <span class="detail">${row.team} <span class="code">${row.swimmer_id}</span></span>''')
s=s.replace("  if (row.prior_heat>state.heat_counts[row.event_id] || (original && original!==row)) return move(row);","  if (row.prior_heat>state.heat_counts[row.event_id] || (original && original!==row)) return move(row);")
path.write_text(s)
path=Path('site/layout.css')
s=path.read_text().replace("  table{border-collapse:collapse;width:100%;text-align:left;font-size:10pt}", "  table{border-collapse:collapse;width:100%;text-align:left;font-size:11pt}")
s=s.replace("td,th{padding:5pt 3pt;","td,th{padding:8pt 3pt;")
s=s.replace(".detail span{white-space:nowrap}", """.detail span{white-space:nowrap}
.code:before{content:'· ';}""")
s=s.replace("  .person{font-size:15px}","""  .person{font-size:15px}
  .wide-team{position:relative}
  .wide-team .code{position:absolute;right:3px;top:11px}
  .wide-team .code:before{content:none}""")
s=s.replace("  th:nth-child(5){width:15%}", "  th:nth-child(5){width:15%}\n  th:last-child,td:last-child:not([colspan]){font-size:10pt}")
path.write_text(s)

