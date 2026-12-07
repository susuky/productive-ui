from pathlib import Path
import json, shutil, difflib
from datetime import datetime, timezone
repo=Path("/home/nvidia/ping/productive-ui")
D=repo/"docs/reviews/v08/skill-evolution-125"
E=repo/"evidence/v08/skill-evolution-125"
W=repo/".artifacts/skill-evolution-125"
proof=D/"material-proof"
proof.mkdir(exist_ok=True)
for source in (W/"live-media").iterdir():
    if source.is_file():
        target=proof/source.name
        assert not target.exists(), str(target)
        shutil.copy2(source,target)
(proof/"index.html").write_text("""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Coffee — local material study</title><link rel="stylesheet" href="brand.css">
<style>
*{box-sizing:border-box}html{color-scheme:light}body{margin:0;background:var(--color-background);color:var(--color-text);font:1rem/1.55 var(--type-body)}a{color:inherit;text-underline-offset:.18em}a:focus-visible{outline:3px solid currentColor;outline-offset:4px}header{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1.25rem clamp(1.25rem,4vw,4rem);border-bottom:1px solid var(--color-border)}header p{margin:0;font-weight:650;letter-spacing:.04em}header a{display:inline-flex;align-items:center;min-height:44px}main{max-width:1600px;margin:auto;padding:clamp(1.25rem,4vw,4rem)}.study{display:grid;grid-template-columns:minmax(230px,1fr) minmax(0,2fr);gap:clamp(2rem,5vw,5rem);align-items:center}h1,h2{font-family:var(--type-display);font-weight:400;line-height:1.02;margin:0 0:1rem;text-wrap:balance}h1{font-size:clamp(3.7rem,6.8vw,7rem);margin:0 0 1.5rem;letter-spacing:-.045em}h2{font-size:clamp(2.5rem,4vw,4rem);margin:0 0 1.25rem;letter-spacing:-.025em}.intro p{max-width:26ch}.intro>a{display:inline-flex;align-items:center;min-height:44px;margin-top:1rem;font-weight:600}figure{margin:0;min-width:0}figure img{display:block;width:100%;object-fit:cover;object-position:50% 50%;height:auto}.beans img{aspect-ratio:1.18;height:auto}.cup img{aspect-ratio:1.5;height:auto}figcaption{padding-top:.75rem;font-size:.8125rem;line-height:1.6;overflow-wrap:anywhere}.context{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(2rem,6vw,6rem);align-items:center;margin-top:clamp(3rem,7vw,7rem);padding-top:clamp(2rem,4vw,4rem);border-top:1px solid var(--color-border)}.context p{max-width:38ch}footer{max-width:1600px;margin:0 auto;padding:0 clamp(1.25rem,4vw,4rem) 2rem;font-size:.8125rem}footer p{margin:0;padding-top:1.25rem;border-top:1px solid var(--color-border)}@media(max-width:700px){.study,.context{grid-template-columns:minmax(0,1fr);gap:1.5rem}.intro p{max-width:34ch}.intro>a{margin-top:0}.beans img{aspect-ratio:.95;object-position:48% 50%}.context{margin-top:3rem}.context .copy{grid-row:1}.cup img{aspect-ratio:1.1;object-position:46% 50%}h1{max-width:7ch}header{padding-block:.5rem}}
</style></head><body><header><p>Coffee</p><a href="#credits">Image credits</a></header>
<main><section class="study"><div class="intro"><h1>Roast,<br>close up.</h1><p>Warm brown surfaces, split seams, and a field of small, irregular shapes.</p><a href="#table">At the table ↓</a></div>
<figure class="beans"><img src="commons-41936.jpg" width="1600" height="1200" alt="A close-up field of roasted coffee beans, with textured brown surfaces and pale split seams"><figcaption><a href="https://commons.wikimedia.org/wiki/File:Roasted_coffee_beans.jpg">Roasted coffee beans</a> · MarkSweep · <a href="https://commons.wikimedia.org/wiki/File:Roasted_coffee_beans.jpg">Public domain</a></figcaption></figure></section>
<section class="context" id="table"><figure class="cup"><img src="commons-120779446.jpg" width="1920" height="1280" alt="An espresso in a white cup on a dark saucer, with a spoon and wrapped packets on a wooden table"><figcaption><a href="https://commons.wikimedia.org/wiki/File:Cup_of_espresso_02.jpg">Cup of espresso 02</a> · Kritzolina · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption></figure><div class="copy"><h2>At the table.</h2><p>A white cup and dark saucer set the espresso against the grain of a wooden table. The surrounding packets remain part of the original scene.</p></div></section></main>
<footer id="credits"><p>Local material study. Original image files are unchanged; the layout uses responsive CSS crops. The espresso photograph and its displayed crops retain CC BY-SA 4.0. Complete source records: <a href="ATTRIBUTION.json">ATTRIBUTION.json</a>.</p></footer></body></html>
""".replace("margin:0 0:1rem","margin:0 0 1rem"))
(proof/"README.md").write_text("""# Local material study

Open index.html directly. Every image, token, stylesheet, and material is local. The page is a source-and-crop specimen, with no commerce or fictional business claims.

The original image files are unchanged. Responsive CSS uses the coffee-bean photograph as the main material and the cup photograph as secondary context. The original cup includes branded packets, retained in its context; the selection note does not treat this as supplied product photography.

- Roasted coffee beans, MarkSweep, public domain: https://commons.wikimedia.org/wiki/File:Roasted_coffee_beans.jpg
- Cup of espresso 02, Kritzolina, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Cup_of_espresso_02.jpg
- Espresso license: https://creativecommons.org/licenses/by-sa/4.0/

The espresso photograph and displayed crops retain CC BY-SA 4.0. The complete original provider metadata, source page, terms, acquired URL, download time, and byte count are in ATTRIBUTION.json. This page's original markup and procedural material use the repository's MIT license.
""")
reference=repo/"skills/productive-ui/references/brand-production.md"
pre=E/"preimages/references/brand-production.md"; pre.parent.mkdir(parents=True,exist_ok=True); assert not pre.exists();shutil.copy2(reference,pre)
text=reference.read_text()
old="For photographs, choose a specific result through the available image/search provider, inspect the original image and its current provider terms, then download the chosen asset into the product."
new="""For photographs, search for the actual subject through the built-in Commons route. It returns the original provider metadata, creator, source page, current license and selected image URL without an API key:

\x60\x60\x60sh
python3 scripts/design-catalog.py photos coffee beans --limit 6 --width 1600 \\
  --out project/assets/coffee-sources.json
python3 scripts/design-catalog.py acquire --record project/assets/coffee-sources.json \\
  --id commons-41936 --out project/public/brand
\x60\x60\x60

Read the result's source page and license, then inspect the actual image before choosing its ID. Search results describe subjects; choose the main image by composition, light, subject relevance and useful negative space. Check desktop and phone crops. Visible third-party packaging, a distracting setting or an unsuitable focal point can make an otherwise usable photograph a secondary reference. Keep that decision in development notes. A requested preview width is the provider request; inspect the downloaded file's actual intrinsic dimensions.

The command preserves the provider's full metadata and reports missing provenance. When Commons explicitly marks an image public domain but supplies no separate license URL, the source page is retained as the declaration location. The requester identifies Productive UI and its repository according to the [Wikimedia User-Agent policy](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy). Provider documentation: [Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo) and [Commons reuse](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia).

For another provider, choose a specific result through its available image/search route, inspect the original image and its current provider terms, then download the chosen asset into the product."""
assert text.count(old)==1
text=text.replace(old,new)
old2="The command uses the supplied provenance, records the actual download and keeps the other assets' attribution. Choose the rights and source by inspecting the original provider page before writing the record."
new2=old2+" Re-running \x60materialize\x60 in the same brand directory updates the style and retains the complete acquired asset records; selecting another asset replaces only that asset's matching ID. Keep the readable credits and license alongside the image in the final product when its terms require them."
assert text.count(old2)==1
text=text.replace(old2,new2)
dest=E/"candidate/references/brand-production.md";dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(text)
selection={"recordedAt":datetime.now(timezone.utc).isoformat(),"rootInspectedOriginalImages":True,"main":{"id":"commons-41936","role":"primary material","reason":"A full field of tactile shapes supports tight desktop and phone crops without relying on a separate scene."},"secondary":{"id":"commons-120779446","role":"context photograph","reason":"The visible branded packets belong to the original cafe scene; retained as context rather than treated as supplied brand-product photography."},"proof":"docs/reviews/v08/skill-evolution-125/material-proof/index.html","originalImageFilesUnmodified":True,"crops":"Responsive CSS object-fit cover; desktop50%50%; phone beans48%50%, cup46%50%."}
(E/"selection-and-crops.json").write_text(json.dumps(selection,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"proofFiles":[p.name for p in proof.iterdir()],"referenceCandidate":str(dest),"shippingChanged":False,"recordedAt":selection["recordedAt"]},indent=2))
