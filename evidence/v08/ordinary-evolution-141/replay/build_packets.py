"""Build isolated warm/cold JSONL packets from the archived 141 native trace.

Run from the repository root. This writes replay packets only; it starts no browser.
The original operations.jsonl remains unchanged.
"""
import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[4]
SOURCE = REPO / "evidence/v08/ordinary-evolution-141"
OUT = SOURCE / "replay"
TRACE = [json.loads(line) for line in (SOURCE / "operations.jsonl").read_text().splitlines()]
BY_ID = {row["id"]: row for row in TRACE}
HELPER = "exec((R/'evidence/v08/ordinary-evolution-141/replay/verify_helpers.py').read_text(),globals())"
warm = [
{"id": "replay-warm-still", "code": HELPER + """
SOURCE=R/'evidence/v08/ordinary-evolution-141'
await p.goto('http://127.0.0.1:19544/studies/stillwork/refinement-48/demo/')
await p.evaluate('navigator.serviceWorker.ready')
await p.reload()
await native_still_import(SOURCE/'warm-still-final.json')
await still_export('warm-still-final.json')
compare_json('replay-still-original-import',SOURCE/'warm-still-final.json',E/'warm-still-final.json')
"""},
{"id": "replay-warm-book", "code": """
SOURCE=R/'evidence/v08/ordinary-evolution-141'
await p.goto('http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-11/')
await p.evaluate('navigator.serviceWorker.ready')
await p.reload()
await native_book_import(SOURCE/'warm-book-final.json')
await book_export('warm-book-final.json')
compare_json('replay-book-original-import',SOURCE/'warm-book-final.json',E/'warm-book-final.json')
await p.get_by_role('button',name='取書台',exact=True).click()
for num in ['0001','0002']:
 await p.locator('button[aria-label^="查看 YB-'+num+'"]').click()
 await download(p.get_by_role('button',name='下載預留單',exact=True),'fresh-book-receipt-'+num+'.txt')
 await p.get_by_role('button',name='關閉',exact=True).click()
"""},
{"id": "replay-warm-photo", "code": """
SOURCE=R/'evidence/v08/ordinary-evolution-141'
await p.goto('http://127.0.0.1:19544/studies/plain-brief-photography/refinement-14/#inquiry')
await p.evaluate('navigator.serviceWorker.ready')
await p.reload()
await native_photo_import(SOURCE/'candidate-photo-after-edit-part-2.json')
await photo_export('warm-photo-final.json')
compare_json('replay-photo-real-eml-attachment-import',SOURCE/'candidate-photo-after-edit-part-2.json',E/'warm-photo-final.json')
await p.goto('http://127.0.0.1:19544/studies/plain-brief-photography/refinement-14/#home')
await p.locator('.site-footer a[href*="credits"]').click()
await p.wait_for_load_state('domcontentloaded')
await p.goto('http://127.0.0.1:19544/studies/plain-brief-photography/refinement-14/#inquiry')
cache=await p.evaluate('async()=>Object.fromEntries(await Promise.all((await caches.keys()).map(async k=>[k,(await (await caches.open(k)).keys()).map(r=>r.url)])))')
(E/'final-warm-cache-urls.json').write_text(json.dumps(cache,ensure_ascii=False,indent=2))
photos=[u for k,v in cache.items() for u in v if k.startswith('manri-refinement-14') and u.endswith('.jpg')]
assert len(photos)==8
(E/'cold-plan.json').write_text(json.dumps({'profile':'final','offlineBeforeFirstNavigation':True,'expectedInitialURL':'about:blank','warmSnapshots':['warm-still-final.json','warm-book-final.json','warm-photo-final.json'],'cachedActualImageURLs':photos},indent=2))
"""},
{"id": "replay-warm-complete-shutdown", "code": "EXIT"}
]

cold = []
for operation_id in ["cold-still-native-complete", "cold-book-native-complete", "cold-receipts-photo-native-complete", "cold-actual-images-and-credits", "cold-homepage-image-and-credits-completion"]:
    code = BY_ID[operation_id]["code"]
    code = code.replace("exec((A/'verify_helpers.py').read_text(),globals())", HELPER)
    code = "\n".join(line for line in code.splitlines() if not line.startswith("with (E/'failures.jsonl')"))
    if operation_id == "cold-actual-images-and-credits":
        code = code.split("assert not result['missing'] and not result['unexpected']")[0]
        code += "\nassert len(records)==7\n"
    if operation_id == "cold-homepage-image-and-credits-completion":
        code = code.replace("await p.evaluate('document.scrollingElement.scrollTop=document.scrollingElement.scrollHeight')",
                            "await p.locator('main img').last.scroll_into_view_if_needed()\nawait p.wait_for_timeout(200)")
    cold.append({"id": "replay-" + operation_id, "code": code})
cold.append({"id": "replay-cold-complete-shutdown", "code": "EXIT"})
for name, packets in [("warm-packets.jsonl", warm), ("cold-packets.jsonl", cold)]:
    data = "".join(json.dumps(packet,ensure_ascii=False)+"\n" for packet in packets)
    (OUT/name).write_text(data)
    print(name, "packets", len(packets), "maximum UTF-8 line bytes", max(len(line.encode())+1 for line in data.splitlines()))
