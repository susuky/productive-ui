from pathlib import Path
import json, re, subprocess, datetime
repo=Path('/home/nvidia/ping/productive-ui')
candidate=repo/'.artifacts/skill-breadth-35/productive-ui'
evidence=repo/'evidence/v08/skill-breadth-35'
p=candidate/'scripts/design-catalog.py'
s=p.read_text()
start=s.index('        with urllib.request.urlopen(asset["asset_url"]')
end=s.index('    (output / "ATTRIBUTION.json")',start)
s=s[:start]+'        attribution["assets"].append(download_asset(asset, output))\n'+s[end:]
insert='''def download_asset(asset, output):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", asset["id"]):
        raise ValueError("Use a lowercase asset ID with optional hyphens.")
    with urllib.request.urlopen(asset["asset_url"], timeout=45) as response:
        content = response.read()
        content_type = response.headers.get_content_type()
        resolved_url = response.geturl()
    extension = {"image/jpeg":".jpg", "image/png":".png", "image/webp":".webp", "image/svg+xml":".svg"}.get(content_type)
    if not extension:
        raise ValueError("Asset provider returned an unsupported image format: " + content_type)
    filename = asset["id"] + extension
    (output / filename).write_bytes(content)
    return {**asset, "local_file":filename, "downloaded_at":datetime.now(timezone.utc).isoformat(),
            "resolved_url":resolved_url, "content_type":content_type, "bytes":len(content)}

def acquire(args):
    asset = json.loads(Path(args.record).read_text())
    for key in ["id", "title", "creator", "source", "license", "license_url", "asset_url"]:
        if not asset.get(key):
            raise ValueError("Asset record needs " + key)
    output = Path(args.out)
    output.mkdir(parents=True, exist_ok=True)
    downloaded = download_asset(asset, output)
    attribution_path = output / "ATTRIBUTION.json"
    attribution = json.loads(attribution_path.read_text()) if attribution_path.exists() else {"assets":[]}
    attribution["assets"] = [a for a in attribution.get("assets",[]) if a["id"] != asset["id"]] + [downloaded]
    attribution_path.write_text(json.dumps(attribution, ensure_ascii=False, indent=2) + "\\n")
    print(json.dumps({"status":"acquired","out":str(output),"asset":downloaded}, ensure_ascii=False, indent=2))

'''
s=s.replace('def materialize(args):',insert+'def materialize(args):')
s=s.replace('    args = parser.parse_args()','    acquire_parser = commands.add_parser("acquire")\n    acquire_parser.add_argument("--record", required=True)\n    acquire_parser.add_argument("--out", required=True)\n    args = parser.parse_args()')
s=s.replace('{"search":search, "materialize":materialize}', '{"search":search, "materialize":materialize, "acquire":acquire}')
compile(s,str(p),'exec')
p.write_text(s)
record={"id":"coffee-interior","kind":"asset","title":"Coffee shop with a coffee machine and lights","creator":"Roman Denisenko","source":"https://unsplash.com/photos/a-coffee-shop-with-a-coffee-machine-and-lights-UPTYzwX3QME","license":"Unsplash License","license_url":"https://unsplash.com/license","asset_url":"https://images.unsplash.com/photo-1645677020082-721a854c24f2?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=80&w=1600","alt":"An espresso counter framed by warm pendant lights and the cafe's service bar.","intended_crop":"Keep the espresso counter and pendant lights together; choose a tighter phone frame after rendering.","source_read_at":datetime.datetime.now(datetime.timezone.utc).isoformat(),"source_read_method":"Current primary photograph and license pages opened with web retrieval."}
(evidence/'catalog/coffee-interior-source.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
cmd=['python3',str(p),'acquire','--record',str(evidence/'catalog/coffee-interior-source.json'),'--out',str(evidence/'catalog/licensed-photograph')]
result=subprocess.run(cmd,cwd=repo,capture_output=True,text=True,timeout=70)
(evidence/'catalog/photograph-acquisition.json').write_text(json.dumps({"args":cmd,"exit":result.returncode,"stdout":result.stdout,"stderr":result.stderr},ensure_ascii=False,indent=2)+'\n')
print('PHOTO',result.returncode,result.stdout[-3500:],result.stderr)
ref=candidate/'references/brand-production.md'
text=ref.read_text()
needle="Use an image-generation tool when"
addition='''After reading the selected source and license, put the actual record in a local JSON file. Include `id`, `title`, `creator`, `source`, `license`, `license_url`, and the selected image's `asset_url`; add its intended crop and alt text. Download that specific asset and append its record to the existing kit:

```sh
python3 scripts/design-catalog.py acquire --record project/assets/hero-source.json \\
  --out project/public/brand
```

The command uses the supplied provenance, records the actual download and keeps the other assets' attribution. Choose the rights and source by inspecting the original provider page before writing the record.

'''
ref.write_text(text.replace(needle,addition+needle))
