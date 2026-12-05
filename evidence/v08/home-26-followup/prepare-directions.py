from pathlib import Path
from datetime import datetime,timezone
import json,shutil
h26raw=repo/'evidence/v08/home-26-followup'
h26docs=repo/'docs/reviews/v08/release-checks/home-26'
h26raw.mkdir(parents=True,exist_ok=True);h26docs.mkdir(parents=True,exist_ok=True)
h26source=['docs/demo/demo.css','docs/demo/demo.js','docs/demo/finish.css','docs/demo/index.html','docs/demo/sw.js','docs/demo/v08.css','docs/index.html','docs/home.css','docs/site.css']
for rel in h26source:
    dest=h26raw/'source-before'/rel
    dest.parent.mkdir(parents=True,exist_ok=True)
    assert not dest.exists()
    shutil.copy2(repo/rel,dest)
h26_css_ink="""
/* Stillwork: ink selections and a warm reading surface. */
.mode-after{--blue:#203d64;--green:#345847;--line:#d9dcd7;--muted:#5b6670;--soft:#f1f2ed;background:#e9ede9;color:#25313e}
.mode-after .app-shell{border-color:#c8d0c9;border-radius:6px;box-shadow:0 12px 32px -28px #162d3e80}
.mode-after .app-main,.mode-after .thread-content,.mode-after .document-content,.mode-after .analytics-workspace{background:#fdfcf8}
.mode-after .workspace-heading,.mode-after .thread-top{background:#fdfcf8;border-color:#d9ded9}
.mode-after .workspace-heading h1,.mode-after .thread-person strong,.mode-after .thread-content h2,.mode-after .document-title{color:#1d354c}
.mode-after .heading-count,.mode-after .thread-person small,.mode-after .thread-meta{color:#5a6671}
.mode-after .inbox-list-panel,.mode-after .notes-panel,.mode-after .note-row,.mode-after .ticket{background:#f0f2ed;border-color:#d8ddd6}
.mode-after .list-top{background:#e8ede5;border-color:#d1dacd}
.mode-after .search,.mode-after .search input,.mode-after .search input::placeholder,.mode-after .list-top select{color:#435449}
.mode-after .ticket:hover,.mode-after .note-row:hover{background:#e6eadd}
.mode-after .ticket-name,.mode-after .note-row strong{color:#243749}
.mode-after .ticket-subject{color:#344856}
.mode-after .ticket-preview,.mode-after .ticket-time,.mode-after .note-row small,.mode-after .note-row p{color:#556257}
.mode-after .ticket.selected,.mode-after .note-row.selected{background:#203d54;box-shadow:inset 3px 0 #d9af75}
.mode-after .ticket.selected .ticket-name,.mode-after .ticket.selected .ticket-subject,.mode-after .note-row.selected strong{color:#fffdf4}
.mode-after .ticket.selected .ticket-preview,.mode-after .ticket.selected .ticket-time,.mode-after .note-row.selected small,.mode-after .note-row.selected p{color:#d0dcd9}
.mode-after .ticket-dot{background:#9a632e}
.mode-after .ticket.selected .ticket-dot{background:#f0c581}
.mode-after .message{font-size:16px;line-height:1.78;color:#36454f}
.mode-after .document-text,.mode-after .document-preview{color:#344650}
.mode-after .reply-box,.mode-after .document-tools,.mode-after .document-status,.mode-after .workspace-toolbar{background:#f0f2ec;border-color:#d5dbd2;color:#4f6253}
.mode-after .reply-label,.mode-after .reply-box textarea,.mode-after .shortcut{color:#405849}
.mode-after .reply-box textarea::placeholder{color:#5a6b5c}
.mode-after .btn{background:#fdfcf8;border-color:#b9c5bc;color:#294a43}
.mode-after .btn:hover{background:#e4eadd;border-color:#8ca58e}
.mode-after .btn.primary{background:#203d54;border-color:#203d54;color:#fffdf4}
.mode-after .btn.primary:hover{background:#142e43}
.mode-after .icon-btn{color:#425b52}
.mode-after .icon-btn:hover{background:#e3e8dd}
.mode-after .avatar{background:#e3e8dd;color:#425b52}
.mode-after .sent-message{border-color:#a6b5a0}
.mode-after .sent-message strong{color:#3d5c47}
.mode-after .outline{background:#f0f2ed;border-color:#d8ddd6}
.mode-after .outline strong,.mode-after .outline a,.mode-after .outline-menu a{color:#425d4e}
.mode-after .metric-grid,.mode-after .metric{border-color:#d6ddd2}
.mode-after .metric-label,.mode-after .metric-value small,.mode-after .metric-note,.mode-after .chart-head small,.mode-after .chart-legend,.mode-after .chart-foot{color:#536452}
.mode-after .metric-value,.mode-after .chart-head h2,.mode-after .data-head h2{color:#203d54}
.mode-after .chart-card{background:#f0f2ec;border-color:#d1dbcc}
.mode-after .chart-legend i{background:#294f69}
.mode-after .chart-area svg path{stroke:#294f69}
.mode-after .chart-area svg circle{stroke:#294f69;fill:#f0f2ec}
.mode-after .chart-area svg line{stroke:#d2dbce}
.mode-after .chart-area svg text{fill:#526554}
.mode-after th,.mode-after .table-wrap th:first-child{background:#e6ece1;color:#345347}
.mode-after td{border-color:#dce2d8;color:#2d4552}
.mode-after .table-wrap td:first-child{background:#fdfcf8;box-shadow:1px 0 #dce2d8}
.mode-after .view-tabs button[aria-pressed=true],.mode-after .document-status .preview-toggle[aria-pressed=true]{background:#203d54;color:#fffdf4}
.mode-after .select-control{border-color:#b7c6b9;color:#345447}
.mode-after .inline-feedback{background:#e4eddd;color:#2b4c37;border-color:#b9cbb0}
.mode-after .inline-feedback button{color:#244a35}
.mode-after .scenes button{color:#425f4c}
.mode-after .scenes button[aria-pressed=true]{background:#e4eadd;color:#1f4030}
"""
h26_css_forest="""
/* Alternative: a broad quiet rail and a paper correspondence pane. */
.mode-after{--blue:#2c5543;--green:#2c5543;--line:#d7d9ca;background:#eeeee5;color:#283b2f}
.mode-after .inbox-workspace{grid-template-columns:minmax(340px,30%) minmax(0,1fr)}
.mode-after .app-shell{border-radius:0;border-color:#c5ccb9;box-shadow:none}
.mode-after .app-main,.mode-after .thread-content,.mode-after .document-content,.mode-after .analytics-workspace,.mode-after .thread-top,.mode-after .workspace-heading{background:#faf8ed}
.mode-after .inbox-list-panel,.mode-after .ticket,.mode-after .notes-panel,.mode-after .note-row{background:#e8ecd9;border-color:#c9d2ba}
.mode-after .ticket.selected,.mode-after .note-row.selected{background:#cbdab5;box-shadow:inset 4px 0 #31563d}
.mode-after .ticket-name,.mode-after .ticket-subject,.mode-after .note-row strong{color:#234832}
.mode-after .ticket-preview,.mode-after .ticket-time,.mode-after .note-row p,.mode-after .note-row small,.mode-after .thread-person small,.mode-after .thread-meta{color:#54674c}
.mode-after .list-top,.mode-after .reply-box,.mode-after .document-tools,.mode-after .document-status,.mode-after .workspace-toolbar{background:#e8ecd9;border-color:#c9d2ba}
.mode-after .thread-content h2,.mode-after .document-title{color:#234832;font-size:40px}
.mode-after .message,.mode-after .document-text,.mode-after .document-preview{color:#344d36}
.mode-after .btn.primary{background:#31563d;border-color:#31563d}
@media(max-width:760px){.mode-after .thread-content h2,.mode-after .document-title{font-size:31px}}
"""
(h26raw/'direction-ink.css').write_text(h26_css_ink)
(h26raw/'direction-forest.css').write_text(h26_css_forest)
h26_preview_ctx=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,service_workers='allow')
h26_preview_page=h26_preview_ctx.new_page()
h26_preview_page.goto('http://127.0.0.1:5840/demo/?scene=inbox&mode=after',wait_until='networkidle')
h26_preview_page.screenshot(path=str(h26raw/'before-first-inbox-1440x900.png'))
for name,css in [('ink',h26_css_ink),('forest',h26_css_forest)]:
    tag=h26_preview_page.add_style_tag(content=css)
    h26_preview_page.screenshot(path=str(h26raw/f'direction-{name}-1440x900.png'))
    tag.evaluate('(e)=>e.remove()')
h26_preview_ctx.close()
print('H26_DIRECTIONS_READY',str(h26raw))
