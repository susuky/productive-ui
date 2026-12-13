from pathlib import Path
f=Path('site/index.html')
s=f.read_text().replace('<h2>Daily average <span>kWh/day</span></h2>', '<h2><span class="caption">Daily average</span> <span class="unit">kWh/day</span></h2>\n          <span id="median"></span>')
s=s.replace('        <div class="legend"><span id="from"></span><span id="median"></span><span id="to"></span></div>\n','')
f.write_text(s)
f=Path('site/log.js')
s=f.read_text()
s=s.replace("""  byId('range').textContent = (sameYear ? day : date)(last.start.at) + ' → ' +
    date(last.end.at) + ' · ' + duration(last.minutes)""","""  const sameDay = last.start.at.slice(0,10) === last.end.at.slice(0,10)
  const period = sameDay ?
    date(last.end.at) + ', ' + last.start.at.slice(11) + ' → ' + last.end.at.slice(11) :
    (sameYear ? day : date)(last.start.at) + ' → ' + date(last.end.at)
  byId('range').textContent = period + ' · ' + duration(last.minutes)""")
s=s.replace("    button.append(column)", """    const endDate = i.end.at.slice(0,10)
    const sharedDate = shown.some(other => other !== i && other.end.at.startsWith(endDate))
    const label = sharedDate ? i.end.at.slice(11) : day(i.end.at)
    button.append(column, element('span', 'bar-date', label))""")
s=s.replace("  byId('from').textContent = shown.length === 1 ? '' : day(shown[0].end.at)\n  byId('to').textContent = day(last.end.at)\n", "")
s=s.replace("  if (i.kind !== 'normal') result.append(badge(i))","  if (i.kind !== 'normal' && i.kind !== 'drop') result.append(badge(i))")
s=s.replace("const factor = i.kind === 'high' ? (i.rate / median).toFixed(1) + '×' : Math.round(i.rate / median * 100) + '% of'", """const percent = Math.round(i.rate / median * 100)
      const factor = i.kind === 'high' ? (i.rate / median).toFixed(1) + '×' : (percent || '<1') + '% of'""")
s=s.replace("  byId('chartScope').textContent = 'Each bar shows one interval, dated by its end. The chart shows ' +\n    shown.length + ' of ' + (intervals.length - 1) + ' intervals, oldest to newest. Select a bar for exact values.'","""  const scope = shown.length === 1 ? 'one interval' : shown.length + ' of ' + (intervals.length - 1) + ' intervals, oldest to newest'
  byId('chartScope').textContent = 'The chart shows ' + scope + '. Each bar is labeled by its end date or time. Select a bar for exact values.'""")
s=s.replace("  target.onchange()\n  byId('newName')", "  byId('newName')")
s=s.replace("  byId('note').value = row?.note ?? ''\n  preview()", "  byId('note').value = row?.note ?? ''\n  target.onchange()")
s=s.replace("    line.append(element('span', 'muted', label + ' · ' + stamp(r) + ' · ' + total(r.kWh) + ' kWh'))", """    const neighbor = element('span', 'muted', label + ' · ' + stamp(r) + ' · ')
    neighbor.append(element('span', 'quantity', total(r.kWh) + ' kWh'))
    line.append(neighbor)""")
s=s.replace("  const start =", "  const start =")
f.write_text(s)
f=Path('site/log.css')
s=f.read_text().replace('position: relative; z-index: 2; }', 'position: sticky; top: 0; z-index: 2; background: white; }')
s=s.replace('background: #f1f5f8; position: sticky; top: 0;', 'background: #f1f5f8; position: sticky; top: 77px;')
s=s.replace('.reading.saved { outline: 2px solid #4580ae; outline-offset: -2px; scroll-margin-block: 48px; }', '''.reading.saved { outline: 2px solid #4580ae; outline-offset: -2px; }
html { scroll-padding-top: 124px; }
.quantity { white-space: nowrap; }''')
s=s.replace('.chart-head span {', '.chart-head .unit {')
s=s.replace('#range, .legend, .length, .muted {','#range, .length, .muted {')
s=s.replace("height: 56px; margin-top: 12px;", "height: 56px; margin-top: 12px; margin-bottom: 24px;")
s=s.replace('''.legend {
  display: flex; justify-content: space-between; gap: 6px; margin-top: 6px;
  color: var(--muted); font-size: .81rem;
}''', '''.bar-date, #median { color: var(--muted); font-size: .81rem; font-weight: 450; }
.bar-date { position: absolute; top: calc(100% + 6px); white-space: nowrap; }
#median { margin-left: auto; overflow-wrap: anywhere; }''')
s=s.replace('  .legend { font-size: .79rem; }','  .bar-date { font-size: .745rem; }')
s=s.replace('  header { padding: 9px 0; }','  header { padding: 9px 0; }\n  html { scroll-padding-top: 68px; }')
s=s.replace('@media (max-width: 360px) {','''@media (max-width: 430px), (min-width: 631px) and (max-width: 720px) {
  .chart-head .caption { position: absolute; clip-path: inset(100%); width: 1px; height: 1px; overflow: hidden; }
  .chart-head .unit { padding-left: 0; font-weight: 650; font-size: .95rem; color: var(--ink); }
}
@media (max-width: 360px) {''')
f.write_text(s)
