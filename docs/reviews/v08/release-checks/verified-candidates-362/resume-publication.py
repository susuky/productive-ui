"""Resume publication 362 after preserving the existing public SEO head metadata."""
from pathlib import Path
import json, shutil
source=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/release-checks/verified-candidates-362/prepare-publication.py').read_text()
exec(source[:source.index('before={}')])
before={name:(E/'source-before'/name).read_text() for name in maintained}
exec(source[source.index("skill=R/"):source.index("runtime=[]")])
runtime=[]
for product,slug in [('cue','cue-desk'),('shoe','shoe-bench')]:
    base=R/'docs/reviews/v08/cue-shoe-refinement-346'/product
    for p in sorted((base/'source').iterdir()):
        if not p.is_file(): continue
        target=R/'docs/apps'/slug/p.name
        baseline=(base/'before-source'/p.name).read_bytes()
        saved=E/'source-before'/target.relative_to(R)
        old=saved.read_bytes() if saved.exists() else target.read_bytes()
        candidate=p.read_bytes()
        metadata=''
        if old!=baseline:
            assert p.name=='index.html',str(target)
            original_head,original_body=old.decode().split('</head>',1)
            baseline_head,baseline_body=baseline.decode().split('</head>',1)
            assert original_head.startswith(baseline_head) and original_body==baseline_body,str(target)
            metadata=original_head[len(baseline_head):]
            assert 'rel="canonical"' in metadata and 'application/ld+json' in metadata
            integrated=candidate.decode().replace('</head>',metadata+'</head>',1).encode()
        else:
            integrated=candidate
        assert target.read_bytes() in (old,integrated,candidate),str(target)+' changed since preparation'
        if not saved.exists():
            saved.parent.mkdir(parents=True,exist_ok=True)
            saved.write_bytes(old)
        target.write_bytes(integrated)
        runtime.append({'path':str(target.relative_to(R)),'candidate':str(p.relative_to(R)),'completeBytesEqual':integrated==candidate,'applicationBodyEqual':integrated.decode().split('</head>',1)[-1]==candidate.decode().split('</head>',1)[-1] if p.suffix=='.html' else integrated==candidate,'publicDiscoveryMetadataPreserved':bool(metadata) if p.suffix=='.html' else None,'changed':old!=integrated})
(E/'runtime-integration.json').write_text(json.dumps(runtime,indent=2))
tail=source[source.index('fresh_en='):]
tail=tail.replace('The live static products now use these exact operated sources.','The live static products use the operated application sources with their existing discovery metadata preserved.')
tail=tail.replace('公開靜態產品已採用同一份實測來源。','公開靜態產品採用實測的程式、樣式與畫面內容，並保留既有搜尋與結構化資料標記。')
tail=tail.replace('novice-product-cold-345/phase2/).','novice-product-cold-345/phase2/adoption-review.md).')
exec(tail)
