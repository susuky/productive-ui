import json,urllib.request,urllib.error,pathlib,datetime
out=pathlib.Path(__file__).resolve().parents[4]/"unused"
ROOT=pathlib.Path("/home/nvidia/ping/productive-ui")
out=ROOT/"evidence/v08/skill-refinement-359/apple-official-http"
out.mkdir(parents=True,exist_ok=True)
paths=["design/human-interface-guidelines/text-views","design/human-interface-guidelines/undo-and-redo","documentation/appkit/nstextview","documentation/uikit/uitextview","documentation/swiftui/texteditor","documentation/foundation/undomanager","documentation/appkit/nstextview/allowsundo","documentation/appkit/nsdocument/undomanager","documentation/swiftui/environmentvalues/undomanager"]
records=[]
for path in paths:
 url="https://developer.apple.com/"+path+".md"
 record={"url":url,"read_at":datetime.datetime.now(datetime.timezone.utc).isoformat()}
 name=path.replace("/","--")
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={"Accept":"text/markdown"}),timeout=25) as response:
   body=response.read()
   record.update(http_status=response.status,resolved_url=response.url,headers=dict(response.headers),body_path=str(out/(name+".md")),bytes=len(body))
   (out/(name+".md")).write_bytes(body)
 except Exception as error:
  record["error"]=str(error)
 (out/(name+".json")).write_text(json.dumps(record,ensure_ascii=False,indent=2))
 records.append(record)
 print(json.dumps(record,ensure_ascii=False),flush=True)
(out/"index.json").write_text(json.dumps(records,ensure_ascii=False,indent=2))
