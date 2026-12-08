from pathlib import Path
import json, shutil, re, datetime
repo = Path('/home/nvidia/ping/productive-ui')
source = repo/'docs/reviews/v08/ordinary-refinement-309/source'
candidate = repo/'.artifacts/integration-318-exact-source'
D = repo/'docs/reviews/v08/interface-refinement-319'
E = repo/'evidence/v08/interface-refinement-319'
A = repo/'.artifacts/interface-refinement-319'
for p in (D,E,A): p.mkdir(parents=True,exist_ok=True)
copied = []
def copy_file(src,dst):
    dst.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(src,dst)
    dst.chmod(0o644)
    copied.append({'source':str(src.relative_to(repo)),'candidate':str(dst.relative_to(candidate)),'bytes':dst.stat().st_size})
def copy_tree(src,dst):
    for p in sorted(src.rglob('*')):
        if p.is_file(): copy_file(p,dst/p.relative_to(src))
for relative in ('demo','studies/borrowed-workshop/candidate-v2','studies/borrowed-workshop/brand'):
    copy_tree(source/'276/docs'/relative,candidate/'docs'/relative)
for relative in ('studies/borrowed-workshop/fixture.json','assets/fonts/manrope-latin.woff2'):
    copy_file(source/'276/docs'/relative,candidate/'docs'/relative)
for relative in ('studies/morrow-press','studies/plain-brief-photography','studies/frame-studio','studies/plain-brief-bookshop/refinement-18'):
    for p in sorted((source/'277/docs'/relative).iterdir()):
        if p.is_file(): copy_file(p,candidate/'docs'/relative/p.name)
    assets = source/'277/docs'/relative/'assets'
    if assets.is_dir(): copy_tree(assets,candidate/'docs'/relative/'assets')
(E/'source-promotion.json').write_text(json.dumps({'source':'Frozen ordinary-refinement-309','destination':str(candidate),'copied':copied},indent=2)+'\n')
controller = (repo/'docs/reviews/v08/ordinary-refinement-309/controller.cjs').read_text()
old = "const root=process.cwd(),D=path.join(root,'docs/reviews/v08/ordinary-refinement-309'),E=path.join(root,'evidence/v08/ordinary-refinement-309'),A=path.join(root,'.artifacts/ordinary-refinement-309');"
new = "const root=process.cwd(),D=path.join(root,'docs/reviews/v08/interface-refinement-319'),E=path.join(root,'evidence/v08/interface-refinement-319'),A=path.join(root,'.artifacts/interface-refinement-319');"
assert old in controller
controller=controller.replace(old,new,1)
start=controller.index('async function startServers()')
end=controller.index('async function startChrome(',start)
server=r"""async function startServers(){
 for(const [variant,r,port,relative] of [
 ['before','276',26340,'docs/reviews/v08/ordinary-refinement-309/source/276/docs'],
 ['before','277',26341,'docs/reviews/v08/ordinary-refinement-309/source/277/docs'],
 ['after','all',26342,'.artifacts/integration-318-exact-source/docs']]){
 const out=fs.openSync(path.join(E,'server-'+variant+'-'+r+'.log'),'a'),dir=path.join(root,relative);
 const child=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',dir],{stdio:['ignore',out,out]});
 servers.push(child);log('server-start',{pid:child.pid,port,variant,dir});
 child.on('exit',(code,signal)=>log('server-exit',{pid:child.pid,code,signal}));
 }await delay(600);
}
"""
controller=controller[:start]+server+controller[end:]
controller=controller.replace('26204','26343')
oldport="port=variant==='before'?(s.root==='276'?26200:26201):(s.root==='276'?26202:26203)"
newport="port=variant==='before'?(s.root==='276'?26340:26341):26342"
assert oldport in controller
controller=controller.replace(oldport,newport,1).replace('__reviewStyles309','__reviewStyles319')
(D/'controller.cjs').write_text(controller)
(D/'SCOPE.md').write_text("""# Interface refinement 319
The frozen 309 implementation remains unchanged. This isolated follow-up starts from its exact six runtime sources, promoted into the exact-source publication workspace.
Scope: Stillwork first-use composition; MANRI narrow image captions; Bookshop narrow featured-book layout; Borrowed visible first-response HTML.
Before: frozen ordinary-refinement-309. After: .artifacts/integration-318-exact-source/docs.
Ports: 26340, 26341 (before); 26342 (candidate); 26343 (owned Chrome).
Use the complete original reviewer inputs and actual native UI exports. Preserve first failures and screenshots.
""")
print(json.dumps({'copied':len(copied),'controller':str(D/'controller.cjs'),'bytes':sum(x['bytes'] for x in copied)}))
