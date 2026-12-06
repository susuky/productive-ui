apple=evidence/"apple";apple.mkdir(exist_ok=True)
cases=[
 ("widgets",["widgets","--framework","Flutter"]),
 ("live-activities",["live","activities","--framework","ActivityKit"]),
 ("menus",["menus","--framework","Electron"]),
 ("materials",["materials","--platform","Mac"]),
 ("buttons",["buttons","--framework","React-Native"]),
 ("tables",["tables","--platform","iPad"]),
 ("accessibility",["accessibility","--framework","SwiftUI"])
]
records=[]
for name,query in cases:
 for label,package in [("baseline",work/"original"),("candidate",candidate)]:
  command=[sys.executable,str(package/"scripts/apple-guidance.py"),*query,"--limit","1","--read","--format","json"]
  if label=="candidate":command.append("--article")
  start=time.monotonic();r=subprocess.run(command,capture_output=True,text=True,timeout=45)
  record={"case":name,"package":label,"args":query,"exit":r.returncode,"seconds":round(time.monotonic()-start,3),"stderr":r.stderr}
  try:
   data=json.loads(r.stdout)
   for result in data.get("results",[]):
    source=result.get("source_read",{})
    article=source.pop("article",None)
    if article is not None:
     source["article_received_characters"]=len(article)
     source["article_body_omitted_from_public_evidence"]=True
   record["result"]=data
  except ValueError:record["stdout"]=r.stdout
  records.append(record);print("Apple",name,label,r.returncode,flush=True)
save_json(apple/"lookup-before-after.json",records)
# The metadata-only source record deliberately excludes Apple's complete copyrighted article text.
extra=[]
for url in ["https://docs.avaloniaui.net/docs/app-development/localizing","https://reactnative.dev/docs/turbo-native-modules-introduction","https://react.dev/learn/preserving-and-resetting-state"]:
 extra.append(inspect_url(url))
save_json(evidence/"primary-source-corrections.json",extra)
print("source corrections",extra)
