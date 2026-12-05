from pathlib import Path
import subprocess
ROOT=Path('/home/nvidia/ping/productive-ui')
APP=ROOT/'docs/studies/plain-brief-pottery/refinement-6/app'
p=APP/'app.js';s=p.read_text()
old='<h1 id="detail-title" class="detail-title" tabindex="-1">\'+esc(c.title)+\'</h1>'
assert old in s
s=s.replace(old,"'+titleMarkup+'",1)
definition="""const titleMarkup=c.title.length>24?'<details class="long-course-title"><summary aria-label="展開或收起完整課程名稱"><h1 id="detail-title" class="detail-title" tabindex="-1">'+esc(c.title)+'</h1></summary></details>':'<h1 id="detail-title" class="detail-title" tabindex="-1">'+esc(c.title)+'</h1>';
"""
s=s.replace('const registrationButton=',definition+'const registrationButton=',1)
p.write_text(s)
p=APP/'styles.css'
p.write_text(p.read_text()+"""
/* A long course name can unfold in place while the roster remains close. */
.long-course-title{grid-column:1;grid-row:2;min-width:0}
.long-course-title summary{display:flex;align-items:flex-start;gap:10px;list-style:none;cursor:pointer}
.long-course-title summary::-webkit-details-marker{display:none}
.long-course-title summary::after{content:'';flex:none;width:8px;height:8px;border-right:1.5px solid var(--accent);border-bottom:1.5px solid var(--accent);transform:rotate(45deg);margin:14px 4px 0 0}
.long-course-title .detail-title{min-width:0;flex:1;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.long-course-title[open] .detail-title{display:block;overflow:visible}
.long-course-title[open] summary::after{transform:rotate(225deg)}
@media(max-width:900px){.long-course-title{grid-column:1/-1;grid-row:3}}
""")
check=subprocess.run(['node','--check',str(APP/'app.js')],capture_output=True,text=True)
assert check.returncode==0,check.stderr
print('P6_LONG_TITLE_UPDATED')
