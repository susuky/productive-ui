"""Run against a fresh synthetic account made by iteration-15/fresh-fixture.py."""
import argparse
import json
from pathlib import Path

TEXT_200 = """() => {
 document.getElementById('verification-text-size')?.remove();
 const nodes=[document.documentElement,document.body,...document.body.querySelectorAll('*')], paths=new Map([[document.documentElement,'html'],[document.body,'body']]);
 const rules=nodes.map(e=>{const s=getComputedStyle(e);let path=paths.get(e);if(!path){path=paths.get(e.parentElement)+' > '+e.tagName.toLowerCase()+':nth-child('+([...e.parentElement.children].indexOf(e)+1)+')';paths.set(e,path);}return path+' {font-size:'+parseFloat(s.fontSize)*2+'px !important;'+(s.lineHeight.endsWith('px')?'line-height:'+parseFloat(s.lineHeight)*2+'px !important;':'')+'}';});
 const style=document.createElement('style');style.id='verification-text-size';style.textContent=rules.join('\\n');document.head.append(style);
}"""

def verify(page, context, setup, directory):
    directory = Path(directory)
    directory.mkdir(parents=True, exist_ok=True)
    results = []
    def capture(name):
        page.mouse.move(0, 0)
        page.wait_for_timeout(550)
        page.screenshot(path=str(directory / (name + ".png")))
    page.set_default_timeout(8000)
    page.set_viewport_size({"width": 390, "height": 640})
    page.goto(setup["baseUrl"] + "/#/train?session=" + setup["activeId"])
    bench = page.get_by_role("region", name="槓鈴臥推記組")
    weight = lambda n: bench.get_by_label(f"第 {n} 組總重量 kg")
    reps = lambda n: bench.get_by_label(f"第 {n} 組次數")
    effort = lambda n: bench.get_by_label(f"第 {n} 組 RPE", exact=True)
    weight(3).wait_for()
    page.wait_for_function("navigator.serviceWorker.controller !== null", timeout=20000)
    page.evaluate(TEXT_200)
    bench.locator("tbody[data-next-set]").scroll_into_view_if_needed()
    sizing = weight(3).evaluate("(e)=>({font:getComputedStyle(e).fontSize,width:document.documentElement.scrollWidth,viewport:innerWidth})")
    assert sizing["font"] == "36px" and sizing["width"] <= sizing["viewport"]
    capture("final-390-text200")
    context.set_offline(True)
    weight(3).fill("67.5")
    weight(3).press("Enter")
    assert page.evaluate("document.activeElement.getAttribute('aria-label')") == "第 3 組次數"
    reps(3).fill("7")
    reps(3).press("Tab")
    effort(3).select_option("8")
    bench.get_by_role("button", name="記錄第 3 組", exact=True).click()
    bench.get_by_role("button", name="3 / 4 已記錄", exact=True).wait_for()
    capture("final-first-offline-record")
    page.get_by_role("button", name="儲存訓練", exact=True).click()
    page.get_by_text("3 組已記錄 · 9 組待記錄", exact=True).wait_for()
    assert "已儲存，9 組待記錄" in page.locator("body").inner_text()
    capture("final-offline-partial-save")
    page.get_by_text("上肢力量 · A", exact=True).filter(visible=True).click()
    weight(4).wait_for()
    assert page.locator(".session-set-progress").inner_text() == "3 / 12 組"
    results.append({"flow": "first offline record, partial save, continue", "completed": 3, "planned": 9, **sizing})
    context.set_offline(False)
    page.wait_for_timeout(1000)
    page.reload()
    weight(4).wait_for()
    bench.locator(".set-completed-toggle").click()
    page.set_viewport_size({"width": 390, "height": 420})
    page.evaluate(TEXT_200)
    weight(3).fill("70")
    weight(3).press("Enter")
    reps(3).press("Tab")
    effort(3).select_option("8.5")
    rect = effort(3).bounding_box()
    assert rect and rect["x"] >= 0 and rect["x"] + rect["width"] <= 390
    assert rect["y"] >= 0 and rect["y"] + rect["height"] <= 420
    assert page.locator(".mobile-nav").evaluate("(e)=>getComputedStyle(e).display") == "none"
    capture("final-completed-edit-short-text200")
    bench.get_by_role("button", name="儲存第 3 組修改", exact=True).click()
    page.wait_for_timeout(400)
    page.set_viewport_size({"width": 390, "height": 640})
    page.reload()
    weight(4).wait_for()
    bench.locator(".set-completed-toggle").click()
    assert (weight(3).input_value(), reps(3).input_value(), effort(3).input_value()) == ("70", "7", "8.5")
    results.append({"flow": "completed set keyboard edit at 390x420 / 200%", "weight": 70, "reps": 7, "rpe": 8.5, "focusedControl": rect})
    weight(4).fill("61.5")
    reps(4).fill("9")
    reps(4).press("Tab")
    page.reload()
    weight(4).wait_for()
    assert (weight(4).input_value(), reps(4).input_value()) == ("61.5", "9")
    assert page.locator(".session-set-progress").inner_text() == "3 / 12 組"
    page.set_viewport_size({"width": 320, "height": 568})
    bench.locator("tbody[data-next-set]").scroll_into_view_if_needed()
    row = bench.locator("tbody[data-next-set]")
    rects = row.locator("input,select,button").evaluate_all("(els)=>els.map(e=>({name:e.getAttribute('aria-label'),x:e.getBoundingClientRect().x,right:e.getBoundingClientRect().right,bottom:e.getBoundingClientRect().bottom}))")
    assert all(item["x"] >= 0 and item["right"] <= 320 for item in rects)
    capture("final-draft-320")
    results.append({"flow": "draft reload and 320px layout", "weight": 61.5, "reps": 9, "completed": 3, "planned": 9, "controls": rects})
    return results

if __name__ == "__main__":
    from playwright.sync_api import sync_playwright
    parser = argparse.ArgumentParser()
    parser.add_argument("setup", help="Private fresh-fixture setup.json")
    parser.add_argument("output")
    args = parser.parse_args()
    setup = json.loads(Path(args.setup).read_text())
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        context = browser.new_context(storage_state=setup["state"], locale="zh-TW", timezone_id="Asia/Taipei")
        page = context.new_page()
        page.clock.set_fixed_time(setup["at"])
        result = verify(page, context, setup, args.output)
        Path(args.output, "training-regression.json").write_text(json.dumps(result, ensure_ascii=False, indent=2))
        context.close()
        browser.close()
