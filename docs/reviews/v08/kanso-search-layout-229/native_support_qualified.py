"""Normal-UI helpers for Kanso 229. Imported only by native-replay-final.py."""
import asyncio
import json
import os
from pathlib import Path
import socket
import subprocess
import time
import zipfile

ROOT = Path("/home/nvidia/ping/productive-ui")
NODE = "/home/nvidia/.nvm/versions/node/v24.15.0/bin/node"
CHROME = "/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
SERVER = ROOT / ".artifacts/kanso-evolution-212/server.mjs"
FIXTURE = ROOT / "evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip"
RIVER = "248070a7-c870-4b91-ae22-f84eb4868485"
COURSE = "1833b959-9edf-4354-8726-0075c5179b47"
BLANK = "e45491a0-49e3-4943-8ce7-4ed91cdae0a9"
ALIAS = "春季修繕課程｜工作方案"
COURSE_TITLE = "春季修繕課程｜六月工作方案"
RIVER_TITLE = "河岸修繕工作坊｜十二月計畫"

def save_json(path, value):
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def listening(port):
    with socket.socket() as sock:
        sock.settimeout(0.2)
        return sock.connect_ex(("127.0.0.1", port)) == 0

class OwnServer:
    def __init__(self, dist, work, port, preview_port, evidence):
        if port == preview_port or listening(port) or listening(preview_port):
            raise RuntimeError("Requested proof ports must both be free and distinct.")
        self.port, self.preview_port = port, preview_port
        self.log = (evidence / "server.log").open("w", encoding="utf-8")
        data = work / "data"
        data.mkdir()
        env = os.environ.copy()
        env.update(DATA_DIR=str(data), PORT=str(port), PREVIEW_PORT=str(preview_port), KANSO_DIST_DIR=str(dist))
        self.process = subprocess.Popen([NODE, str(SERVER)], cwd=ROOT, env=env, stdin=subprocess.PIPE,
                                        stdout=self.log, stderr=subprocess.STDOUT, text=True)
        self.closed = False

    async def ready(self):
        deadline = time.monotonic() + 35
        while time.monotonic() < deadline:
            if self.process.poll() is not None:
                raise RuntimeError("Owned server exited before ready; see server.log.")
            if listening(self.port) and listening(self.preview_port):
                return
            await asyncio.sleep(0.1)
        raise TimeoutError("Owned server did not open both requested ports.")

    async def close(self):
        if self.closed:
            return
        if self.process.poll() is None:
            self.process.stdin.write("close\n")
            self.process.stdin.flush()
            try:
                await asyncio.wait_for(asyncio.to_thread(self.process.wait), 30)
            except asyncio.TimeoutError:
                self.process.terminate()
                await asyncio.wait_for(asyncio.to_thread(self.process.wait), 10)
                raise RuntimeError("Owned server required termination instead of normal close.")
        self.log.close()
        self.closed = True
        if self.process.returncode != 0:
            raise RuntimeError("Owned server exited with " + str(self.process.returncode))
        if listening(self.port) or listening(self.preview_port):
            raise RuntimeError("A proof port remained open after the owned server closed.")

async def launch(pw, profile, offline=False):
    context = await pw.chromium.launch_persistent_context(
        str(profile), executable_path=CHROME, headless=True, offline=offline,
        viewport={"width": 1440, "height": 1000}, locale="zh-TW",
        accept_downloads=True, args=["--no-sandbox", "--disable-dev-shm-usage"],
    )
    context.set_default_timeout(20000)
    return context

async def import_native(page, base):
    await page.goto(base, wait_until="domcontentloaded")
    await page.get_by_role("button", name="開始書寫", exact=True).wait_for(state="visible")
    await page.locator("#workspace-import-files").set_input_files(str(FIXTURE))
    await page.locator("textarea.document-title").wait_for(state="visible", timeout=60000)
    await page.get_by_role("button", name="已同步", exact=True).wait_for(state="visible", timeout=30000)
    await page.wait_for_function("() => Boolean(navigator.serviceWorker.controller)", timeout=30000)

async def home(page):
    await page.locator(".brand-home").click()
    await page.locator("[data-desk-note]").first.wait_for(state="visible")

async def open_note(page, note_id, title):
    await home(page)
    await page.locator('[data-desk-note="' + note_id + '"]').click()
    await page.wait_for_function(
        "(title) => document.querySelector('textarea.document-title')?.value === title", arg=title)
    await page.locator(".bn-editor[contenteditable='true']").wait_for(state="visible")

