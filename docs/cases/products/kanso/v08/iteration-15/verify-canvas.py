"""Verify an isolated Kanso fixture, seeded with fixture-canvas.json."""
import argparse
import json
import struct
from pathlib import Path

GEOMETRY = ["x", "y", "width", "height", "angle", "points", "startBinding", "endBinding"]
TEXT = ["text", "originalText", "fontSize", "fontFamily", "lineHeight"]
CAMERA = ["scrollX", "scrollY", "zoom", "manual"]

def storage(url, before):
    return {"cookies": [], "origins": [{"origin": url, "localStorage": [{
        "name": "kanso-canvas-view-v12-canvas", "value": json.dumps(before["view"])
    }]}]}

def verify(page, url, before, output):
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    downloads = output.parent / "downloads"
    downloads.mkdir(exist_ok=True)
    page.set_default_timeout(8000)
    page.set_viewport_size({"width": 1440, "height": 900})
    def view():
        return page.evaluate("JSON.parse(localStorage.getItem('kanso-canvas-view-v12-canvas'))")
    def capture(name):
        page.mouse.move(0, 0)
        page.wait_for_timeout(550)
        page.screenshot(path=str(output / (name + ".png")))
    page.goto(url + "/?note=v12-canvas")
    page.locator("canvas.interactive").wait_for()
    page.wait_for_function("Object.keys(JSON.parse(localStorage.getItem('kanso-canvas-view-v12-canvas')).selectedGroupIds || {}).length > 0")
    scene = page.request.get(url + "/api/notes/v12-canvas").json()["content"]
    current = {element["id"]: element for element in scene["elements"]}
    for original in before["content"]["elements"]:
        for field in GEOMETRY + (TEXT if original["type"] == "text" else []):
            assert current[original["id"]].get(field) == original.get(field), (original["id"], field)
    initial = view()
    assert {key: initial[key] for key in CAMERA} == {key: before["view"][key] for key in CAMERA}
    capture("final-native-group-selected-1440")
    page.reload()
    page.locator("canvas.interactive").wait_for()
    page.wait_for_function("Object.keys(JSON.parse(localStorage.getItem('kanso-canvas-view-v12-canvas')).selectedGroupIds || {}).length > 0")
    assert {key: view()[key] for key in CAMERA} == {key: initial[key] for key in CAMERA}
    assert view()["selectedGroupIds"] == initial["selectedGroupIds"]
    capture("final-native-group-reload-1440")
    menu = page.locator('summary[aria-label="白板選單"]')
    for label, name in [
        ("下載白板 .excalidraw", "tidal-map.excalidraw"),
        ("匯出 PNG 圖片", "tidal-map.png"),
        ("匯出 SVG 圖片", "tidal-map.svg"),
    ]:
        menu.click()
        if name.endswith(".excalidraw"):
            capture("final-native-export-menu-1440")
        with page.expect_download() as pending:
            page.get_by_role("button", name=label, exact=True).click()
        pending.value.save_as(downloads / name)
    exported = json.loads((downloads / "tidal-map.excalidraw").read_text())
    assert exported["type"] == "excalidraw"
    exported_by_id = {element["id"]: element for element in exported["elements"]}
    for original in before["content"]["elements"]:
        for field in GEOMETRY + (TEXT if original["type"] == "text" else []):
            assert exported_by_id[original["id"]].get(field) == original.get(field), ("export", original["id"], field)
    png = (downloads / "tidal-map.png").read_bytes()
    assert png[:8] == b"\x89PNG\r\n\x1a\n"
    dimensions = struct.unpack(">II", png[16:24])
    assert min(dimensions) > 0
    assert page.get_by_role("button", name="收合繪圖工具", exact=True).count() == 0
    assert {key: view()[key] for key in CAMERA} == {key: initial[key] for key in CAMERA}
    result = [{
        "flow": "legacy whole-group selection and reload",
        "originalElements": len(before["content"]["elements"]), "currentElements": len(scene["elements"]),
        "originalGeometryTextAndBindingsPreserved": True,
        "selectedGroupIds": initial["selectedGroupIds"], "camera": {key: initial[key] for key in CAMERA},
    }, {
        "flow": "native menu exports", "type": exported["type"], "elements": len(exported["elements"]),
        "pngDimensions": dimensions, "cameraUnchanged": True,
        "downloads": [{"file": name, "bytes": (downloads / name).stat().st_size}
                      for name in ["tidal-map.excalidraw", "tidal-map.png", "tidal-map.svg"]],
    }]
    page.set_viewport_size({"width": 390, "height": 420})
    page.get_by_role("button", name="聚焦所選卡片", exact=True).click()
    page.wait_for_timeout(250)
    menu.focus()
    page.keyboard.press("Enter")
    for _ in range(12):
        page.keyboard.press("Tab")
        if page.evaluate("document.activeElement.textContent") == "匯出 SVG 圖片":
            break
    assert page.evaluate("document.activeElement.textContent") == "匯出 SVG 圖片"
    rect = page.get_by_role("button", name="匯出 SVG 圖片", exact=True).bounding_box()
    assert rect and rect["x"] >= 0 and rect["x"] + rect["width"] <= 390
    assert rect["y"] >= 0 and rect["y"] + rect["height"] <= 420
    capture("final-keyboard-export-menu-390x420")
    with page.expect_download() as pending:
        page.keyboard.press("Enter")
    pending.value.save_as(downloads / "mobile-tidal-map.svg")
    page.get_by_role("button", name="開啟原筆記", exact=True).click()
    editor = page.get_by_role("textbox", name="筆記內容")
    editor.wait_for()
    text = editor.inner_text()
    assert "潮位的變化包含週期、風場與測量誤差" in text
    assert "觀測 45" in text
    capture("final-open-full-source-390x420")
    result.append({"flow": "short viewport keyboard export and full source", "menuButton": rect, "sourceCharacters": len(text)})
    return result

if __name__ == "__main__":
    from playwright.sync_api import sync_playwright
    parser = argparse.ArgumentParser()
    parser.add_argument("url", help="Independent synthetic fixture URL")
    parser.add_argument("before")
    parser.add_argument("output")
    args = parser.parse_args()
    before = json.loads(Path(args.before).read_text())
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        context = browser.new_context(storage_state=storage(args.url, before), locale="zh-TW", service_workers="block")
        page = context.new_page()
        result = verify(page, args.url, before, args.output)
        Path(args.output, "canvas-regression.json").write_text(json.dumps(result, ensure_ascii=False, indent=2))
        context.close()
        browser.close()
