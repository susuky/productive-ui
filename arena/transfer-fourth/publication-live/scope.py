from links import *
from collections import Counter
rows=[v for p in sorted(O.glob('fetch-*.json')) for v in read(p)]
def check(v):
    p=Path(v['local']);model=p.parts[3];prefix='"arena:'+model+':" + ';s=p.read_text()
    r,b=fetch(v['url']);body=b.decode();
    calls=re.findall(r'\b(?:local|session)Storage\.(?:getItem|setItem|removeItem)\s*\(',s)
    unscoped=[a for a in re.findall(r'\b(?:local|session)Storage\.(?:getItem|setItem|removeItem)\s*\([^\n]{1,75}',body) if not a.split('(',1)[1].startswith(prefix)]
    clean=body.replace(prefix,'');bridge='<script>\n(() => {\n  const prefix = "arena:'+model+':";'
    bridgePresent=bridge in clean
    if bridgePresent:clean=clean[:clean.index(bridge)]+clean[clean.index('</script>',clean.index(bridge))+len('</script>'):]
    clean=clean.replace('\n<meta name="robots" content="noindex,follow">\n','')
    if clean!=s:
        (O/'isolation'/('observed-'+model+'-'+p.name)).write_text(body)
    return dict(page=v['url'],id=model,relative=str(p),status=r['status'],calls=calls,scopedCount=body.count(prefix),unscoped=unscoped,bridgePresent=bridgePresent,noOtherChange=clean==s)
scopes=pool(check,[v for v in rows if '/candidates/' in v['url'] and not v['same']])
write('isolation/storage-access.json',scopes)
print('Scope',len(scopes),Counter(c for r in scopes for c in r['calls']),sum(r['scopedCount'] for r in scopes),len(set(r['id'] for r in scopes)),sum(r['bridgePresent'] for r in scopes))
print('Unexpected',[(r['relative'],r['unscoped']) for r in scopes if not r['noOtherChange'] or r['unscoped']])
print('Complete validation',[(v['id'],v['live']['showsImported'],v['frozen']['showsImported']) for v in read(O/'transfer-session/compare.json')])