async def settings(page):
    await page.get_by_role("button", name="設定", exact=True).click()
    await page.locator(".settings-modal").wait_for(state="visible")

async def export_native(page, destination):
    await settings(page)
    async with page.expect_download(timeout=60000) as download_info:
        await page.get_by_role("button", name="匯出工作空間", exact=True).click()
    download = await download_info.value
    await download.save_as(str(destination))
    await page.keyboard.press("Escape")
    return archive(destination)

def archive(path):
    with zipfile.ZipFile(path) as z:
        manifest = json.loads(z.read("workspace.json"))
        members = {name: z.read(name) for name in z.namelist() if name != "workspace.json" and not name.endswith("/")}
    return manifest, members

def native_comparison(expected, actual, edited_note=None):
    before, before_members = expected
    after, after_members = actual
    before_notes = {note["id"]: note for note in before["notes"]}
    after_notes = {note["id"]: note for note in after["notes"]}
    aliases = lambda value: sorted((item["note_id"], item["title"]) for item in value.get("aliases", []))
    destinations = {item["id"]:item for item in after["attachments"]}
    paths = {item["path"]:destinations[item["id"]]["path"] for item in before["attachments"] if item["id"] in destinations}
    mapping = {"attachments/"+old:"attachments/"+new for old,new in paths.items()}
    original_files = []
    for item in before["attachments"]:
        target = destinations.get(item["id"])
        first = before_members.get("attachments/"+item["path"])
        last = after_members.get("attachments/"+target["path"]) if target else None
        original_files.append({"kind":"attachment","id":item["id"],"name":item["name"],"beforeBytes":len(first) if first is not None else None,"afterBytes":len(last) if last is not None else None,"directBytesEqual":first is not None and first==last})
    for capture in before.get("captureDrafts",[]):
        target=next((item for item in after.get("captureDrafts",[]) if item["key"]==capture["key"]),None)
        for i,item in enumerate(capture.get("files",[])):
            target_file=target["files"][i] if target and i<len(target.get("files",[])) else None
            first=before_members.get(item["path"])
            last=after_members.get(target_file["path"]) if target_file else None
            original_files.append({"kind":"capture","key":capture["key"],"index":i,"beforeBytes":len(first) if first is not None else None,"afterBytes":len(last) if last is not None else None,"directBytesEqual":first is not None and first==last})
    members=[]
    for name,first in before_members.items():
        target=mapping.get(name,name)
        last=after_members.get(target)
        expected_bytes=first
        if name.startswith("notes/") and name.endswith(".md"):
            for old,new in paths.items():
                expected_bytes=expected_bytes.replace(old.encode(),new.encode())
        edited_state=bool(edited_note and name=="documents/"+edited_note+".bin")
        content_exact=bool(edited_state and last is not None and before_notes.get(edited_note,{}).get("content")==after_notes.get(edited_note,{}).get("content"))
        members.append({"before":name,"after":target,"beforeBytes":len(first),"afterBytes":len(last) if last is not None else None,"directBytesEqual":first==last,"knownPhysicalPathsEqual":expected_bytes==last,"editedDocumentState":edited_state,"editedDocumentContentExact":content_exact})
    expected_names={mapping.get(name,name) for name in before_members}
    return {
        "note_ids_equal":set(before_notes)==set(after_notes),
        "note_titles_equal":all(after_notes.get(key,{}).get("title")==value.get("title") for key,value in before_notes.items()),
        "note_content_equal":all(after_notes.get(key,{}).get("content")==value.get("content") for key,value in before_notes.items()),
        "aliases_equal":aliases(before)==aliases(after),"alias_count":len(after.get("aliases",[])),
        "original_member_names_equal":expected_names==set(after_members),
        "original_file_bytes_equal":len(original_files)==11 and all(row["directBytesEqual"] for row in original_files),
        "native_member_values_expected":all(row["directBytesEqual"] or row["knownPhysicalPathsEqual"] or row["editedDocumentContentExact"] for row in members),
        "missing":sorted(expected_names-set(after_members)),"additional":sorted(set(after_members)-expected_names),
        "original_files":original_files,"members":members,"note_count":len(after_notes),
    }

