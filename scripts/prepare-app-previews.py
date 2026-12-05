"""Prepare stable public URLs for a completed ordinary-request refinement."""
from pathlib import Path
from datetime import datetime, timezone
import html, json, re, shutil, sys

ROOT=Path(__file__).resolve().parents[1]
version=sys.argv[1]
if not re.fullmatch(r"refinement-\d+",version):
    raise SystemExit("Pass a completed refinement directory, for example refinement-4.")
site="https://susuky.github.io/productive-ui"
entries=[
 {"folder":"new-product","slug":"coffee-notes","capture":"coffee","lang":"zh-Hant",
  "title":"回甘 Coffee Notes — Productive UI",
  "description":"記下咖啡豆、風味、評分與沖煮配方，找回值得再喝的一杯。可搜尋、續寫草稿、照配方重沖，並實際匯入或匯出自己的筆記。",
  "fallback":"回甘保存咖啡豆、品飲筆記與可重複的沖煮配方。開啟 JavaScript 後可搜尋、編輯及匯入匯出自己的紀錄。"},
 {"folder":"existing-product","slug":"release-queue","capture":"queue","lang":"en",
  "title":"Release Queue — Productive UI",
  "description":"An interactive release queue: find blocked work, assign owners, archive and undo, keep drafts, and export the current results or the original all-record CSV.",
  "fallback":"Release Queue organizes releases by status and owner. Enable JavaScript to filter, assign, archive, undo and export the queue."},
 {"folder":"continuation","slug":"mend","capture":"mend","lang":"en",
  "title":"MEND Repair Café Planner — Productive UI",
  "description":"Plan a six-session repair café, resolve volunteer overlaps, arrange cover, retain handover notes, and export a printable schedule.",
  "fallback":"MEND plans repair sessions and volunteer coverage. Enable JavaScript to resolve overlaps, write handover notes and export your schedule."}
]
observations=[]
for item in entries:
    source=ROOT/"docs/studies/current-input"/item["folder"]/version/"app"
    destination=ROOT/"docs/apps"/item["slug"]
    assert source.is_dir(),source
    image=f"/reviews/v08/release-checks/{version}/current-entries/{item['capture']}-1440.png"
    assert (ROOT/"docs"/image.lstrip("/")).is_file(),image
    url=site+"/apps/"+item["slug"]+"/"
    document=(source/"index.html").read_text()
    head_end=document.index("</head>")
    head=document[:head_end]
    head=re.sub(r"<title>.*?</title>","<title>"+html.escape(item["title"])+"</title>",head,flags=re.S)
    head=re.sub(r"""<meta\b[^>]*(?:name=["'](?:description|robots|twitter:[^"']*)["']|property=["']og:[^"']*["'])[^>]*>""","",head,flags=re.I)
    head=re.sub(r"""<link\b[^>]*rel=["']canonical["'][^>]*>""","",head,flags=re.I)
    head=re.sub(r"""<script\b[^>]*type=["']application/ld\+json["'][^>]*>.*?</script>""","",head,flags=re.I|re.S)
    esc=lambda s:html.escape(s,quote=True)
    metadata=[
      f'<meta name="description" content="{esc(item["description"])}">',
      f'<link rel="canonical" href="{url}">',
      '<meta name="robots" content="index,follow,max-image-preview:large">',
      '<meta property="og:type" content="website">',
      '<meta property="og:site_name" content="Productive UI">',
      f'<meta property="og:title" content="{esc(item["title"])}">',
      f'<meta property="og:description" content="{esc(item["description"])}">',
      f'<meta property="og:url" content="{url}">',
      f'<meta property="og:image" content="{site+image}">',
      f'<meta property="og:image:alt" content="{esc(item["title"])} working interface">',
      '<meta name="twitter:card" content="summary_large_image">',
      f'<meta name="twitter:title" content="{esc(item["title"])}">',
      f'<meta name="twitter:description" content="{esc(item["description"])}">',
      f'<meta name="twitter:image" content="{site+image}">',
      '<script type="application/ld+json">'+json.dumps({"@context":"https://schema.org","@type":"WebPage","@id":url+"#page","name":item["title"],"description":item["description"],"url":url,"inLanguage":item["lang"],"about":{"@id":site+"/#software","@type":"SoftwareSourceCode","name":"Productive UI","url":site+"/"}},ensure_ascii=False)+'</script>'
    ]
    document=head.rstrip()+"\n\n"+"\n".join(metadata)+"\n"+document[head_end:]
    # The versioned artifact receives publishing metadata only; its normal UI stays intact.
    (source/"index.html").write_text(document)
    shutil.copytree(source,destination,dirs_exist_ok=True)
    public=document.replace("</body>",'<noscript><p>'+esc(item["fallback"])+' <a href="../../studies/current-input/">Read the original request and worked example.</a></p></noscript>\n</body>')
    (destination/"index.html").write_text(public)
    observations.append({"source":str(source.relative_to(ROOT)),"destination":str(destination.relative_to(ROOT)),"canonical":url,"socialImage":site+image,"sourceChange":"Publishing head metadata only; app behavior is the frozen completed refinement."})
out=ROOT/"docs/apps"
(out/"publication.json").write_text(json.dumps({"preparedAt":datetime.now(timezone.utc).isoformat(),"version":version,"entries":observations},ensure_ascii=False,indent=2)+"\n")
(out/"README.md").write_text("# Current working examples\n\nThese stable public URLs serve the completed "+version+" apps. Original requests, earlier deliveries and refinements remain under the current-input study. The preparation step adds publication metadata; interactive behavior is copied from the completed source.\n\n"+"\n".join("- ["+e["canonical"].split("/apps/")[1].strip("/")+"]("+e["canonical"]+"): "+e["source"]+"." for e in observations)+"\n\nRebuild after completing a later refinement with python3 scripts/prepare-app-previews.py refinement-N. The matching current-entry images must already exist.\n")
print(json.dumps({"prepared":observations},ensure_ascii=False))
