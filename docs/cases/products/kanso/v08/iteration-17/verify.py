#!/usr/bin/env python3
"""Replay the sticky readability repair against two private Kanso fixtures."""
import argparse
import json
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

NOTE = "v17-style-matrix"
def export_scene(page, target):
    toggle = page.locator('summary[aria-label="白板選單"]')
    if not toggle.evaluate("(e)=>e.parentElement.open"):
        toggle.click()
    submenu = page.locator(".canvas-actions-menu summary").filter(has_text="匯出")
    if not submenu.evaluate("(e)=>e.parentElement.open"):
        submenu.click()
    with page.expect_download(timeout=15000) as event:
        page.locator(".canvas-actions-menu").get_by_role("button", name=re.compile("Excalidraw", re.I)).click()
    event.value.save_as(str(target))
    if toggle.evaluate("(e)=>e.parentElement.open"):
        toggle.click()
    return json.loads(target.read_text())

def verify(before, after, before_url, after_url, destination):
    destination = Path(destination)
    destination.mkdir(parents=True, exist_ok=True)
    scenes = {}
    for name, page, url in [("before", before, before_url), ("after", after, after_url)]:
        page.set_viewport_size({"width": 1440, "height": 900})
        page.goto(url + "/?note=" + NOTE)
        page.locator(".excalidraw").wait_for(state="visible")
        page.wait_for_timeout(600)
        scenes[name] = export_scene(page, destination / (name + ".excalidraw"))
    old = {e["id"]: e for e in scenes["before"]["elements"] if not e.get("isDeleted")}
    new = {e["id"]: e for e in scenes["after"]["elements"] if not e.get("isDeleted")}
    changes = {}
    for element_id, element in old.items():
        assert element_id in new, element_id
        delta = {key: [element.get(key), new[element_id].get(key)] for key in set(element) | set(new[element_id])
                 if key not in {"version", "versionNonce", "updated"} and element.get(key) != new[element_id].get(key)}
        if delta:
            changes[element_id] = delta
    assert changes == {"jsXhajGYR9V12Myi0xsIC": {"strokeColor": ["#d4a62a", "#5c4813"]}}, changes
    for element_id in old:
        if element_id.startswith("v17-manual"):
            assert element_id not in changes, element_id
    camera = after.evaluate("(key)=>JSON.parse(localStorage.getItem(key))", "kanso-canvas-view-" + NOTE)
    after.reload()
    after.locator(".excalidraw").wait_for(state="visible")
    after.wait_for_timeout(600)
    reopened_camera = after.evaluate("(key)=>JSON.parse(localStorage.getItem(key))", "kanso-canvas-view-" + NOTE)
    assert camera == reopened_camera, [camera, reopened_camera]
    assert reopened_camera["zoom"]["value"] == 1.1, reopened_camera
    after.locator('summary[aria-label="新增白板物件"]').click()
    after.get_by_role("button", name="便條貼", exact=True).click()
    after.wait_for_timeout(250)
    added = export_scene(after, destination / "new-sticky.excalidraw")
    additions = [e for e in added["elements"] if e["id"] not in new and not e.get("isDeleted")]
    assert len(additions) == 2, additions
    assert next(e for e in additions if e["type"] == "rectangle")["customData"]["kansoSticky"] is True
    assert next(e for e in additions if e["type"] == "text")["strokeColor"] == "#5c4813"
    after.locator(".excalidraw").focus()
    after.keyboard.press("Control+z")
    after.wait_for_timeout(350)
    undone = export_scene(after, destination / "undo.excalidraw")
    assert not ({e["id"] for e in additions} & {e["id"] for e in undone["elements"] if not e.get("isDeleted")})
    font_results = []
    for width, height in [(390, 640), (320, 568), (390, 420)]:
        after.set_viewport_size({"width": width, "height": height})
        after.wait_for_timeout(600)
        fonts = after.evaluate("""() => {
          window.__repairFonts = Array.from(document.querySelectorAll('*')).map(e => {
            const c = getComputedStyle(e); return {e,tag:e.tagName,id:e.id,font:c.fontSize,line:c.lineHeight,style:e.getAttribute('style')};
          });
          return window.__repairFonts.map(({e,...row})=>row);
        }""")
        (destination / f"{width}x{height}-computed-fonts.json").write_text(json.dumps(fonts, ensure_ascii=False, indent=2))
        after.evaluate("""() => { for (const r of window.__repairFonts) {
          r.e.style.setProperty('font-size', parseFloat(r.font)*2+'px', 'important');
          if (r.line !== 'normal') r.e.style.setProperty('line-height', parseFloat(r.line)*2+'px', 'important');
        }}""")
        after.wait_for_timeout(500)
        hints = after.locator(".HintViewer").evaluate_all("(es)=>es.map(e=>({display:getComputedStyle(e).display,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))")
        assert all(e["display"] == "none" and e["width"] == 0 and e["height"] == 0 for e in hints), hints
        after.screenshot(path=str(destination / f"{width}x{height}-2x.png"))
        font_results.append({"viewport": [width, height], "hint": hints})
        after.evaluate("() => {for (const r of window.__repairFonts) {if(r.style===null)r.e.removeAttribute('style');else r.e.setAttribute('style',r.style);}window.__repairFonts=null;}")
    result = {"native_changes": changes, "manual_styles_unchanged": True, "camera_preserved": reopened_camera,
              "new_sticky_readable": True, "undo_restored": True, "enlarged_text": font_results}
    (destination / "results.json").write_text(json.dumps(result, ensure_ascii=False, indent=2))
    return result

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--before", required=True)
    parser.add_argument("--after", required=True)
    parser.add_argument("--camera", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    camera = json.loads(args.camera.read_text())
    with sync_playwright() as engine:
        browser = engine.chromium.launch(channel="chrome", headless=True)
        pages = []
        for url in [args.before, args.after]:
            state = {"cookies": [], "origins": [{"origin": url, "localStorage": [{"name": "kanso-canvas-view-" + NOTE, "value": json.dumps(camera)}]}]}
            pages.append(browser.new_context(viewport={"width":1440,"height":900}, storage_state=state).new_page())
        print(json.dumps(verify(pages[0], pages[1], args.before, args.after, args.output), ensure_ascii=False))
        browser.close()
