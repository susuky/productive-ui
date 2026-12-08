from pathlib import Path
repo=Path('/home/nvidia/ping/productive-ui')
D278=repo/'docs/reviews/v08/actual-refinement-278'
E278=repo/'evidence/v08/actual-refinement-278'
E292=repo/'evidence/v08/release-checks/integration-292'
from pathlib import Path
from bs4 import BeautifulSoup
import shutil,json,re
source=(D278/'gallery.html').read_text();soup=BeautifulSoup(source,'html.parser');target=D278/'gallery';target.mkdir(exist_ok=True)
assets=[]
for tag in soup.select('[src],[href]'):
 for attr in ['src','href']:
  value=tag.get(attr,'');prefix='../../../../evidence/v08/actual-refinement-278/captures/'
  if value.startswith(prefix):
   name=value[len(prefix):];p=E278/'captures'/name;assert p.is_file();shutil.copy2(p,target/name);tag[attr]='gallery/'+name;assets.append(name)
soup.title.string='Training Atlas & Kanso — native before / after 278'
soup.h1.string='Training Atlas & Kanso · native before / after'
meta=soup.new_tag('meta');meta['name']='robots';meta['content']='noindex';soup.meta.insert_before(meta)
links=soup.new_tag('p');links.append('Complete source overlays: ')
for n,(label,href) in enumerate([('Atlas patch','atlas.patch'),('Kanso patch','kanso.patch'),('Source and build linkage','SOURCE-BUILD-LINKAGE.md'),('Full native proof','HANDOFF.md')]):
 if n:links.append(' · ')
 a=soup.new_tag('a',href=href);a.string=label;links.append(a)
soup.main.find('p').insert_after(links)
(D278/'index.html').write_text(str(soup))
receipt={'originalGalleryUnchanged':(D278/'gallery.html').read_text()==source,'publicEntry':str((D278/'index.html').relative_to(repo)),'matchedPairs':len(json.loads((D278/'gallery-pairs.json').read_text())),'originalAssetsCopiedUnchanged':len(set(assets)),'assets':sorted(set(assets)),'candidateSourceUnchanged':True,'independentReview':'287 pending; source frozen before this publication'}
(E292/'gallery278-publication.json').write_text(json.dumps(receipt,indent=2)+'\n')
public_docs=['atlas.patch','kanso.patch','278-scoped.patch','source-map.json','source-map.tsv','HANDOFF.md','SOURCE-BUILD-LINKAGE.md','REVIEWER-START.md','gallery.html','gallery-pairs.json','PUBLICATION-MAP.md','index.html']
receipts=['candidate-atlas-comparison.json','candidate-kanso-comparison.json','final-atlas-comparison.json','final-kanso-comparison.json','atlas-native-bytes.json','kanso-native-bytes.json','offline-originals-bytes.json','fresh-originals-bytes.json','atlas-native-originals.json','kanso-native-originals.json','draft-file-native-proof.json','atlas-two-records.json','kanso-two-records.json','fresh-two-records-next-edit.json','fresh-planned-log-save.json','final-kanso-small-targets.json','patch-check.json','patch-check.log','build-eighth-results.json','atlas-build-eighth.log','atlas-typecheck-eighth.log','kanso-build-third.log','kanso-typecheck-third.log','training-save-tests-final.log','cleanup.json','final-delivery.json','frozen-package-receipt.json','offline-edits.json','plan-draft-before-cold.json','baseline-training-save-tests.log','candidate-training-save-tests-first.log','candidate-training-save-tests-corrected.log','candidate-training-save-tests-repeat.log','candidate-training-save-tests-passed.log','candidate-training-save-tests-final.log']
paths=[D278/name for name in public_docs]+list(target.iterdir())+[E278/name for name in receipts]
paths+=list((E278/'captures').rglob('*.png'))+list((E278/'captures').rglob('*.txt'))+list((E278/'inputs').iterdir())
selected_downloads={'before-pending61.atlas','candidate-pending61.atlas','candidate-complete.zip','fresh-next-edit.atlas','fresh-next-edit.zip','original-unsaved-draft-attachment.txt'}
paths += [p for p in (E278/'downloads').iterdir() if p.is_file() and (p.name in selected_downloads or p.name.startswith(('atlas-original-','kanso-original-','offline-','fresh-')))]
assert all(p.is_file() for p in paths)
paths=sorted(set(str(p.relative_to(repo)) for p in paths));assert not any('/preimages/' in p or '/private/' in p or '/runners/' in p or '/runs/' in p for p in paths)
(E292/'scope278.json').write_text(json.dumps({'files':paths,'formalAppsReadOnly':True,'fullSourceArchivesRemainLocal':True,'rawExecutionInfrastructureRemainsLocal':True},indent=2)+'\n')
print(json.dumps({'publicFiles':len(paths),'assets':len(set(assets)),'pairs':receipt['matchedPairs']}))
