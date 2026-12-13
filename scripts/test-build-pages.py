#!/usr/bin/env python3
"""Exercise the Pages package against small, independent publication fixtures."""
from pathlib import Path
import json
import shutil
import subprocess
import sys
import tempfile

builder = Path(__file__).with_name("build-pages.py")
browser_verifier = Path(__file__).with_name("verify-preview-storage-fixture.mjs")
storage_fixture = Path(__file__).with_name("fixtures") / "preview-storage.js"
checks = []
with tempfile.TemporaryDirectory(prefix="productive-ui-pages318-") as directory:
    root = Path(directory)
    docs = root / "docs"
    def put(name, content):
        p = root / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(content if isinstance(content, bytes) else content.encode())
        return p
    put("scripts/build-pages.py", builder.read_bytes())
    put("docs/sitemap.xml", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://susuky.github.io/productive-ui/</loc></url></urlset>')
    put("docs/index.html", '<!doctype html><html><head><title>Public</title></head><body>Public</body></html>')
    data = "data:image/png;base64,cGhvdG8ucG5n"
    html = """<!doctype html><html><head><meta name="robots" content="index">
<link rel="stylesheet" href="../../assets/proof.css"></head><body>
<img id="image" src="shots/desktop.png?v=1&amp;mode=full#open"
 srcset="shots/desktop.png 1x, shots/mobile.jpg 2x">
<picture><source srcset="shots/mobile.jpg,shots/portrait.webp 2x"></picture>
<img data-original="shots/portrait.webp" data-src="shots/mobile.jpg">
<video poster="shots/portrait.webp"></video><object data="exports/native.json"></object>
<a href="../../../evidence/sample/">Evidence directory</a>
<a href="exports/native.json" download>Original native data</a>
<a href="record.json">Original record</a><a href="controller.mjs">Original controller</a>
<a href="/productive-ui/reviews/proof/archive.zip?download=1#file">Archive</a>
<img src="DATA_VALUE"><img srcset="DATA_VALUE 1x, shots/mobile.jpg 2x">
<div style="background-image:url(shots/css-inline.png)"></div>
<img id="dynamic"><script>document.querySelector('#dynamic').src='shots/dynamic.png';
const evidence='../../../evidence/sample/';</script>
<script type="application/json">{"body":"shots/desktop.png","image":"DATA_VALUE"}</script>
</body></html>""".replace("DATA_VALUE", data)
    put("docs/reviews/proof/index.html", html)
    for name in ("desktop.png", "mobile.jpg", "portrait.webp", "css-inline.png", "css-file.png", "dynamic.png"):
        put("docs/reviews/proof/shots/" + name, b"original image bytes:" + name.encode())
    put("docs/assets/proof.css", "main{background:url(../reviews/proof/shots/css-file.png)}\n/*# sourceMappingURL=proof.css.map */")
    generated_map = json.dumps({"version":3,"sources":["original.js"],"sourcesContent":["const original = 1;"],"names":[],"mappings":""})
    put("docs/assets/proof.css.map", generated_map)
    put("docs/assets/main.mjs.map", generated_map)
    native = json.dumps({"longBody": "長文原稿\n" * 180000, "filename": "shots/desktop.png", "media": data}, ensure_ascii=False)
    put("docs/reviews/proof/exports/native.json", native)
    put("docs/reviews/proof/exports/events.jsonl", "original event\n" * 100000)
    put("docs/reviews/proof/archive.zip", b"original archive")
    controller = "import fs from 'node:fs'; const shots=['shots/desktop.png','shots/mobile.jpg'];"
    put("docs/reviews/proof/controller.mjs", controller)
    put("docs/reviews/proof/record.json", json.dumps({"longBody": "Do not alter shots/desktop.png", "image": data}))
    markdown = '![Desktop](shots/desktop.png "Full original")\n[Native](exports/native.json)\n[wide]: shots/portrait.webp "Original"\n<img src="shots/mobile.jpg">\n' + chr(96)*3 + '\n![Code](shots/desktop.png)\n' + chr(96)*3 + '\n'
    put("docs/reviews/proof/README.md", markdown)
    put("docs/demo/index.html", '<script type="module" src="../assets/main.mjs"></script>')
    put("docs/assets/main.mjs", "import './module.mjs'; fetch('../reviews/proof/runtime/input.json');\n//# sourceMappingURL=main.mjs.map")
    put("docs/assets/module.mjs", "export const photo='../reviews/proof/runtime/module.png';")
    put("docs/reviews/proof/runtime/input.json", json.dumps({"long": "x" * 1100000, "photo": "data-photo.png"}))
    put("docs/reviews/proof/runtime/data-photo.png", b"runtime JSON photo")
    put("docs/reviews/proof/runtime/module.png", b"module photo")
    put("docs/reviews/proof/source/app/photo.png", b"sealed source photo")
    put("docs/reviews/proof/candidate/index.html", '<script src="app.js"></script>')
    put("docs/reviews/proof/candidate/app.js", "document.body.dataset.ready='yes';")
    put("docs/reviews/proof/candidate/generated-name.png", b"dynamic application photo")
    put("evidence/sample/original.png", b"external evidence image")
    preview = """<!doctype html><html><head><script src="storage-api.js"></script></head><body><script>const k='list';localStorage.setItem(k,'[]');sessionStorage.getItem('view')</script></body></html>"""
    for run in ("a", "b"):
        put("docs/arena/candidates/" + run + "/index.html", preview)
        put("docs/arena/candidates/" + run + "/storage-api.js", storage_fixture.read_bytes())
    put("docs/arena/images/prior/desktop.png", b"historical screenshot")
    put("docs/arena/images/transfer/current.webp", b"current screenshot")
    put("docs/arena/index.html", '<img src="images/prior/desktop.png"><img src="images/transfer/current.webp"><script src="data.js"></script><script src="v08/batch-data.js"></script>')
    put("docs/arena/data.js", 'window.ARENA_RESULTS=[{screenshots:{desktop:"images/prior/desktop.png",mobile:"images/transfer/current.webp"}}];')
    initial_entries = 'window.ARENA_ENTRIES={a:{desktop:"images/prior/desktop.png",mobile:"images/transfer/current.webp"}};'
    put("docs/arena/v08/batch-data.js", initial_entries)
    original_run = {"id":"prior","screenshots":{"desktop":"images/prior/desktop.png"},"activeScreenshots":{"mobile":"images/transfer/current.webp"},"summary":{"passed":7,"total":9}}
    put("docs/arena/runs/prior.json", json.dumps(original_run))
    put("docs/cases/index.html", '<script type="module" src="product-data.js"></script>')
    case_data = 'export const cases=[{views:[{before:"products/example/before.png",after:"products/example/after.png"}]}];'
    put("docs/cases/product-data.js", case_data)
    put("docs/cases/products/example/before.png", b"original product before")
    put("docs/cases/products/example/after.png", b"original product after")
    samples = {"piano-sample.mp3": b"piano", "test.mp3": b"sample",
               "mp3/multi/drums.mp3": b"drums", "about/demo.mp4": b"movie"}
    audio_runs = [Path("arena/candidates") / ("audio-regions-" + name) / "upstream/src"
                  for name in ("a", "b", "different")]
    for run in audio_runs:
        put(docs / run / "index.html", '<script src="dist/wavesurfer.js"></script><script src="multitrack.js"></script><script src="ui.js"></script>')
        put(docs / run / "dist/wavesurfer.js", 'function load(url){return this.loadBuffer(url);}')
        put(docs / run / "multitrack.js", "load('mp3/multi/' + name);addURL('test.mp3');")
        put(docs / run / "ui.js", "window.open('/about.html');app.engine.LoadSample('test.mp3');")
        put(docs / run / "about.html", '<video src="/about/demo.mp4"></video>')
        for name, sample in samples.items():
            put(docs / run / name, sample)
    put(docs / audio_runs[-1] / "test.mp3", b"custom")
    out = root / "published"
    process = subprocess.run([sys.executable, str(root / "scripts/build-pages.py"), "--destination", str(out), "--revision", "fixture-revision-318"], text=True, capture_output=True)
    assert process.returncode == 0, process.stderr
    report = json.loads(process.stdout)
    for run in ("a", "b"):
        trial = "arena/candidates/" + run + "/index.html"
        assert (docs / trial).read_text() == preview
        assert (out / trial).read_text().count('"arena:' + run + ':" + ') == 2
    result = (out / "reviews/proof/index.html").read_text()
    raw = "https://raw.githubusercontent.com/susuky/productive-ui/fixture-revision-318/"
    assert raw + "docs/reviews/proof/shots/desktop.png?v=1&amp;mode=full#open" in result
    for name in ("desktop.png", "mobile.jpg", "portrait.webp"):
        assert not (out / ("reviews/proof/shots/" + name)).exists(), name
        assert raw + "docs/reviews/proof/shots/" + name in result, name
    assert 'srcset="' + raw + 'docs/reviews/proof/shots/mobile.jpg,' + raw + 'docs/reviews/proof/shots/portrait.webp 2x"' in result
    checks.append("HTML src, href, srcset (including adjacent candidates), data attrs, poster and object downloads use exact revision URLs")
    assert data in result and '"body":"shots/desktop.png"' in result
    assert not (out / "reviews/proof/record.json").exists()
    assert not (out / "reviews/proof/controller.mjs").exists()
    assert raw + "docs/reviews/proof/record.json" in result
    assert raw + "docs/reviews/proof/controller.mjs" in result
    assert (docs / "reviews/proof/record.json").read_text() == json.dumps({"longBody": "Do not alter shots/desktop.png", "image": data})
    assert (docs / "reviews/proof/controller.mjs").read_text() == controller
    checks.append("non-runtime records and Node controllers remain verbatim in Git; public download links use original source")
    md = (out / "reviews/proof/README.md").read_text()
    assert raw + "docs/reviews/proof/shots/desktop.png" in md
    assert '[wide]: ' + raw + "docs/reviews/proof/shots/portrait.webp" in md
    assert '![Code](shots/desktop.png)' in md
    checks.append("Markdown links, images, reference destinations and embedded HTML rewrite while fenced code stays unchanged")
    assert not (out / "reviews/proof/exports/native.json").exists()
    assert not (out / "reviews/proof/exports/events.jsonl").exists()
    assert not (out / "reviews/proof/archive.zip").exists()
    assert (docs / "reviews/proof/exports/native.json").read_text() == native
    assert raw + "docs/reviews/proof/archive.zip?download=1#file" in result
    checks.append("large native JSON/JSONL and ZIP stay in original source; download query and fragment survive")
    for name in ("shots/css-inline.png", "shots/css-file.png", "shots/dynamic.png", "runtime/input.json", "runtime/data-photo.png", "runtime/module.png", "source/app/photo.png", "candidate/generated-name.png"):
        assert (out / ("reviews/proof/" + name)).read_bytes() == (docs / ("reviews/proof/" + name)).read_bytes(), name
    checks.append("CSS, inline scripts, browser module imports, fetched JSON references and application subtrees retain required local assets")
    assert "const evidence='" + raw + "evidence/sample/'" in result
    assert 'href="https://github.com/susuky/productive-ui/tree/fixture-revision-318/evidence/sample/"' in result
    checks.append("directory navigation uses a GitHub tree URL; dynamic comparison prefix retains exact revision raw URL")
    assert 'content="noindex,follow"' in result and 'content="index"' not in result
    assert "noindex" not in (out / "index.html").read_text()
    checks.append("existing sitemap/indexing policy preserved")
    if "--browser" in sys.argv:
        browser = subprocess.run(["node", str(browser_verifier.resolve()), str(out)], text=True, capture_output=True)
        assert browser.returncode == 0, browser.stderr + browser.stdout
        checks.extend(json.loads(browser.stdout)["checks"])
    historical_url = raw + "docs/arena/images/prior/desktop.png"
    assert not (out / "arena/images/prior/desktop.png").exists()
    assert (docs / "arena/images/prior/desktop.png").read_bytes() == b"historical screenshot"
    assert not (out / "arena/images/transfer/current.webp").exists()
    current_url = raw + "docs/arena/images/transfer/current.webp"
    assert current_url in (out / "arena/index.html").read_text()
    assert current_url in (out / "arena/data.js").read_text()
    assert historical_url in (out / "arena/index.html").read_text()
    assert historical_url in (out / "arena/data.js").read_text()
    initial = (out / "arena/v08/batch-data.js").read_text()
    assert historical_url in initial and current_url in initial
    assert (docs / "arena/v08/batch-data.js").read_text() == initial_entries
    checks.append("initial Queue previews resolve from the Arena page, including batch data stored in its v08 subdirectory")
    public_run = json.loads((out / "arena/runs/prior.json").read_text())
    assert public_run["screenshots"]["desktop"] == historical_url
    assert public_run["activeScreenshots"]["mobile"] == current_url
    assert public_run["summary"] == original_run["summary"]
    assert json.loads((docs / "arena/runs/prior.json").read_text()) == original_run
    checks.append("all Arena captures stay in Git; HTML, runtime data and downloadable records point to their fixed revision")
    for phase in ("before", "after"):
        relative = "cases/products/example/" + phase + ".png"
        assert not (out / relative).exists()
        assert (docs / relative).read_bytes() == ("original product " + phase).encode()
        assert raw + "docs/" + relative in (out / "cases/product-data.js").read_text()
    assert (docs / "cases/product-data.js").read_text() == case_data
    checks.append("product comparison captures stay in Git; browser module points to original before/after images at a fixed revision")
    for file in ("proof.css.map", "main.mjs.map"):
        assert not (out / "assets" / file).exists()
        assert (docs / "assets" / file).read_text() == generated_map
    assert raw + "docs/assets/proof.css.map" in (out / "assets/proof.css").read_text()
    assert raw + "docs/assets/main.mjs.map" in (out / "assets/main.mjs").read_text()
    checks.append("generated JS and CSS maps stay in Git; browser debugging comments resolve to the exact revision")
    for run in audio_runs[:2]:
        base = "../../../../shared/audiomass/"
        for name, sample in samples.items():
            assert (docs / run / name).read_bytes() == (out / run / base / name).read_bytes() == sample
            assert not (out / run / name).exists()
        assert base in (out / run / "dist/wavesurfer.js").read_text()
        multi = (out / run / "multitrack.js").read_text()
        assert base + "mp3/multi/" in multi and base + "test.mp3" in multi
        assert "window.open('about.html');app.engine.LoadSample('test.mp3');" in (out / run / "ui.js").read_text()
        assert base + "about/demo.mp4" in (out / run / "about.html").read_text()
    assert (out / audio_runs[-1] / "test.mp3").read_bytes() == b"custom"
    assert base not in (out / audio_runs[-1] / "dist/wavesurfer.js").read_text()
    checks.append("AudioMass previews share identical local media, preserve sample names and keep changed recordings separate")
    actual = sum(p.stat().st_size for p in out.rglob("*") if p.is_file())
    assert actual == report["publishedBytes"]
    checks.append("reported publishedBytes equals actual emitted files")
    print(json.dumps({"passed": len(checks), "checks": checks, "fixturePublishedBytes": actual, "fixtureArchivedFiles": report["archiveFilesKeptInRepository"]}, indent=2))