async def palette(page, query, evidence, name):
    await page.keyboard.press("Control+k")
    box = page.get_by_role("combobox", name="搜尋與指令", exact=True)
    await box.fill(query)
    await page.locator(".command-results[aria-busy='false']").wait_for(state="visible")
    rows = page.locator(".command-row[data-result-kind='note']")
    titles = await rows.evaluate_all("(nodes) => nodes.map(node => node.getAttribute('title'))")
    await page.screenshot(path=str(evidence / (name + ".png")))
    return titles

async def open_palette_course(page, titles):
    if COURSE_TITLE not in titles:
        await page.keyboard.press("Escape")
        return False
    await page.locator('.command-row[data-result-kind="note"][title="' + COURSE_TITLE + '"]').click()
    await page.wait_for_function("(title) => document.querySelector('textarea.document-title')?.value === title", arg=COURSE_TITLE)
    await page.locator(".bn-editor[contenteditable='true']").wait_for(state="visible")
    return True

async def set_reading_font(page, size):
    await settings(page)
    slider = page.get_by_role("slider", name="閱讀字級", exact=True)
    await slider.focus()
    await slider.press("Home")
    for _ in range(size - 14):
        await slider.press("ArrowRight")
    actual = await slider.input_value()
    if actual != str(size):
        raise RuntimeError("Reading size control did not reach " + str(size))
    await page.keyboard.press("Escape")
    await page.wait_for_function("(size) => [...document.querySelectorAll('.bn-block-content[data-content-type=paragraph] > .bn-inline-content')].some(node => node.textContent.trim() && getComputedStyle(node).fontSize === size + 'px')", arg=size, timeout=5000)

async def layout(page):
    return await page.evaluate("""() => {
      const rect = node => { const r=node.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; };
      const nodes = [...document.querySelectorAll('.bn-editor [data-id]')].filter(node => node.querySelector(':scope > .bn-block-content'));
      return {
        viewport:{width:innerWidth,height:innerHeight}, scrollWidth:document.documentElement.scrollWidth,
        title:document.querySelector('textarea.document-title')?.value,
        editorText:document.querySelector('.bn-editor[contenteditable=true]')?.innerText || '',
        blocks:nodes.map(node => {
          const content=node.querySelector(':scope > .bn-block-content'), p=content.querySelector('.bn-inline-content');
          const style=p ? getComputedStyle(p) : null;
          return {id:node.getAttribute('data-id'),text:p?.textContent || content.textContent || '',
            rect:rect(content),fontSize:style?.fontSize,lineHeight:style?.lineHeight,
            empty:Boolean(p && !p.textContent && p.querySelector(':scope > br.ProseMirror-trailingBreak:only-child'))};
        })
      };
    }""")

async def blank_typing_round_trip(page):
    selector = '[data-id="' + BLANK + '"] .bn-inline-content'
    paragraph = page.locator(selector).last
    await paragraph.click()
    await page.keyboard.insert_text("段距驗證文字")
    await page.wait_for_function("(selector) => [...document.querySelectorAll(selector)].some(p => p.textContent === '段距驗證文字')", arg=selector)
    await page.keyboard.press("Control+z")
    await page.wait_for_function("(selector) => [...document.querySelectorAll(selector)].some(p => !p.textContent)", arg=selector)
    await page.keyboard.press("Control+Shift+z")
    await page.wait_for_function("(selector) => [...document.querySelectorAll(selector)].some(p => p.textContent === '段距驗證文字')", arg=selector)
    await page.keyboard.press("Control+z")
    await page.wait_for_function("(selector) => [...document.querySelectorAll(selector)].some(p => !p.textContent)", arg=selector)
    await page.get_by_role("button", name="已同步", exact=True).wait_for(state="visible", timeout=30000)
    await page.reload(wait_until="domcontentloaded")
    await page.locator(".bn-editor[contenteditable='true']").wait_for(state="visible")
    await page.wait_for_function("(selector) => [...document.querySelectorAll(selector)].some(p => !p.textContent)", arg=selector)

async def download_workspace(page, evidence):
    await settings(page)
    await page.get_by_role("button", name="離線下載", exact=True).click()
    await page.get_by_role("combobox", name="離線下載範圍", exact=True).select_option("workspace")
    await page.get_by_role("button", name="下載", exact=True).click()
    pack = page.locator(".offline-pack").filter(has_text="完整工作區")
    await pack.get_by_text("已下載", exact=False).wait_for(state="visible", timeout=60000)
    status = await pack.inner_text()
    await page.screenshot(path=str(evidence / "workspace-ready.png"))
    await page.keyboard.press("Escape")
    return status
