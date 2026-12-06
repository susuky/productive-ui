from concurrent.futures import ThreadPoolExecutor
catalog=json.loads((candidate/"data/design-catalog.json").read_text())
frameworks=json.loads((candidate/"data/apple-frameworks.json").read_text())
urls=set()
for entry in catalog["entries"]:
 urls.update(entry.get("sources",[]))
for route in frameworks.values():
 urls.update(route["sources"])
urls.update(["https://code.claude.com/docs/en/hooks","https://www.metmuseum.org/hubs/open-access","https://mermaid.js.org/syntax/sequenceDiagram.html","https://plantuml.com/sequence-diagram"])
def inspect_url(url):
 record={"url":url,"read_at":dt.datetime.now(dt.timezone.utc).isoformat()}
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"ProductiveUI-source-review/1.0"}),timeout=30) as response:
   body=response.read().decode(errors="replace")
   record.update(status=response.status,resolved_url=response.url,bytes=len(body.encode()))
  title=re.search(r"<title[^>]*>(.*?)</title>",body,re.S|re.I)
  record["title"]=title.group(1).strip() if title else None
 except Exception as error: record["error"]=str(error)
 return record
with ThreadPoolExecutor(max_workers=6) as pool: readings=list(pool.map(inspect_url,sorted(urls)))
save_json(evidence/"primary-source-reads.json",readings)
print("Primary URLs",len(readings),"success",sum(r.get("status")==200 for r in readings))
print("SOURCE FAILURES",json.dumps([r for r in readings if r.get("status")!=200],indent=2))
