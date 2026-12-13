from pathlib import Path
js=Path('site/app.js')
s=js.read_text().replace("row.setAttribute('aria-label',[title,detail,'#'+(i+1),alerts[i]].filter(Boolean).join(' '));","row.setAttribute('aria-description',['#'+(i+1),alerts[i]].filter(Boolean).join(' '));")
js.write_text(s)

