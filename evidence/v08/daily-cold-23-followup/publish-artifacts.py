import html, markdown
for product,version in [("atlas",24),("kanso",23)]:
 folder=ROOT/f"docs/cases/products/{product}/v08/iteration-{version}"
 meta=freeze["products"][product]
 package=json.loads(((ATLAS_SRC if product=="atlas" else KANSO_SRC)/"package.json").read_text())
 release={"product":product,"iteration":version,"status":"frozen-candidate","frozenAt":freeze["time"],"frontend":meta["frontend"],"source":meta["source"],"baseline":meta["baseline"],"patch":str(Path(meta["patch"]).relative_to(ROOT)),"changedFiles":[x["path"] for x in meta["files"]],"build":{"command":"npm run build -- --outDir "+meta["frontend"],"packageScript":package["scripts"]["build"],"exitCode":0},"typecheck":{"command":"npm run typecheck","expanded":"tsc --noEmit","config":str(ATLAS_SRC/"tsconfig.json"),"exitCode":0} if product=="atlas" else {"includedInBuild":True,"exitCode":0},"readOnlyApplyCheckAtFreeze":meta["readOnlyApplyCheck"],"report":"docs/reviews/v08/daily-cold-23-followup/index.html","publicManifest":"docs/reviews/v08/daily-cold-23-followup/public-manifest.json","validation":"evidence/v08/daily-cold-23-followup/final-atlas-home-validation.json" if product=="atlas" else "evidence/v08/daily-cold-23-followup/final-kanso-focused-validation.json","taskId":freeze["taskId"],"workerProcessId":freeze["workerProcessId"],"actualSourceIntegrationOwner":"root"}
 (folder/"release.json").write_text(json.dumps(release,ensure_ascii=False,indent=2)+"\n")
 (folder/"implementation.md").write_text(f"# {product.title()} {version}\n\nFrozen source and frontend details are in [release.json](release.json). The complete change record, original failures, native files, screenshots and narrow patch are in [the builder follow-up](/reviews/v08/daily-cold-23-followup/).\n\nUse [fixture-setup.md](fixture-setup.md) for an isolated synthetic fixture.\n")
integration="# Narrow integration handoff\n\nBoth patches passed read-only git apply --check against the actual repositories at freeze. Root owns application to actual source and deployment. Preserve all existing application additions and apply these hunks only.\n\n"
for product,meta in freeze["products"].items():
 integration+=f"## {product.title()}\n\n- Actual repository: {meta['actualReadOnly']}\n- Preserved baseline: {meta['baseline']}\n- Candidate source: {meta['source']}\n- Frozen frontend: {meta['frontend']}\n- [Narrow patch](files/patches/{product}.patch)\n\n"
 integration+="| File | Actual source matched baseline at freeze |\n|---|---|\n"
 for item in meta["files"]:integration+=f"| {item['path']} | {item['currentActualMatchesBaseline']} |\n"
 integration+="\n"
integration+="## Merge details\n\nKanso baseline includes the current expense, backup and workspace work. The patch changes the existing text selection handler and CSS; it preserves the surrounding current source. Atlas keeps its existing sync state and accessible full status while shortening the visible badge. Recovery uses the model’s dated previous score only when today is pending; its link uses that same previous date. The compact workout grid rule is scoped to desktop empty-preview short-title cards.\n\nThe native file/canvas and five-viewport behavior checks preceded the last small navigation/home refinements. The affected surfaces were then rechecked on the frozen outputs. No new score was assigned.\n"
(D/"integration.md").write_text(integration)
(E/"README.md").write_text("# Daily cold 23 builder evidence\n\nSee docs/reviews/v08/daily-cold-23-followup/report.md for the results. Source snapshots are limited to the 13 changed files. Original failed build, fixture, measurement and CSS attempts remain. Private synthetic databases, browser profiles and credentials are excluded from the public manifest.\n")
style="body{max-width:1160px;margin:32px auto;padding:0 20px;color:#17211d;background:#fbfcfa;font:16px/1.65 system-ui,sans-serif}h1,h2,h3{line-height:1.25}h1{font-size:32px}h2{margin-top:2.2em}a{color:#205d4d}code{font-size:.88em;overflow-wrap:anywhere}table{border-collapse:collapse;display:block;max-width:100%;overflow:auto}th,td{border:1px solid #cbd5ce;padding:9px 12px;text-align:left;vertical-align:top}img{display:block;max-width:100%;height:auto}figure{margin:0}figcaption{font-size:14px;color:#4d5b54}section.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;margin:24px 0}.filmstrip{display:flex;gap:14px;overflow:auto;align-items:flex-start;padding:14px 0}.filmstrip a{flex:0 0 auto;max-width:100%}.filmstrip img{max-height:300px;width:auto}.filmstrip figure{max-width:100%}details{margin:14px 0;padding:12px;border:1px solid #cbd5ce}summary{cursor:pointer;font-weight:650}pre{white-space:pre-wrap;overflow-wrap:anywhere}small{font-size:13px}"
images=[
("final-atlas-home-short-1440x900.png","Atlas：一般短標題與具日期的上次恢復讀數"),
("final-atlas-home-long-1440x900.png","Atlas：原始長標題"),
("final-atlas-home-short-390x420.png","Atlas：390×420"),
("frozen-kanso-home-1440x900.png","Kanso：繼續工作與清單"),
("frozen-kanso-note-1440x900.png","Kanso：原始長標題與正文"),
("frozen-kanso-note-390x420-font2.png","Kanso：390×420、每個 HTMLElement 兩倍字級")]
gallery='<section class="gallery">'+''.join(f'<figure><a href="{fn}"><img src="{fn}" alt="{html.escape(label)}" loading="lazy"></a><figcaption>{html.escape(label)}</figcaption></figure>' for fn,label in images)+'</section>'
report_html=markdown.markdown((D/"report.md").read_text(),extensions=["tables","fenced_code"])
(D/"index.html").write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Daily work follow-up — Atlas 24 / Kanso 23</title><style>'+style+'</style><body>'+gallery+report_html+'</body></html>')
atlas_reads=json.loads((E/"atlas-validation-v2.json").read_text())["titleRead"]
kanso_reads=json.loads((E/"title-reading-traces.json").read_text())
title_html='<h1>完整長標題：原生閱讀圖序</h1><p>每張圖皆來自實際文字欄位的原生游標與捲動操作。相鄰位置保留重疊文字；末張走到原始完整標題的末尾。</p><p><a href="index.html">返回報告</a></p>'
for product,traces in [("Atlas",atlas_reads),("Kanso",kanso_reads)]:
 title_html+=f"<h2>{product}</h2>"
 for trace in traces:
  tag=trace["tag"];shots=sorted(D.glob(tag+"-read-*.png"))
  title_html+='<details><summary>'+html.escape(tag)+'</summary><p>'+html.escape(trace["nativeActions"])+'</p>'
  if "observedFont" in trace:title_html+="<p>"+html.escape(json.dumps(trace["observedFont"],ensure_ascii=False))+"</p>"
  title_html+='<div class="filmstrip">'+''.join(f'<a href="{p.name}"><figure><img src="{p.name}" loading="lazy" alt="{html.escape(p.stem)}"><figcaption>{html.escape(p.stem)}</figcaption></figure></a>' for p in shots)+'</div></details>'
