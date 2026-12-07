#!/usr/bin/env python3
import json, socket, traceback, zipfile
from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
R=Path("/home/nvidia/ping/productive-ui"); E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198";O=E/"baseline-focused-continuation";O.mkdir()
prior=json.loads((E/"baseline-native-qualified/verification.json").read_text());assert prior["complete"]
URL="http://127.0.0.1:24430";CHROME="/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
out={"at":datetime.now(timezone.utc).isoformat(),"priorRun":str((E/"baseline-native-qualified/verification.json").relative_to(R)),"complete":False,"screens":[]}
def write(): (O/"verification.json").write_text(json.dumps(out,ensure_ascii=False,indent=2)+"\n")
def snap(page,name):
 page.screenshot(path=str(O/(name+".png")));(O/(name+".txt")).write_text(page.locator("body").inner_text());out["screens"].append(name+".png");write()
def state(page):
 return page.locator(".save-status").evaluate_all("(els)=>els.map(e=>({text:e.innerText,state:e.dataset.state,local:e.dataset.localState,sync:e.dataset.syncState}))")
def port(n):
 with socket.socket() as s:return s.connect_ex(("127.0.0.1",n))==0
assert not port(24430) and not port(24431)
p=sync_playwright().start();ctx=None
try:
 ctx=p.chromium.launch_persistent_context(str(W/"baseline-qualified-profile"),executable_path=CHROME,headless=True,viewport={"width":1440,"height":1000},accept_downloads=True,args=["--no-sandbox","--disable-dev-shm-usage"])
 ctx.set_default_timeout(20000);page=ctx.pages[0];page.goto("about:blank");ctx.set_offline(True)
 out["offlineBeforeFirstNavigation"]=True;out["serverOff"]=True
 page.goto(URL+"/?note=6a36744b-a7d2-44b8-8cf2-874217c3d207",wait_until="domcontentloaded")
 title=page.get_by_role("textbox",name="筆記標題",exact=True);title.wait_for()
 old=title.input_value();new="第一次訪談：物件與記憶｜離線補記"
 title.click();title.press("Control+a");page.keyboard.insert_text(new);title.press("Tab");page.keyboard.press("Control+s");page.wait_for_timeout(800)
 out["offlineTitle"]={"before":old,"after":new,"beforeReloadStatus":state(page)}
 page.reload(wait_until="domcontentloaded");title.wait_for();page.wait_for_timeout(900)
 assert title.input_value()==new
 out["offlineTitle"].update({"afterReload":title.input_value(),"afterReloadStatus":state(page)})
 snap(page,"001-offline-title-save-reload")
 page.goto(prior["findings"]["emptyTarget"]["url"],wait_until="domcontentloaded")
 body=page.get_by_role("textbox",name="筆記內容",exact=True);body.wait_for()
 body.click();body.press("Control+a");page.keyboard.insert_text("這段文字寫完後，我想選取全部再重新起草。");page.wait_for_timeout(800)
 body.press("Control+a");body.press("Backspace");page.wait_for_timeout(500)
 out["clear"]={"html":body.inner_html(),"emptyTargets":body.locator('a[href="/?note="]').count()}
 page.keyboard.press("Control+s");page.wait_for_timeout(700)
 page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(700)
 out["clear"]["afterReload"]={"html":body.inner_html(),"emptyTargets":body.locator('a[href="/?note="]').count()}
 snap(page,"002-native-clear-saved-reloaded")
 body.click();body.press("Control+End");body.press("Enter");page.keyboard.insert_text("重新起草的第一段，應該直接從這句話開始。")
 page.keyboard.press("Control+s");page.wait_for_timeout(700)
 page.reload(wait_until="domcontentloaded");body.wait_for();page.wait_for_timeout(700)
 out["rewrite"]={"text":body.inner_text(),"html":body.inner_html(),"emptyTargets":body.locator('a[href="/?note="]').count()}
 snap(page,"003-native-rewrite-reload")
 page.get_by_role("button",name="設定",exact=True).first.click()
 dlg=page.get_by_role("dialog",name="設定",exact=True)
 with page.expect_download(timeout=60000) as download:dlg.get_by_role("button",name="匯出工作空間",exact=True).click()
 file=O/"004-full-native.zip";download.value.save_as(str(file))
 with zipfile.ZipFile(file) as z:
  manifest=json.loads(z.read("workspace.json"));(O/"004-full-native-workspace.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
 out["export"]={"bytes":file.stat().st_size,"notes":len(manifest["notes"]),"versions":len(manifest["versions"]),"captureDrafts":manifest["captureDrafts"]}
 out["complete"]=True
except Exception:
 out["failure"]=traceback.format_exc()
 if ctx:
  try:snap(page,"failure")
  except Exception:pass
 raise
finally:
 if ctx:ctx.close()
 p.stop();out["ownedChromeClosed"]=True;out["ownedPortsClosed"]={str(n):not port(n) for n in (24430,24431)};out["shared19544Alive"]=port(19544);write()
 print(json.dumps({"complete":out["complete"],"output":str(O),"failure":out.get("failure")},ensure_ascii=False))
