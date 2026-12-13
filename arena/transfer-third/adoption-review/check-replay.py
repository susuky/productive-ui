from pathlib import Path
import sys,json
root=Path(sys.argv[1]).resolve()
read=lambda x:json.loads(x.read_text())
for name in ('kitchen-batch','room-ledger','json-notes'):
    base=root/name
    info=read(base/'comparison.json')
    count=0
    for group in info['groups']:
        assert all(entry['state']=='ready' and (base/entry['entry']).is_file() for entry in group['entries'])
        count+=len(group['entries'])
    review=base/'review'
    saved=review/'group-3'/'recorded'
    if name=='kitchen-batch':
        for item in ['downloads','operations','parsed.json']:
            assert (saved/item).exists() and not (review/'group-3'/item).exists()
    remaining=[str(p.relative_to(base)) for p in review.rglob('*.cjs') if '/home/nvidia/' in p.read_text() or 'chromium-1255' in p.read_text()]
    print(name,count,'available','viewports',len(info['viewports']),'review notes',len(list(review.glob('group-*/review.md'))),'hard-coded machine paths',remaining,'recorded',saved.exists())
