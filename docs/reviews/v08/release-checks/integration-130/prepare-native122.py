from pathlib import Path
import json,subprocess
R=Path("/home/nvidia/ping/productive-ui")
D=R/"docs/reviews/v08/release-checks/integration-130";E=R/"evidence/v08/release-checks/integration-130"
old=R/"docs/reviews/v08/release-checks/integration-119"
(D/"canonical").mkdir(exist_ok=True)
common=(old/"canonical/common116.py").read_text().replace("integration-119","integration-130").replace("release-integration-119","release-integration-130").replace("canonical116","canonical122").replace("ordinary-evolution-116","ordinary-evolution-122").replace("refinement-8/","refinement-9/").replace("stillwork-B-final-offline-native.json","stillwork-B-offline-native.json").replace("'Workspace backup'","'Transfer'").replace("'Import backup'","'Import workspace'")
common+="""

def raw_differences(a,b,path=''):
 if type(a) is not type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  out=[]
  for key in sorted(set(a)|set(b)):
   child=(path+'.' if path else '')+str(key)
   if key not in a or key not in b:out.append({'path':child,'before':a.get(key),'after':b.get(key),'presentBefore':key in a,'presentAfter':key in b})
   else:out.extend(raw_differences(a[key],b[key],child))
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{'path':path,'before':a,'after':b}]
  return [item for i,(x,y) in enumerate(zip(a,b)) for item in raw_differences(x,y,path+'['+str(i)+']')]
 return [] if a==b else [{'path':path,'before':a,'after':b}]

def compare_complete(n,actual,expected,label):
 differences=raw_differences(expected,actual)
 allowed=['exportedAt'] if n in ['stillwork','bookshop'] else []
 write(label+'-full-raw-comparison',{'original':expected,'actual':actual,'differences':differences,'expectedEnvelopePaths':allowed,'completePayloadAndMetadataCompared':True})
 assert all(d['path'] in allowed for d in differences),differences
"""
(D/"canonical/common122.py").write_text(common)
replay=(old/"canonical/replay116.py").read_text().replace("native116","native122").replace("common116","common122").replace("CANONICAL116","CANONICAL122").replace("ordinary-evolution-116","ordinary-evolution-122")
replay=replay.replace("stillwork-B-reply.txt","stillwork-B-post-edit-reply.txt").replace("bookshop-B-receipt.txt","bookshop-B-post-edit-receipt.txt").replace("photography-B-inquiry.txt","photography-B-post-edit-inquiry.txt")
needle="  path=download(p,p.get_by_role('button',name='Download reply 1',exact=True),label+'-reply.txt')"
assert replay.count(needle)==1
replay=replay.replace(needle,"  navigate_sw(p,'Conversations');p.locator('[data-ticket=\\\"1\\\"]').click()\n"+needle)
# Every export is compared in full, including envelope differences.
for a,b in [
("    assert semantic(n,exported)==semantic(n,original[n])","    compare_complete(n,exported,original[n],n+'-canonical')\n    assert semantic(n,exported)==semantic(n,original[n])"),
("    assert semantic(n,actual)==semantic(n,original[n])","    compare_complete(n,actual,original[n],n+'-fresh')\n    assert semantic(n,actual)==semantic(n,original[n])")]:
 assert a in replay;replay=replay.replace(a,b,1)
needle="    assert semantic(n,exported)==semantic(n,original[n])"
# First canonical occurrence was already extended; identify the cold loop explicitly.
cold="    exported=export_native(p,n,n+'-cold.json')\n"+needle
assert replay.count(cold)==1
replay=replay.replace(cold,"    exported=export_native(p,n,n+'-cold.json')\n    compare_complete(n,exported,original[n],n+'-cold')\n"+needle,1)
replay=replay.replace("  assert p.url=='about:blank'","  assert p.url=='about:blank' and not p.evaluate('navigator.onLine')\n  write('offline-before-first-navigation',{'url':p.url,'online':p.evaluate('navigator.onLine'),'wholePreviousBrowserClosed':True})")
replay=replay.replace("'normalization':{'stillwork':'Only export envelope excluded; complete workspace compared.','bookshop':'Only export envelope excluded; complete data including owner, pickup snapshots and unfinished drafts compared.','photography':'Complete authored record including updatedAt and savedAt compared through native import/export, downloads and whole-browser restart.'}","'fullRawComparison':{'stillwork':'Every field compared; only exportedAt may differ, with exact raw values recorded.','bookshop':'Every field compared; only exportedAt may differ, with exact raw values recorded.','photography':'Every field including updatedAt and savedAt remains equal.'}")
(D/"canonical/replay122.py").write_text(replay)
package=(old/"package-bookshop8.py").read_text().replace("integration-119","integration-130").replace("release-integration-119","release-integration-130").replace("bookshop8","bookshop9").replace("refinement-8","refinement-9").replace("refinement8","refinement9").replace("ordinary-evolution-116","ordinary-evolution-122").replace("在「書目管理」匯出全部資料","在「管理」匯出全部資料")
(D/"package-bookshop9.py").write_text(package)
checks=[]
for path in ["docs/demo/demo.js","docs/demo/sw.js","docs/studies/plain-brief-photography/app.js","docs/studies/plain-brief-photography/sw.js"]:
    run=subprocess.run(["node","--check",path],cwd=R,capture_output=True,text=True)
    checks.append({"path":path,"exitCode":run.returncode,"stdout":run.stdout,"stderr":run.stderr})
(E/"canonical122-syntax.json").write_text(json.dumps(checks,indent=2)+"\n")
assert all(x["exitCode"]==0 for x in checks)
import ast
for p in (D/"canonical").glob("*.py"):ast.parse(p.read_text())
ast.parse((D/"package-bookshop9.py").read_text())
print("CANONICAL122_REPLAY_READY",len(checks),flush=True)
