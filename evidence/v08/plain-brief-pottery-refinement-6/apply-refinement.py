from pathlib import Path
import shutil,subprocess
ROOT=Path('/home/nvidia/ping/productive-ui')
APP=ROOT/'docs/studies/plain-brief-pottery/refinement-6/app'
RAW=ROOT/'evidence/v08/plain-brief-pottery-refinement-6'
shutil.copytree(ROOT/'docs/studies/plain-brief-pottery/refinement-5/app',APP,dirs_exist_ok=True)
if not (RAW/'source-before/app').exists(): shutil.copytree(APP,RAW/'source-before/app')
p=APP/'app.js';s=p.read_text()
start=s.index("host.innerHTML='<div class=\"mobile-detail-toolbar\">")
end=s.index('<div id="enrolled-roster">',start)
prefix="""const registrationButton='<button type="button" id="add-registration" class="button" data-action="add-registration">'+icon('plus')+(drafts.has('person:'+c.id)?'繼續報名':'新增報名')+'</button>';
const capacityMarkup='<span class="capacity"><span class="capacity-numbers">'+n+' <span>/ '+c.capacity+' 位</span></span>'+(w?'<button type="button" class="status-chip wait-jump" data-action="jump-waiting" aria-label="查看候補 '+w+' 位">候補 '+w+' ↓</button>':'<span class="status-chip '+(cap?'open':'')+'">'+(cap?'剩 '+cap+' 位':'已額滿')+'</span>')+'</span>';
host.innerHTML='<div class="detail-heading"><div class="detail-topline"><button type="button" class="mobile-back" data-action="back">'+icon('left')+'課程</button><p class="detail-date">'+prettyDate(c.date)+(c.date===today()?' · 今天':'')+'</p><div class="detail-actions">'+registrationButton+classMenu+'</div></div><h1 id="detail-title" class="detail-title" tabindex="-1">'+esc(c.title)+'</h1><div class="detail-time">'+icon('clock')+'<span>'+esc(c.start)+'–'+esc(c.end)+'</span><span class="separator">·</span><span>'+duration(c)+'</span><span class="meta-divider" aria-hidden="true"></span>'+capacityMarkup+(c.note?'<details class="class-note"><summary>課程備註</summary><p>'+esc(c.note)+'</p></details>':'')+'</div></div>"""
s=s[:start]+prefix+s[end:]
s=s.replace('aria-label="\'+esc(p.name)+\'的備註"','aria-label="展開或收起\'+esc(p.name)+\'的完整備註"')
p.write_text(s)
p=APP/'styles.css';s=p.read_text()
s+="""
/* Refinement 6: a working studio ledger, with actions in the course heading. */
:root{--canvas:#f2eee5;--surface:#fffdf8;--text:#322c25;--muted:#62594d;--line:#d5cbbc;--control:#a69a88;--selection:#5d3b2e;--on-selection:#fffaf0}
.brand-name{font-family:var(--font-title);font-size:1.45rem;font-weight:650;letter-spacing:.08em}
.brand-mark path{fill:#e2cebb}
.course-item{min-height:104px;padding-block:15px}
.course-item[aria-current=true]{border-radius:3px}
.course-day{font-size:2rem}
.course-title{font-weight:600;font-size:1rem}.course-weekday,.course-count{font-size:.8125rem}.roster th{font-size:.875rem;font-weight:500}
.course-time,.course-weekday,.course-count{color:var(--muted)}
.month-toolbar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}
.month-toolbar h1{min-width:0;flex-wrap:wrap;gap:2px 8px;white-space:normal}
#month-label{white-space:nowrap}
#year-label{font-size:.875rem;color:var(--muted)}
.month-actions{flex:none}
.month-actions .icon-button,.month-actions .text-button{min-width:44px;min-height:44px}
.detail-pane{border-radius:3px;border-color:#cfc4b3;border-top:3px solid var(--accent);padding-top:24px}
.detail-heading{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px 18px;padding-bottom:20px;margin-bottom:14px;border-bottom:1px solid var(--line)}
.detail-topline{display:contents}
.detail-date{grid-column:1;grid-row:1;margin:0;color:#71543e;font-size:.875rem}
.detail-title{grid-column:1;grid-row:2;font-size:2.125rem;font-weight:600;line-height:1.35;letter-spacing:.015em}
.detail-actions{grid-column:2;grid-row:1/3;align-self:center;gap:4px}
.detail-time{grid-column:1/-1;grid-row:3;gap:7px;margin-top:5px;font-size:.875rem;color:var(--muted)}
.detail-time .capacity{font-size:inherit;gap:7px;white-space:normal}
.detail-time .capacity-numbers{font-size:1rem;white-space:nowrap}
.detail-time .capacity-numbers span{font-size:inherit}
.meta-divider{height:16px;border-left:1px solid #bfb29e;margin-inline:6px}
.class-note{font-size:.875rem}
.class-note summary{min-height:32px;gap:7px;text-decoration:underline;text-decoration-color:#b8a691;text-underline-offset:4px}
.class-note summary::before{content:'';width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);margin-top:-3px}
.class-note[open] summary::before{transform:rotate(225deg);margin-top:3px}
.roster .number-col{width:calc(2ch + 20px)}
.roster .cell-number{white-space:nowrap;overflow-wrap:normal;word-break:normal;font-size:.875rem;color:#706355}
.roster .cell-phone{font-size:.9375rem}
.roster td{padding-block:6px;vertical-align:middle}
.roster .cell-name{font-weight:600}
.roster .cell-actions .icon-button{min-width:44px;min-height:44px}
.person-note summary{min-height:40px;align-items:center;gap:8px;padding-block:5px}
.person-note summary::after{content:'';width:7px;height:7px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);margin:0 4px 4px 0;color:var(--accent)}
.person-note[open] summary::after{content:'';transform:rotate(225deg);align-self:flex-start;margin-top:12px}
.person-note .note-preview{-webkit-line-clamp:1;text-decoration:underline;text-decoration-color:#c6b7a5;text-underline-offset:4px}
.person-note[open] .note-preview{text-decoration:none}
.wait-box{background:#eee7da;border-radius:3px}
.wait-section{margin-top:22px}
@media(max-width:1100px) and (min-width:901px){.detail-title{font-size:1.9rem}.detail-heading{gap:8px 10px}.detail-actions .button{min-height:44px}}
@media(max-width:900px){
 .brand-name{font-size:1.25rem}
 .course-item{min-height:104px;padding-block:15px}
 body.show-detail .detail-pane{padding-top:12px}
 .detail-heading{gap:8px 10px;padding-bottom:17px;margin-bottom:8px}
 .detail-topline>.mobile-back{display:inline-flex;grid-column:1;grid-row:1;align-self:center;justify-self:start;font-size:.875rem}
 .detail-heading .detail-actions{display:flex;grid-column:2;grid-row:1;justify-self:end;gap:2px}
 .detail-actions .button{padding:9px 10px;min-height:44px;font-size:.875rem}
 .detail-actions .button svg{display:none}
 .detail-actions .icon-button{min-width:40px;min-height:44px}
 .detail-date{grid-column:1/-1;grid-row:2;margin-top:5px}
 .detail-title{grid-column:1/-1;grid-row:3;font-size:1.75rem;line-height:1.4}
 .detail-time{grid-column:1/-1;grid-row:4;margin-top:2px}
 .detail-time .meta-divider{display:none}
 .detail-time .capacity{margin-left:3px}
 .course-item[aria-current=true]{border-radius:0}
}
@media(max-width:540px){
 .roster tr{grid-template-columns:calc(2ch + 5px) minmax(0,1fr) auto;gap:0 8px;padding-block:10px;min-height:78px}
 .roster .cell-number{font-size:.875rem}
 .roster .cell-phone{font-size:.875rem}
 .person-note summary{min-height:32px}
 .detail-time{column-gap:6px}
 .class-note{margin-left:0}
 .wait-box .promote-button{min-height:44px}
}
@media(max-width:360px){.brand-name{font-size:1.125rem}.detail-actions .button{padding-inline:8px}.detail-heading{column-gap:6px}.detail-title{font-size:1.65rem}}
"""
p.write_text(s)
p=APP/'sw.js';p.write_text(p.read_text().replace('refinement-5','refinement-6').replace('pottery-v5','pottery-v6'))
for name in ['app.js','sw.js']:
    result=subprocess.run(['node','--check',str(APP/name)],text=True,capture_output=True)
    (RAW/(name+'.syntax.log')).write_text(result.stdout+result.stderr)
    assert result.returncode==0
print('P6_SOURCE_UPDATED')

exec(compile((RAW/'enhance-title.py').read_text(),'p6-title','exec'))
