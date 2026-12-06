catalogdir=evidence/"catalog"
catalogdir.mkdir(exist_ok=True)
results=[]
for query in [["editorial","nature","--kind","style"],["javafx","keyboard","--kind","stack","--version","21"],["react-native","accessibility","--kind","stack","--version","0.88"],["art","ocean","--kind","asset"]]:
 r=subprocess.run([sys.executable,str(candidate/"scripts/design-catalog.py"),"search",*query],capture_output=True,text=True)
 results.append({"args":query,"exit":r.returncode,"result":json.loads(r.stdout),"stderr":r.stderr})
for style,asset in [("field-notes","cypress-landscape"),("ink-lab",None),("coastal-index","great-wave"),("museum-card","venice-light")]:
 args=[sys.executable,str(candidate/"scripts/design-catalog.py"),"materialize","--style",style,"--out",str(catalogdir/style)]
 if asset:args+=["--asset",asset]
 r=subprocess.run(args,capture_output=True,text=True,timeout=80)
 results.append({"args":args[2:],"exit":r.returncode,"stdout":r.stdout,"stderr":r.stderr})
 print("kit",style,r.returncode,r.stderr[-250:],flush=True)
save_json(catalogdir/"actual-runs.json",results)
# Validate all original style tokens through the established DTCG exporter; do not add a parallel token system.
spec=__import__("importlib.util",fromlist=["spec_from_file_location"])
loader=spec.spec_from_file_location("catalog",candidate/"scripts/design-catalog.py")
catalog_module=spec.module_from_spec(loader);loader.loader.exec_module(catalog_module)
exporter_spec=spec.spec_from_file_location("exporter",candidate/"scripts/export-design-system.py")
exporter=spec.module_from_spec(exporter_spec);exporter_spec.loader.exec_module(exporter)
styles=[e for e in catalog_module.entries() if e["kind"]=="style"]
token_results=[]
def lum(h):
 c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
 return sum(v*w for v,w in zip([x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in c],[.2126,.7152,.0722]))
for style in styles:
 document,css=exporter.export(catalog_module.kit_tokens(style))
 ink,bg,accent=[lum(style["colors"][k]) for k in ["text","background","accent"]]
 ratio=lambda a,b:(max(a,b)+.05)/(min(a,b)+.05)
 token_results.append({"id":style["id"],"tokens":len(dict(exporter.tokens(document))),"text_contrast":ratio(ink,bg),"action_contrast":ratio(accent,bg),"passes_4_5":min(ratio(ink,bg),ratio(accent,bg))>=4.5})
save_json(catalogdir/"token-color-results.json",token_results)
print("tokens",len(token_results),"contrast failures",[r for r in token_results if not r["passes_4_5"]])