(D/"title-reading.html").write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Native full title reading</title><style>'+style+'</style><body>'+title_html+'</body></html>')
case_dirs=[ROOT/"docs/cases/products/atlas/v08/iteration-24",ROOT/"docs/cases/products/kanso/v08/iteration-23"]
def is_public(path):
 rel=path.relative_to(ROOT)
 return "private" not in rel.parts and path.suffix.lower() not in [".sqlite",".db",".sqlite3"] and "__pycache__" not in rel.parts
def mirror_evidence():
 for path in E.rglob("*"):
  if path.is_file() and is_public(path) and path.name!="public-manifest.json":
   dest=D/"files"/path.relative_to(E);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,dest)
def finalize_manifest():
 paths={str(path.relative_to(ROOT)) for folder in [E,D,*case_dirs] for path in folder.rglob("*") if path.is_file() and is_public(path)}
 paths.update(str(path.relative_to(ROOT)) for path in [E/"public-manifest.json",D/"public-manifest.json"])
 data={"scope":"daily-cold-23-followup, Atlas iteration 24, Kanso iteration 23","excludes":["private browser profiles","synthetic databases","credentials"],"files":sorted(paths)}
 output=json.dumps(data,ensure_ascii=False,indent=2)+"\n"
 (E/"public-manifest.json").write_text(output);(D/"public-manifest.json").write_text(output)
 return len(paths)
mirror_evidence();manifest_count=finalize_manifest()
from html.parser import HTMLParser
class LocalLinks(HTMLParser):
 def __init__(self):super().__init__();self.targets=[]
 def handle_starttag(self,tag,attrs):
  for key,value in attrs:
   if key in ["href","src"] and value and not value.startswith(("http:","https:","#","/")):self.targets.append(value)
missing=[]
for document in [D/"index.html",D/"title-reading.html"]:
 links=LocalLinks();links.feed(document.read_text())
 for target in links.targets:
  path=(document.parent/target).resolve()
  if not path.exists() and path.name!="cleanup.json":missing.append(str(path))
assert not missing,missing
_original_shutdown=shutdown
_cleaned=None
def shutdown():
 global _cleaned
 if _cleaned is None:_cleaned=_original_shutdown()
 data=json.loads((E/"cleanup.json").read_text())
 listeners={}
 for port in [6551,6552,6553,6554]:
  with socket.socket() as sock:
   sock.settimeout(.2);listeners[str(port)]=sock.connect_ex(("127.0.0.1",port))==0
 data["listeningAfterShutdown"]=listeners;data["workerProcessId"]="324acebaedb1410ab9a9bb4a05d393e1";data["taskId"]="6e979b27cfd145da9afcf462ac4650bf"
 (E/"cleanup.json").write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
 mirror_evidence();finalize_manifest()
 return _cleaned
print({"publicManifestFilesBeforeCleanup":manifest_count,"localLinksMissing":missing,"releaseMetadata":[str(x/"release.json") for x in case_dirs],"report":str(D/"index.html"),"titleReadingTraces":len(atlas_reads)+len(kanso_reads)})
