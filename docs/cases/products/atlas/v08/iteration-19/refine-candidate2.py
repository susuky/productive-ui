import pathlib,difflib,json,datetime
R=pathlib.Path('/home/nvidia/ping')
P=R/'productive-ui'
for product,repo,it,files in [('atlas','training-atlas','19',['apps/web/src/components/TodayOverview.css','apps/web/src/pages/Journal.css','apps/web/src/pages/Training.tsx','apps/web/src/components/WorkoutForm.tsx']),('kanso','kanso','18',['src/App.tsx','src/components/CanvasEditor.tsx','src/components/active-workspace.css','src/workspace-modern.css'])]:
 D=P/'docs/cases/products'/product/'v08'/('iteration-'+it);E=P/'evidence/v08'/(product+'-iteration-'+it)
 patch=''
 for f in files:patch+=''.join(difflib.unified_diff((D/'source-before'/f).read_text().splitlines(True),(R/repo/f).read_text().splitlines(True),fromfile='a/'+f,tofile='b/'+f))
 (E/'candidate1.patch').write_text(patch)
p=R/'kanso/src/components/CanvasEditor.tsx';s=p.read_text()
s=s.replace('if (initial.current.elements.some((element: any) => !element.isDeleted) && !content.length) return;','if (!content.length) return;')
s=s.replace('if (!restoredViewport.current || (!manualViewport.current && (!saved || resized))) {','if (!manualViewport.current) {')
p.write_text(s)
p=R/'training-atlas/apps/web/src/components/TodayOverview.css';s=p.read_text()
s=s.replace('@media(max-width:760px) {\n .today-heading-actions :is(.btn.icon,.page-coach-anchor .btn) { inline-size:44px; min-inline-size:44px; padding:8px; }','@container workspace (max-width:52rem) {\n .today-heading .today-heading-actions :is(.btn.icon,.page-coach-anchor .btn.icon.page-coach-button) { inline-size:44px; min-inline-size:44px; block-size:44px; min-block-size:44px; padding:8px; }\n .today-workout-heading { gap:4px; }\n .today-workout-heading > svg { display:none; }\n .today-workout-heading > a { inline-size:44px; block-size:44px; min-block-size:44px; }\n .today-workout-heading > a.today-workout-context { inline-size:auto; padding-inline:4px; }')
s=s.replace('@media(max-width:760px) and (max-height:450px) {\n .today-workout h2 { -webkit-line-clamp:1; }\n}','@container workspace (max-width:17em) {\n .today-workout-heading > a.today-workout-context { display:none; }\n}\n@container workspace (max-width:16em) {\n .overview-block-grid.has-dashboard-composition > .overview-layout-block[data-width="3"] { grid-column:1/-1; }\n}\n@media(max-width:760px) and (max-height:450px) {\n .today-workout h2 { -webkit-line-clamp:1; }\n .today-heading-identity time { display:none; }\n}')
p.write_text(s)
p=R/'kanso/src/workspace-modern.css';s=p.read_text()
s=s.replace(' .sidebar .workspace-search kbd { display:none; }\n}',' .sidebar .workspace-search kbd { display:none; }\n .sidebar .new-note-control > .primary-button { padding-inline:4px; gap:0; white-space:nowrap; letter-spacing:-.02em; }\n .sidebar .new-note-control > .primary-button > svg { display:none; }\n}')
p.write_text(s)
print(json.dumps({'candidate':2,'at':datetime.datetime.now(datetime.timezone.utc).isoformat()}))
