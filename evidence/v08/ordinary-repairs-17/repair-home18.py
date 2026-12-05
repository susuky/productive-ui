from pathlib import Path
import difflib,json,datetime
root=Path('/home/nvidia/ping/productive-ui')
review=root/'docs/reviews/v08/release-checks/home-18'
p=root/'docs/index.html';s=p.read_text()
old='<p class="hero-description">Design, build, and keep improving your product.</p>'
new='<p class="hero-description"><a class="hero-proof" href="#compare-title"><strong>4 → 8</strong><span>complete conversations visible<small>1440 × 900 inbox · See the change ↘</small></span></a></p>'
assert s.count(old)==1
p.write_text(s.replace(old,new))
p=root/'docs/home.css'
p.write_text(p.read_text()+"""
/* The first view carries the measured gain in its existing description area. */
.home .hero-description{display:block;margin-top:24px;margin-bottom:0}
.home .hero-proof{display:inline-flex;align-items:center;gap:16px;max-width:100%;color:#2b452c;text-decoration:none}
.home .hero-proof strong{font-size:36px;line-height:1.1;font-weight:600;letter-spacing:-1.5px;white-space:nowrap}
.home .hero-proof>span{font-size:13px;line-height:1.5;min-width:0}
.home .hero-proof small{display:block;font-size:12px;color:#536046}
.home .hero-proof:hover small{text-decoration:underline;text-underline-offset:3px}
@media(max-width:760px){
 .home .hero-description{margin-top:16px}
 .home .hero-proof{gap:12px}
 .home .hero-proof strong{font-size:30px}
}
""")
p=root/'docs/studies/margin/index.html';s=p.read_text()
old='<p>A good place to get lost.</p>\n<span>Independent minds. Open books.</span>'
new='<a class="gallery-return" href="../../#work"><span aria-hidden="true">←</span> Productive UI gallery</a>'
assert s.count(old)==1;p.write_text(s.replace(old,new))
p=root/'docs/studies/margin/v08.css'
p.write_text(p.read_text()+"""
/* The existing footer gives readers a route back to the working-product gallery. */
.site-footer{justify-content:space-between;gap:16px}
.site-footer .gallery-return{font-size:13px;line-height:1.5;display:inline-flex;align-items:center;gap:6px;min-height:44px;color:var(--ink);text-underline-offset:3px;max-width:100%}
""")
p=root/'docs/studies/festival/index.html';s=p.read_text()
old='<a class="footer-programme" href="./">Back to the programme ↑</a>'
new='<a class="footer-programme" href="../../#work">← Productive UI gallery</a>'
assert s.count(old)==1;p.write_text(s.replace(old,new))
files=json.loads((review/'before-snapshot.json').read_text())['paths']
patch=''
for rel in files:
 a=(review/'before'/rel).read_text();b=(root/rel).read_text()
 if a!=b:patch+=''.join(difflib.unified_diff(a.splitlines(True),b.splitlines(True),fromfile='before/'+rel,tofile=rel))
(review/'source.patch').write_text(patch)
print(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'changed':['docs/index.html','docs/home.css','docs/studies/margin/index.html','docs/studies/margin/v08.css','docs/studies/festival/index.html'],'patch_bytes':len(patch.encode())}))
