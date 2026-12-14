from pathlib import Path
from datetime import datetime,timezone
import json,xml.etree.ElementTree as ET,math,gi,cairo
gi.require_version("Rsvg","2.0")
from gi.repository import Rsvg
base=Path(__file__).resolve().parent;review=base/"review/comparisonDirect";renders=base/"renders";renders.mkdir(exist_ok=False)
ns="{http://www.w3.org/2000/svg}";rows=[]
for trace in sorted(review.glob("*/*/trace.json")):
 d=json.loads(trace.read_text());assert d.get("done") and not d.get("abort"),trace
 variant=trace.parent.name;viewport=d["size"];steps={s["label"]:s for s in d["steps"]}
 file=trace.parent/"actual.svg";root=ET.parse(file).getroot();texts={e.get("id",""):"".join(e.itertext()) for e in root.iter(ns+"text")};spans={e.get("id",""):"".join(e.itertext()) for e in root.iter(ns+"tspan")}
 if variant=="v26":
  assert spans["pink"]=="hazy hHill",(file,spans)
  assert steps["雙點"]["t"][1:3]==[21,21]
  assert steps["重開"]["shapes"]["pink"]["txt"]==spans["pink"]
  assert not d["errors"]
 else:
  assert spans["pink"]=="hazy hill" and texts["svg_1"]=="H",(file,texts,spans)
 handle=Rsvg.Handle.new_from_file(str(file));handle.set_dpi(96);ok,w,h=handle.get_intrinsic_size_in_pixels();assert ok
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(w),math.ceil(h));ctx=cairo.Context(surface);rect=Rsvg.Rectangle();rect.x=rect.y=0;rect.width=w;rect.height=h;assert handle.render_document(ctx,rect)
 image=renders/f"{viewport[0]}-{variant}.png";surface.write_to_png(str(image))
 rows.append({"variant":variant,"viewport":viewport,"nativeFile":str(file.relative_to(base)),"expectedSelectedWordReplacement":"hazy H","actualSecondLine":spans["pink"],"separateText":texts.get("svg_1"),"selectionAfterDoubleTap":steps["雙點"]["t"][1:3],"xmlParsed":True,"freshReopen":steps["重開"]["shapes"]["pink"]["txt"],"renderer":"Rsvg/Cairo 96 DPI","render":str(image.relative_to(base)),"browserErrors":d["errors"]})
assert len(rows)==4
result={"version":"v26","observedAt":datetime.now(timezone.utc).isoformat(),"productVerdict":"BLOCKED","nativeDownloads":4,"xmlAndIndependentRendering":"4/4","candidatePhoneFailures":2,"upstreamControls":2,"rows":rows}
(base/"readback.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({k:result[k] for k in ["productVerdict","nativeDownloads","xmlAndIndependentRendering","candidatePhoneFailures","upstreamControls"]}))
