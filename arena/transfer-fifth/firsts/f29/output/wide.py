from pathlib import Path
f=Path('site/log.js')
s=f.read_text()
s=s.replace("const narrowChart = matchMedia", "const compact = new Intl.NumberFormat('en', { notation:'compact', maximumSignificantDigits:2 })\nconst narrowChart = matchMedia")
s=s.replace("""      const n = i.rate >= 100 ? Math.round(i.rate) : i.rate < 0.1 && i.rate > 0 ? '<0.1' : +i.rate.toFixed(1)
      if (n < 1000 || n === '<0.1') column.append(element('span', 'bar-label', String(n)))""","""      const n = i.rate >= 999.5 ? compact.format(i.rate) :
        i.rate >= 100 ? Math.round(i.rate) :
        i.rate < 0.1 && i.rate > 0 ? '<0.1' : +i.rate.toFixed(1)
      column.append(element('span', 'bar-label', String(n)))""")
s=s.replace("  document.querySelector('table').hidden = !intervals.length", """  const table = document.querySelector('table')
  table.hidden = !intervals.length
  table.classList.toggle('wide', intervals.some(i => i.end.kWh >= 100000))""")
f.write_text(s)
f=Path('site/log.css')
s=f.read_text()
s=s.replace('button.edit { padding: 0 8px; }', '''button.edit { padding: 0 8px; flex: none; white-space: nowrap; }
.endpoint > div { min-width: 0; }''')
s=s.replace('@media (max-width: 360px) {', '''@media (max-width: 405px) {
  .wide tr { grid-template-columns: minmax(0, .72fr) minmax(0, 1.3fr) minmax(0, 1.14fr) 44px; }
  .wide td.amount, .wide button.view { font-size: .83rem; letter-spacing: -.035em; }
  .wide time, .wide time span { font-size: .8rem; }
}
@media (max-width: 360px) {''')
f.write_text(s)
