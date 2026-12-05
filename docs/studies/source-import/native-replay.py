#!/usr/bin/env python3
"""Replay the official native-editor opening probe using installed Playwright.

The original two-page source is loaded by native-editor.html's documented
postMessage flow. This records actual HTTP/load results. When the official
editor cannot load, edit/undo/save is recorded as not executed.
"""
from datetime import datetime, timezone
import json
from pathlib import Path
import urllib.error
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3]
EVIDENCE = ROOT / "evidence/v08/capabilities-17/source-import"
URL = "http://127.0.0.1:5840/studies/source-import/native-editor.html"


def now():
    return datetime.now(timezone.utc).isoformat()


def main():
    result = {"started_at": now(), "native_edit_undo_save_completed": False, "official_http": []}
    for url in ("https://embed.diagrams.net/?embed=1&proto=json", "https://app.diagrams.net/"):
        try:
            with urllib.request.urlopen(url, timeout=15) as response:
                result["official_http"].append({"url": url, "status": response.status})
        except urllib.error.HTTPError as error:
            result["official_http"].append({"url": url, "status": error.code, "error": str(error)})
        except Exception as error:
            result["official_http"].append({"url": url, "error": str(error)})
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        context = browser.new_context(viewport={"width": 1440, "height": 1000}, accept_downloads=True)
        page = context.new_page()
        responses = []
        page.on("response", lambda response: responses.append({"url": response.url, "status": response.status})
                if response.request.resource_type == "document" else None)
        page.goto(URL, wait_until="domcontentloaded")
        # A blocked official response is evidence; do not wait for an init event.
        if any(item.get("status") == 403 for item in result["official_http"] if "embed." in item["url"]):
            result["status"] = "blocked_http_403"
        else:
            try:
                page.wait_for_function("window.__nativeEvidence.loaded", timeout=30000)
                result["status"] = "native_editor_loaded"
                frame = page.frame(url=lambda url: url.startswith("https://embed.diagrams.net/"))
                result["visible_editor_text"] = frame.locator("body").inner_text()[:10000]
            except Exception as error:
                result["status"] = "native_editor_did_not_load"
                result["error"] = str(error)
        page.screenshot(path=str(EVIDENCE / "native-open-result.png"))
        result["events"] = page.evaluate("window.__nativeEvidence.events")
        result["browser_document_responses"] = responses
        result["browser"] = browser.version
        context.close()
        browser.close()
    result["finished_at"] = now()
    (EVIDENCE / "native-operation.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result))


if __name__ == "__main__":
    main()
