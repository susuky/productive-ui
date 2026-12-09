"""Operate both Apple lookup versions with complete HTTP/source/output archives."""
import contextlib,importlib.util,io,json,pathlib,sys,time,urllib.request
ROOT=pathlib.Path("/home/nvidia/ping/productive-ui")
D=ROOT/"docs/reviews/v08/skill-refinement-359"
E=ROOT/"evidence/v08/skill-refinement-359/apple-matched-final"
E.mkdir(parents=True,exist_ok=True)
cases=[
 ("multiline-appkit","multiline text editing","macos","appkit",["nstextview","text-views"]),
 ("multiline-uikit","multiline text editing","ios","uikit",["uitextview","text-views"]),
 ("multiline-swiftui","multiline text editing","ipados","swiftui",["swiftui-texteditor","text-views"]),
 ("saved-undo","undo saved changes","macos","appkit",["undo-and-redo"]),
 ("keyboard","keyboard covers the text field","ios","uikit",["keyboard-layout-guide"]),
 ("sidebar-search","search sidebar compact","ipados","swiftui",["search-fields"]),
 ("document-close","save document close window","macos","appkit",["nsdocument","file-management"]),
 ("photo-editing","edit a photo","ios","uikit",["photo-editing"]),
 ("live-activities","live activities","ios","activitykit",["live-activities"]),
 ("multiline-zh","多行文字編輯","macos","appkit",["nstextview","text-views"])
]
opener=urllib.request.urlopen
results=[]
for version in ("before","after"):
 spec=importlib.util.spec_from_file_location("lookup_"+version,D/version/"scripts/apple-guidance.py")
 module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
 for key,query,platform,framework,expected in cases:
  dest=E/version/key;dest.mkdir(parents=True,exist_ok=True)
  http=[]
  class RecordedResponse:
   def __init__(self,response,url):
    self.response=response;self.request_url=url
   def __enter__(self):return self
   def __exit__(self,*args):self.response.close()
   def __getattr__(self,key):return getattr(self.response,key)
   def read(self,*args,**kwargs):
    body=self.response.read(*args,**kwargs)
    name="http-"+str(len(http)+1)
    (dest/(name+".body")).write_bytes(body)
    item={"request_url":self.request_url,"resolved_url":self.response.url,"http_status":self.response.status,"headers":dict(self.response.headers),"body":name+".body","bytes":len(body),"received_at":time.time()}
    (dest/(name+".json")).write_text(json.dumps(item,ensure_ascii=False,indent=2))
    http.append(item);return body
  def recording_open(request,*args,**kwargs):
   return RecordedResponse(opener(request,*args,**kwargs),request.full_url if hasattr(request,"full_url") else request)
  urllib.request.urlopen=recording_open
  argv=[str(D/version/"scripts/apple-guidance.py"),*query.split(),"--platform",platform,"--framework",framework,"--limit","2","--read","--article","--cache-dir",str(dest/"apple-official-cache"),"--format","json"]
  sys.argv=argv
  output=io.StringIO();errors=io.StringIO()
  with contextlib.redirect_stdout(output),contextlib.redirect_stderr(errors):code=module.main()
  urllib.request.urlopen=opener
  (dest/"command.json").write_text(json.dumps(["python3",*argv],ensure_ascii=False,indent=2))
  (dest/"stdout.json").write_text(output.getvalue())
  (dest/"stderr.txt").write_text(errors.getvalue())
  document=json.loads(output.getvalue())
  row={"version":version,"case":key,"query":query,"platform":platform,"framework":framework,"returncode":code,"expected_topics":expected,"result_ids":[x["id"] for x in document["results"]],"expected_topics_present":all(x in [y["id"] for y in document["results"]] for x in expected),"implementation_route":document["implementation_route"],"source_reads":[{"id":x["id"],"source_url":x["source_url"],"read":{k:v for k,v in x.get("source_read",{}).items() if k!="article"}} for x in document["results"]],"complete_output":str(dest/"stdout.json")}
  results.append(row)
  print(json.dumps({k:row[k] for k in ("version","case","returncode","result_ids","expected_topics_present")}),flush=True)
(E/"results.json").write_text(json.dumps(results,ensure_ascii=False,indent=2)+"\n")
assert all(x["returncode"]==0 and x["expected_topics_present"] for x in results if x["version"]=="after")
