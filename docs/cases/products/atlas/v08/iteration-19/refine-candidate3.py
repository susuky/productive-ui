import pathlib,difflib,json
R=pathlib.Path('/home/nvidia/ping');P=R/'productive-ui';D=P/'docs/cases/products/atlas/v08/iteration-19';E=P/'evidence/v08/atlas-iteration-19'
files=['apps/web/src/components/TodayOverview.css','apps/web/src/pages/Journal.css','apps/web/src/pages/Training.tsx','apps/web/src/components/WorkoutForm.tsx']
(E/'candidate2.patch').write_text(''.join(''.join(difflib.unified_diff((D/'source-before'/f).read_text().splitlines(True),(R/'training-atlas'/f).read_text().splitlines(True),fromfile='a/'+f,tofile='b/'+f)) for f in files))
p=R/'training-atlas/apps/web/src/components/TodayOverview.css';s=p.read_text()
needle='@container workspace (max-width:52rem) {\n .today-heading .today-heading-actions'
replace='@container workspace (max-width:52rem) {\n .today-heading { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:3px 8px; margin-block-end:12px; }\n .today-heading-identity { display:contents; }\n .today-heading-identity h1 { grid-column:1; grid-row:1; }\n .today-heading-identity time { grid-column:1/-1; grid-row:2; }\n .today-heading-actions { grid-column:2; grid-row:1; }\n .today-heading .today-heading-actions'
if needle not in s:raise RuntimeError('Missing compact Today section')
s=s.replace(needle,replace,1)
s=s.replace('.today-workout h2 { order:1; display:-webkit-box;', '.today-workout h2 { order:1; margin:8px 0; display:-webkit-box;',1)
p.write_text(s)
print(json.dumps({'candidate':3,'change':'Today identity occupies its own grid cells, with the date across the existing header width; compact margins keep the primary action above the dock.'}))
