#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,socket,subprocess,traceback,zipfile
from playwright.sync_api import sync_playwright
R=Path("/home/nvidia/ping/productive-ui");E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198";O=E/"candidate-1a-capture-diagnosis"
O.mkdir(exist_ok=False);result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"samples":[]}
def port_open(n):
 with socket.socket()as s:return s.connect_ex(("127.0.0.1",n))==0
def dump(path,value):path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n")
p=sync_playwright().start();context=None
try:
 for port in (24432,24433):assert not port_open(port)
 context=p.chromium.launch_persistent_context(str(W/"candidate-1a-profile"),executable_path="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",headless=True,viewport={"width":1440,"height":1000},args=["--no-sandbox","--disable-dev-shm-usage"])
 page=context.pages[0];result["rawInitialURLs"]=[tab.url for tab in context.pages];assert all(url=="about:blank"for url in result["rawInitialURLs"])
 context.set_offline(True);page.goto("http://127.0.0.1:24432/?note=6a36744b-a7d2-44b8-8cf2-874217c3d207",wait_until="domcontentloaded")
 dialog=page.get_by_role("dialog",name="快速記錄",exact=True)
 try:dialog.wait_for(timeout=2500)
 except Exception:page.get_by_role("button",name="快速記錄",exact=True).first.click();dialog.wait_for()
 with zipfile.ZipFile(E/"fixtures/baseline-native-full.zip")as z:result["originalPendingObject"]=json.loads(z.read("workspace.json"))["captureDrafts"]
 for index,delay in enumerate((0,300,1200,3500)):
  if delay:page.wait_for_timeout(delay)
  sample=page.evaluate("""async()=>{
   const all=await indexedDB.databases();if(!all.some(db=>db.name==='kanso-editor-drafts'))throw new Error('Existing draft DB missing');
   const db=await new Promise((resolve,reject)=>{const q=indexedDB.open('kanso-editor-drafts');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
   let rows;try{rows=await new Promise((resolve,reject)=>{const q=db.transaction('drafts').objectStore('drafts').getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}finally{db.close()}
   const serialize=v=>v instanceof ArrayBuffer?{arrayBufferBytes:[...new Uint8Array(v)]}:ArrayBuffer.isView(v)?{viewBytes:[...new Uint8Array(v.buffer,v.byteOffset,v.byteLength)]}:Array.isArray(v)?v.map(serialize):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,serialize(x)])):v;
   const dialog=document.querySelector('dialog.capture-modal[open]'),field=dialog?.querySelector('textarea');
   return {at:new Date().toISOString(),online:navigator.onLine,dialogHTML:dialog?.outerHTML,text:field?.value,files:[...dialog.querySelectorAll('.capture-files li')].map(el=>el.innerText),
    localOwners:Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('kanso:draft-owner:'))),
    sessionDrafts:Object.fromEntries(Object.entries(sessionStorage).filter(([k])=>k.includes('draft')||k.includes('capture'))),
    durableCaptureRows:rows.filter(row=>row.key?.startsWith('quick-capture:')||row.prefix?.startsWith('kanso:quick-capture')).map(serialize),
    locks:navigator.locks?await navigator.locks.query():null};
  }""")
  result["samples"].append(sample);dump(O/f"sample-{index}.json",sample)
  page.screenshot(path=str(O/f"sample-{index}.png"))
 raw=result["samples"][-1]["durableCaptureRows"]
 for row in raw:
  for index,file in enumerate(row.get("files",[])):
   data=bytes(file["bytes"]["arrayBufferBytes"]);target=O/(str(index)+"-"+file["name"]);target.write_bytes(data)
   file["originalBytesExact"]=data==(E/"fixtures"/file["name"]).read_bytes()
 result["finalDurableCaptureRowsWithOriginalComparison"]=raw
 result["complete"]=True
except Exception:
 result["failure"]=traceback.format_exc();raise
finally:
 if context:context.close()
 p.stop();result["ownedChromeClosed"]=True;result["ownedPortsClosed"]={str(n):not port_open(n)for n in (24432,24433)}
 result["dfAfter"]=subprocess.check_output(["df","-P","/"],text=True)
 dump(O/"verification.json",result)
 print(json.dumps({"complete":result["complete"],"sampleCount":len(result["samples"]),"finalText":result["samples"][-1].get("text")if result["samples"]else None,"output":str(O)},ensure_ascii=False))
