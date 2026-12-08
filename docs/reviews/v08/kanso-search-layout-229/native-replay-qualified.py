#!/usr/bin/env python3
"""Run once per built distribution; only normal UI changes, with owned persistent Chrome/server."""
import argparse
import asyncio
from pathlib import Path
import time
import traceback
from playwright.async_api import async_playwright
import native_support_qualified as ui

def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dist", type=Path, required=True)
    parser.add_argument("--run", required=True)
    parser.add_argument("--expect", choices=["baseline", "fixed"], required=True)
    parser.add_argument("--port", type=int, default=24660)
    parser.add_argument("--preview-port", type=int, default=24661)
    return parser.parse_args()

def same_blocks(a, b):
    return [(x["id"], x["text"]) for x in a["blocks"]] == [(x["id"], x["text"]) for x in b["blocks"]]

def preservation_passed(value):
    return all(value[name] for name in [
        "note_ids_equal", "note_titles_equal", "note_content_equal", "aliases_equal",
        "original_member_names_equal", "original_file_bytes_equal", "native_member_values_expected",
    ])

async def main(args):
    if not args.run.replace("-", "").replace("_", "").isalnum():
        raise ValueError("--run must contain only letters, digits, hyphens and underscores.")
    dist = args.dist.resolve()
    if not (dist / "index.html").is_file():
        raise FileNotFoundError("Built distribution index.html is required.")
    work = ui.ROOT / ".artifacts/kanso-search-layout-229/runs" / args.run
    evidence = ui.ROOT / "evidence/v08/kanso-search-layout-229/runs" / args.run
    work.mkdir(parents=True, exist_ok=False)
    evidence.mkdir(parents=True, exist_ok=False)
    expected = ui.archive(ui.FIXTURE)
    base = "http://127.0.0.1:" + str(args.port) + "/"
    result = {"run": args.run, "expect": args.expect, "dist": str(dist), "base": base,
              "completed": False, "checks": {}, "observations": {}, "normal_ui_only": True}
    server = ui.OwnServer(dist, work, args.port, args.preview_port, evidence)
    context = None
    pages = []
    try:
        await server.ready()
        async with async_playwright() as pw:
            context = await ui.launch(pw, work / "profile")
            await context.tracing.start(screenshots=True, snapshots=True, sources=False)
            page = context.pages[0] if context.pages else await context.new_page()
            pages.append(page)
            await ui.import_native(page, base)
            result["loaded_scripts"] = await page.locator("script[src]").evaluate_all("(nodes) => nodes.map(node => node.getAttribute('src'))")
            initial = await ui.export_native(page, evidence / "native-import-export.zip")
            initial_check = ui.native_comparison(expected, initial)
            result["observations"]["initial_preservation"] = initial_check
            result["checks"]["initial_native_data_originals_aliases"] = preservation_passed(initial_check)

            await ui.open_note(page, ui.RIVER, ui.RIVER_TITLE)
            first = await ui.layout(page)
            if not first["blocks"]:
                raise RuntimeError("The native editor did not expose block containers for layout evidence.")
            ui.save_json(evidence / "layout-1440.json", first)
            await page.screenshot(path=str(evidence / "layout-1440.png"))
            blank = next(block for block in first["blocks"] if block["id"] == ui.BLANK)
            result["observations"]["blank_1440"] = blank
            result["checks"]["blank_is_editable_paragraph"] = blank["empty"] and blank["rect"]["height"] > 10
            result["checks"]["compact_blank_1440"] = blank["rect"]["height"] <= 22

            for width in [390, 320]:
                await page.set_viewport_size({"width": width, "height": 844})
                sample = await ui.layout(page)
                ui.save_json(evidence / ("layout-" + str(width) + ".json"), sample)
                await page.screenshot(path=str(evidence / ("layout-" + str(width) + ".png")))
                result["checks"]["native_blocks_preserved_" + str(width)] = same_blocks(first, sample)
                result["checks"]["no_horizontal_overflow_" + str(width)] = sample["scrollWidth"] <= width + 1
            await page.set_viewport_size({"width": 1440, "height": 1000})
            await ui.set_reading_font(page, 23)
            large = await ui.layout(page)
            ui.save_json(evidence / "layout-reading-23px.json", large)
            await page.screenshot(path=str(evidence / "layout-reading-23px.png"))
            result["checks"]["native_blocks_preserved_reading_23px"] = same_blocks(first, large)
            result["checks"]["reading_control_23px"] = any(block["fontSize"] == "23px" for block in large["blocks"] if not block["empty"])
            await ui.set_reading_font(page, 17)

            await ui.blank_typing_round_trip(page)
            restored = await ui.layout(page)
            result["checks"]["blank_typing_undo_redo_reload"] = same_blocks(first, restored)
            restored_export = await ui.export_native(page, evidence / "native-after-layout.zip")
            preserved = ui.native_comparison(expected, restored_export, edited_note=ui.RIVER)
            result["observations"]["after_layout_preservation"] = preserved
            result["checks"]["after_layout_native_data_originals_aliases"] = preservation_passed(preserved)

            t0 = time.monotonic()
            online_titles = await ui.palette(page, ui.ALIAS, evidence, "alias-online")
            result["observations"]["alias_online"] = {"query": ui.ALIAS, "titles": online_titles, "seconds": time.monotonic() - t0}
            result["checks"]["online_alias_first"] = bool(online_titles and online_titles[0] == ui.COURSE_TITLE)
            opened = await ui.open_palette_course(page, online_titles)
            result["checks"]["online_alias_opens_renamed_course"] = opened
            if opened:
                result["observations"]["online_alias_url"] = page.url
                await page.screenshot(path=str(evidence / "alias-online-open.png"))

            # Record the explicit online advanced-search behavior without changing its paging semantics.
            await ui.palette(page, ui.ALIAS, evidence, "alias-online-before-advanced")
            await page.locator(".command-search-options > summary").click()
            await page.get_by_role("button", name="搜尋條件與附件 →", exact=True).click()
            await page.locator(".search-panel-results[aria-busy='false']").wait_for(state="visible")
            advanced_titles = await page.locator(".search-note-open strong").all_text_contents()
            result["observations"]["online_advanced_titles"] = advanced_titles
            result["observations"]["online_advanced_contains_course"] = ui.COURSE_TITLE in advanced_titles
            await page.screenshot(path=str(evidence / "advanced-online-observed.png"))
            await page.keyboard.press("Escape")

            await ui.open_note(page, ui.RIVER, ui.RIVER_TITLE)
            result["observations"]["download_status"] = await ui.download_workspace(page, evidence)
            result["checks"]["visible_workspace_download_ready"] = "已下載" in result["observations"]["download_status"]
            await context.tracing.stop(path=str(evidence / "online-trace.zip"))
            await page.goto("about:blank")
            await context.close()
            context = None
            await server.close()
            result["checks"]["server_both_ports_closed_before_cold"] = not ui.listening(args.port) and not ui.listening(args.preview_port)
            result["observations"]["online_chrome_fully_closed"] = True

            context = await ui.launch(pw, work / "profile", offline=True)
            await context.tracing.start(screenshots=True, snapshots=True, sources=False)
            page = context.pages[0] if context.pages else await context.new_page()
            pages.append(page)
            await page.goto(base + "?note=" + ui.RIVER, wait_until="domcontentloaded")
            await page.wait_for_function("(title) => document.querySelector('textarea.document-title')?.value === title", arg=ui.RIVER_TITLE, timeout=30000)
            await page.locator(".bn-editor[contenteditable='true']").wait_for(state="visible")
            result["observations"]["cold_navigator_online"] = await page.evaluate("navigator.onLine")
            result["checks"]["cold_browser_offline"] = result["observations"]["cold_navigator_online"] is False
            cold_river = await ui.layout(page)
            result["checks"]["cold_river_native_blocks_preserved"] = same_blocks(first, cold_river)
            await page.screenshot(path=str(evidence / "cold-river.png"))
            t0 = time.monotonic()
            offline_titles = await ui.palette(page, ui.ALIAS, evidence, "alias-cold-offline")
            result["observations"]["alias_cold_offline"] = {"query": ui.ALIAS, "titles": offline_titles, "seconds": time.monotonic() - t0}
            result["checks"]["offline_alias_first"] = bool(offline_titles and offline_titles[0] == ui.COURSE_TITLE)
            opened = await ui.open_palette_course(page, offline_titles)
            result["checks"]["offline_alias_opens_renamed_course"] = opened
            if opened:
                result["observations"]["cold_alias_url"] = page.url
                await page.screenshot(path=str(evidence / "alias-cold-open.png"))
                images = await page.locator(".bn-editor img").evaluate_all("(nodes) => nodes.map(node => ({src:node.getAttribute('src'),naturalWidth:node.naturalWidth,naturalHeight:node.naturalHeight,complete:node.complete}))")
                result["observations"]["cold_course_images"] = images

            cold_export = await ui.export_native(page, evidence / "native-cold-export.zip")
            cold_preserved = ui.native_comparison(expected, cold_export, edited_note=ui.RIVER)
            result["observations"]["cold_preservation"] = cold_preserved
            result["checks"]["cold_native_data_originals_aliases"] = preservation_passed(cold_preserved)
            await context.tracing.stop(path=str(evidence / "cold-trace.zip"))
            await context.close()
            context = None
            result["completed"] = True
            result["acceptance_passed"] = all(result["checks"].values())
            expected_failures = {"compact_blank_1440", "online_alias_first", "online_alias_opens_renamed_course",
                                 "offline_alias_first", "offline_alias_opens_renamed_course"}
            failed = [name for name, passed in result["checks"].items() if not passed]
            result["failed_checks"] = failed
            result["run_passed"] = result["acceptance_passed"] if args.expect == "fixed" else bool(failed) and all(name in expected_failures for name in failed)
    except Exception:
        result["error"] = traceback.format_exc()
        result["run_passed"] = False
        if context:
            try:
                page = pages[-1]
                await page.screenshot(path=str(evidence / "failure.png"))
                (evidence / "failure-dom.html").write_text(await page.content(), encoding="utf-8")
                await context.tracing.stop(path=str(evidence / "interrupted-trace.zip"))
            except Exception:
                result["capture_error"] = traceback.format_exc()
    finally:
        if context:
            await context.close()
        if not server.closed:
            try:
                await server.close()
            except Exception:
                result["server_close_error"] = traceback.format_exc()
                result["run_passed"] = False
        ui.save_json(evidence / "result.json", result)
        print(str(evidence / "result.json"), flush=True)
        print("completed=" + str(result["completed"]) + " passed=" + str(result.get("run_passed", False)), flush=True)
    return 0 if result.get("run_passed") else 1

if __name__ == "__main__":
    raise SystemExit(asyncio.run(main(parse_args())))
