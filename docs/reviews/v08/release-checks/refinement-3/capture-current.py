from pathlib import Path
from datetime import datetime, timezone
import json
from playwright.sync_api import sync_playwright

ROOT = Path("/home/nvidia/ping/productive-ui")
OUT = ROOT / "docs/reviews/v08/release-checks/refinement-3/current-entries"
OUT.mkdir(parents=True, exist_ok=True)
results = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, channel="chrome")
    for product, route, locale in [
        ("coffee", "new-product", "zh-TW"),
        ("mend", "continuation", "en-GB"),
    ]:
        for width, height in [(1440, 900), (390, 664)]:
            context = browser.new_context(viewport={"width": width, "height": height}, locale=locale)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            response = page.goto(f"http://127.0.0.1:5840/studies/current-input/{route}/refinement-3/app/")
            page.wait_for_load_state("networkidle")
            page.wait_for_timeout(300)
            page.mouse.move(0, height - 1)
            page.screenshot(path=str(OUT / f"{product}-{width}.png"))
            results.append({
                "product": product, "url": page.url, "viewport": [width, height],
                "locale": locale, "state": "Fresh browser context, default examples, no entered edits",
                "http_status": response.status,
                "geometry": page.evaluate("() => ({width: innerWidth, documentWidth: document.documentElement.scrollWidth})"),
                "page_errors": errors,
            })
            context.close()
    browser.close()
record = {"observed_at": datetime.now(timezone.utc).isoformat(), "purpose": "Current first-entry images for publication; no app source or stored user work changed.", "views": results}
(OUT / "observations.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(record, ensure_ascii=False))
