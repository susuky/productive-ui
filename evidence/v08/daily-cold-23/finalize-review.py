import markdown,html,shutil
from PIL import Image,ImageDraw
for f in [E/"browser-transcript.txt",E/"first-worker-attempt.txt"]:
 assert SETUP["secret"] not in f.read_text(), "Private fixture credential appeared in public transcript"
 shutil.copy2(f,D/"files"/f.name)
css="""*{box-sizing:border-box}html{color:#202e28;background:#f5f4ef;font:17px/1.7 system-ui,sans-serif}body{max-width:1120px;margin:auto;padding:36px 28px 90px}a{color:#226250;text-underline-offset:3px}h1,h2,h3{line-height:1.2;letter-spacing:-.02em}h1{font-size:clamp(2rem,4vw,3.2rem);max-width:850px}h2{margin-top:2.7em;border-top:1px solid #cdd3ca;padding-top:1.1em}h3{margin-top:1.8em}p,li{max-width:90ch}table{width:100%;border-collapse:collapse;display:block;overflow-x:auto}th,td{padding:12px 16px;border-bottom:1px solid #d5dad2;text-align:left;vertical-align:top}th{background:#e8ede3}pre{white-space:pre-wrap;background:#e8ede3;padding:18px}code{overflow-wrap:anywhere}nav{display:flex;gap:20px;flex-wrap:wrap}.lead{font-size:1.2rem}.scores{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:28px 0}.score{padding:24px;background:#e3ecdc;border-radius:12px}.score strong{font-size:3rem;line-height:1.1;display:block}.score span{display:block}.gallery{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:28px 0}figure{margin:0}figure img{width:100%;height:auto;border:1px solid #cdd3ca;border-radius:8px}figcaption{font-size:.85rem;color:#58685e;padding:8px 0}.phones{display:flex;gap:24px;align-items:start;flex-wrap:wrap}.phones figure{width:240px}.phones img{width:100%}.stamp{color:#58685e;font-size:.9rem}article>h1{font-size:1.7rem;border-top:1px solid #cdd3ca;padding-top:35px;margin-top:55px}@media(max-width:600px){body{padding:24px 16px 60px}.gallery{grid-template-columns:1fr}.scores{gap:10px}.score{padding:18px}th,td{padding:8px 10px}.phones figure{width:min(100%,320px)}}"""
prefix="""<header><p class="stamp">Independent review · 5 December 2026 · Atlas 23 / Kanso 22</p><h1>Daily adoption is earned.<br>The remaining cost is in repeated use.</h1><p class="lead">Both products preserve real authored work across interruption and native file round trips. Long-content hierarchy and several small interaction costs keep them below the predeclared world-class threshold.</p><div class="scores"><section class="score"><span>Training Atlas</span><strong>92 / 100</strong><span>Daily adoption: Yes<br>World-class: No</span></section><section class="score"><span>Kanso</span><strong>91 / 100</strong><span>Daily adoption: Yes<br>World-class: No</span></section></div><nav><a href="preflight.md">Pre-exposure rubric</a><a href="first-look-seal.md">First-look seal</a><a href="phase1-seal.md">Sealed scores</a><a href="report.md">Full Markdown report</a><a href="public-manifest.json">Public manifest</a></nav></header><section class="gallery"><figure><a href="atlas-first-home-desktop-settled.png"><img src="atlas-first-home-desktop-settled.png" alt="Atlas settled desktop dashboard with active workout first"></a><figcaption>Atlas: strong active-workout hierarchy at the first settled desktop look.</figcaption></figure><figure><a href="kanso-first-desktop.png"><img src="kanso-first-desktop.png" alt="Kanso initial desktop note workspace"></a><figcaption>Kanso: quiet, dense note workspace at first look.</figcaption></figure></section><section class="phones"><figure><a href="kanso-note-320x568.png"><img src="kanso-note-320x568.png" alt="Long original Kanso title at ordinary 320 by 568 viewport"></a><figcaption>Original 110-character title at 320×568, ordinary text size.</figcaption></figure><figure><a href="kanso-note-390x420-font2-final.png"><img src="kanso-note-390x420-font2-final.png" alt="Same complete title at 390 by 420 with every element at twice original font and line height"></a><figcaption>390×420, each HTMLElement at true 2× text. The editor remains reachable by scrolling.</figcaption></figure><figure><a href="kanso-canvas-touch-390x420-font2-after.png"><img src="kanso-canvas-touch-390x420-font2-after.png" alt="Canvas after an actual two-finger pinch gesture at 2x text"></a><figcaption>Actual mobile canvas pinch changed the scene zoom; browser page scale remained 1.</figcaption></figure></section>"""
body=markdown.markdown((D/"report.md").read_text(),extensions=["tables","fenced_code"])
(D/"index.html").write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Daily cold review 23 — Atlas and Kanso</title><style>'+css+'</style>'+prefix+'<article>'+body+'</article></html>')
# The original attempt sheets remain untouched. Current sheets use settled / final screenshots.
for product in ["atlas","kanso-note"]:
 panels=[]
 for w,h in viewports:
  left=D/(f"atlas-edit-{w}x{h}-settled.png" if product=="atlas" else f"kanso-note-{w}x{h}.png")
  right=D/(f"atlas-edit-{w}x{h}-font2.png" if product=="atlas" else f"kanso-note-{w}x{h}-font2-final.png")
  imgs=[]
  for src in [left,right]:
   im=Image.open(src).convert("RGB");im.thumbnail((470,500));imgs.append(im)
  height=max(i.height for i in imgs)+42
  panel=Image.new("RGB",(1000,height),"#f4f4ef");draw=ImageDraw.Draw(panel);draw.text((15,12),f"{w} x {h}   original / individual 2x",fill="#17211a")
  for i,im in enumerate(imgs):panel.paste(im,(15+i*500,38))
  panels.append(panel)
 sheet=Image.new("RGB",(1000,sum(x.height for x in panels)),"white");y=0
 for panel in panels:sheet.paste(panel,(0,y));y+=panel.height
 sheet.save(D/(product+"-final-viewport-sheet.jpg"),quality=83)
def final_manifest():
 paths=sorted(str(f.relative_to(ROOT)) for base in [D,E] for f in base.rglob("*") if f.is_file() and "private" not in f.relative_to(base).parts)
 for target in [D/"public-manifest.json",E/"public-manifest.json"]:
  rel=str(target.relative_to(ROOT))
  if rel not in paths:paths.append(rel)
 paths.sort()
 manifest={"review":"daily-cold-23","status":"completed","scores":{"atlas":92,"kanso":91},"daily_adoption":{"atlas":True,"kanso":True},"world_class":{"atlas":False,"kanso":False},"paths":paths,"excluded":"private subtree, fixture databases, browser profiles, credentials","task_id":"d6f5e2c4ccf044e7a351909c39dc4ee2","process_id":"125e4f28ddb44547ad74bf427148a822"}
 for target in [D/"public-manifest.json",E/"public-manifest.json"]:target.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
 return len(paths)
original_shutdown=shutdown
def shutdown():
 stopped=original_shutdown()
 for name in ["cleanup.json","actions.jsonl"]:shutil.copy2(E/name,D/"files"/name)
 count=final_manifest()
 print(json.dumps({"final_public_manifest_files":count,"index":"docs/reviews/v08/daily-cold-23/index.html","cleanup":json.loads((E/"cleanup.json").read_text())}),flush=True)
 return stopped
print({"report_generated":True,"manifest_files_pre_shutdown":final_manifest()})
