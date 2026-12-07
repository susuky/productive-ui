"""Prepare a small extension to the existing material tool; no additional installed Skill."""
from pathlib import Path
from datetime import datetime,timezone
import json,shutil,difflib
R=Path('/home/nvidia/ping/productive-ui');S=R/'skills/productive-ui'
D=R/'docs/reviews/v08/skill-evolution-125';E=R/'evidence/v08/skill-evolution-125';W=R/'.artifacts/skill-evolution-125'
for p in (D,E/'preimages/scripts',E/'candidate/scripts',W/'candidate/scripts',W/'before/scripts'):p.mkdir(parents=True,exist_ok=True)
source=S/'scripts/design-catalog.py'
before=source.read_text();(E/'preimages/scripts/design-catalog.py').write_text(before)
after=before.replace('import urllib.request\n','import urllib.request\nimport urllib.parse\nfrom html.parser import HTMLParser\n',1)
addition='''class MetadataText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)


def plain_metadata(value):
    parser = MetadataText()
    parser.feed(value or "")
    return " ".join(" ".join(parser.parts).split())


def photos(args):
    """Find specific photographic subjects with the provider's original attribution."""
    query = " ".join(args.query)
    if not 1 <= args.limit <= 50:
        raise ValueError("Commons supports 1 to 50 results per request.")
    params = {
        "action": "query", "format": "json", "formatversion": 2,
        "generator": "search", "gsrsearch": query + " filetype:bitmap",
        "gsrnamespace": 6, "gsrlimit": args.limit, "prop": "imageinfo",
        "iiprop": "url|size|mime|thumbmime|extmetadata", "iiurlwidth": args.width,
        "iiextmetadatafilter": "Artist|Credit|Attribution|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Restrictions|ImageDescription"
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={
        "User-Agent": "ProductiveUI/0.8 (+https://github.com/susuky/productive-ui)"
    })
    with urllib.request.urlopen(request, timeout=45) as response:
        data = json.load(response)
    if "error" in data:
        raise ValueError(data["error"].get("info", str(data["error"])))
    results = []
    for page in sorted(data.get("query", {}).get("pages", []), key=lambda item: item.get("index", 0)):
        if not page.get("imageinfo"):
            continue
        info = page["imageinfo"][0]
        metadata = info.get("extmetadata", {})
        def value(key):
            return plain_metadata(metadata.get(key, {}).get("value", ""))
        record = {
            "id": "commons-" + str(page["pageid"]),
            "title": page["title"].removeprefix("File:"),
            "description": value("ImageDescription"),
            "creator": value("Artist"),
            "source": info["descriptionurl"],
            "license": value("LicenseShortName"),
            "license_url": value("LicenseUrl"),
            "asset_url": info.get("thumburl", info["url"]),
            "original_url": info["url"],
            "source_width": info["width"], "source_height": info["height"],
            "requested_preview_width": args.width,
            "source_mime": info.get("mime"),
            "credit": value("Credit"), "attribution": value("Attribution"),
            "usage_terms": value("UsageTerms"),
            "attribution_required": value("AttributionRequired"),
            "restrictions": value("Restrictions"),
            "provider": "Wikimedia Commons", "provider_page_id": page["pageid"],
            "provider_metadata": metadata
        }
        record["missing_provenance"] = [key for key in ("creator", "license", "license_url") if not record[key]]
        results.append(record)
    result = {
        "query": query, "provider": "Wikimedia Commons", "request_url": url,
        "retrieved_at": datetime.now(timezone.utc).isoformat(), "results": results,
        "next_action": "Inspect the original source, license and image. Choose a subject and crop that fit the product; acquire the selected ID into its local brand directory."
    }
    rendered = json.dumps(result, ensure_ascii=False, indent=2) + "\\n"
    if args.out:
        output = Path(args.out)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(rendered)
    print(rendered, end="")


'''
assert '\ndef rgb(value):' in after
after=after.replace('\ndef rgb(value):','\n'+addition+'def rgb(value):',1)
needle='''    asset = json.loads(Path(args.record).read_text())
    for key in ["id", "title", "creator", "source", "license", "license_url", "asset_url"]:
'''
repl='''    asset = json.loads(Path(args.record).read_text())
    if args.id:
        asset = next((item for item in asset.get("results", []) if item["id"] == args.id), None)
        if asset is None:
            raise ValueError("The selected asset ID is absent from this search result.")
    for key in ["id", "title", "creator", "source", "license", "license_url", "asset_url"]:
'''
assert needle in after;after=after.replace(needle,repl,1)
needle='''    attribution = {"style": args.style, "material": {"creator":"Productive UI", "license":"MIT", "source":"Original procedural SVG in this package"}, "assets":[]}
'''
repl='''    attribution_path = output / "ATTRIBUTION.json"
    attribution = json.loads(attribution_path.read_text()) if attribution_path.exists() else {"assets":[]}
    attribution.update({"style": args.style, "material": {"creator":"Productive UI", "license":"MIT", "source":"Original procedural SVG in this package"}})
'''
assert needle in after;after=after.replace(needle,repl,1)
needle='''        attribution["assets"].append(download_asset(asset, output))
'''
repl='''        downloaded = download_asset(asset, output)
        attribution["assets"] = [item for item in attribution.get("assets", []) if item["id"] != asset["id"]] + [downloaded]
'''
assert needle in after;after=after.replace(needle,repl,1)
needle='''    acquire_parser.add_argument("--out", required=True)
    args = parser.parse_args()
    {"search":search, "materialize":materialize, "acquire":acquire}[args.command](args)
'''
repl='''    acquire_parser.add_argument("--out", required=True)
    acquire_parser.add_argument("--id", help="Selected ID from a saved photos result; omit for one authored asset record.")
    photo_parser = commands.add_parser("photos", help="Search Commons for the actual photographic subject and its attribution.")
    photo_parser.add_argument("query", nargs="+")
    photo_parser.add_argument("--limit", type=int, default=6)
    photo_parser.add_argument("--width", type=int, default=1600, help="Requested provider thumbnail width.")
    photo_parser.add_argument("--out", help="Save results for acquire --record ... --id ...")
    args = parser.parse_args()
    {"search":search, "materialize":materialize, "acquire":acquire, "photos":photos}[args.command](args)
'''
assert needle in after;after=after.replace(needle,repl,1)
compile(after,str(E/'candidate/scripts/design-catalog.py'),'exec')
(E/'candidate/scripts/design-catalog.py').write_text(after)
(D/'candidate.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/skills/productive-ui/scripts/design-catalog.py',tofile='b/skills/productive-ui/scripts/design-catalog.py')))
for phase,version in [('before','preimages'),('candidate','candidate')]:
    base=W/phase
    (base/'data').symlink_to(S/'data',target_is_directory=True)
    (base/'scripts/export-design-system.py').symlink_to(S/'scripts/export-design-system.py')
    shutil.copy2(E/version/'scripts/design-catalog.py',base/'scripts/design-catalog.py')
(E/'candidate-prepared.json').write_text(json.dumps({'recordedAt':datetime.now(timezone.utc).isoformat(),'shippingChanged':False,'newCommands':['photos'],'extendedCommands':['acquire --id'],'preservationFix':'Materialize retains already acquired asset attribution when changing the visual grammar.','source':str(source),'candidate':str(E/'candidate/scripts/design-catalog.py'),'additionalDependencies':[]},indent=2)+'\n')
print('CANDIDATE125_PREPARED',len(before.splitlines()),len(after.splitlines()),flush=True)
