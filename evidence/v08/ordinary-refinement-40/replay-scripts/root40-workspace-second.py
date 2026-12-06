shutil.copytree(ordinary40/'after/workspace',ordinary40/'retained-workspace-candidate01')
w40=ordinary40/'after/workspace/demo'
js=(w40/'demo.js').read_text()
old="""  return heading('Analytics','Saved activity in your local workspace.','<label class="visually-hidden" for="date-range">Date range</label><select class="select-control" id="date-range"><option value="7"'+(range===7?' selected':'')+'>7 days</option><option value="14"'+(range===14?' selected':'')+'>14 days</option><option value="30"'+(range===30?' selected':'')+'>30 days</option></select><button class="btn secondary-action" id="export-data" aria-label="Export CSV" title="Export CSV">'+icon('download')+'<span class="export-label">Export</span></button>')+
    '<div class="workspace-toolbar"><span class="activity-range">'+shortDate(data[0].date)+'–'+shortDate(data.at(-1).date)+', '+data.at(-1).date.slice(0,4)+' · UTC</span><div class="view-tabs"><button data-view="chart" aria-pressed="'+(analyticsView==='chart')+'">Overview</button><button data-view="table" aria-pressed="'+(analyticsView==='table')+'">Table</button></div></div>'+"""
new="""  const dates=shortDate(data[0].date)+'–'+shortDate(data.at(-1).date)+', '+data.at(-1).date.slice(0,4)+' · UTC';
  return heading('Analytics','Saved activity in your local workspace.','')+
    '<div class="workspace-toolbar"><div class="range-controls"><label class="visually-hidden" for="date-range">Date range</label><select class="select-control" id="date-range"><option value="7"'+(range===7?' selected':'')+'>7 days</option><option value="14"'+(range===14?' selected':'')+'>14 days</option><option value="30"'+(range===30?' selected':'')+'>30 days</option></select><button class="btn secondary-action" id="export-data" aria-label="Export CSV" title="Export CSV">'+icon('download')+'<span class="export-label">Export</span></button></div><div class="view-tabs"><button data-view="chart" aria-pressed="'+(analyticsView==='chart')+'" title="Overview">'+icon('chart')+'<span class="view-label">Overview</span></button><button data-view="table" aria-pressed="'+(analyticsView==='table')+'" title="Table">'+icon('list')+'<span class="view-label">Table</span></button></div></div>'+"""
assert js.count(old)==1
js=js.replace(old,new)
js=js.replace('<h2>Saved changes</h2><small>Changes / day</small>','<h2>Saved changes</h2><small class="activity-range">\'+dates+\'</small>')
js=js.replace('<h2>Daily activity</h2><small>Saved in this browser · UTC</small>','<h2>Daily activity</h2><small class="activity-range">\'+dates+\'</small>')
(w40/'demo.js').write_text(js)
(w40/'v08.css').write_text((w40/'v08.css').read_text()+"""
/* The range, export and view controls share one existing toolbar. */
.mode-after[data-scene="analytics"] .range-controls{display:flex;align-items:center;gap:6px;min-width:0}
.mode-after[data-scene="analytics"] .view-tabs button{display:inline-flex;align-items:center;gap:6px}
.mode-after[data-scene="analytics"] .view-tabs svg{width:16px;height:16px;flex:none}
.mode-after[data-scene="analytics"] .chart-head .activity-range{display:block;font-size:12px;line-height:1.5;margin-top:6px;overflow-wrap:anywhere}
.mode-after[data-scene="analytics"] .chart-head{align-items:start}
.mode-after[data-scene="analytics"] .data-head{height:auto;align-items:baseline;flex-wrap:wrap}
@media(max-width:760px){
 .mode-after.compact-document #save-note svg{display:inline-block;width:18px;height:18px;flex:none}
 .mode-after .document-title,.mode-after .document-title:focus{font-size:20px;line-height:1.35;letter-spacing:0;margin-bottom:16px}
 .mode-after[data-scene="analytics"] .workspace-heading{display:none}
 .mode-after[data-scene="analytics"] .workspace-toolbar{flex-wrap:nowrap;gap:8px}
 .mode-after[data-scene="analytics"] #date-range{inline-size:max(6.25em,100px);max-inline-size:100%;min-inline-size:0}
 .mode-after[data-scene="analytics"] .range-controls{flex:1 1 auto}
 .mode-after[data-scene="analytics"] #export-data{width:44px;min-width:44px;padding:8px;flex:none}
 .mode-after[data-scene="analytics"] .view-tabs button{width:44px;min-width:44px;padding:8px;justify-content:center}
 .mode-after[data-scene="analytics"] .view-tabs .view-label{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
}
""")
syntax=subprocess.run(['node','--check',str(w40/'demo.js')],capture_output=True,text=True)
print('WORKSPACE40_CANDIDATE2',syntax.returncode,syntax.stderr)
assert syntax.returncode==0
