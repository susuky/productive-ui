from pathlib import Path
import shutil,json,difflib
root=Path('/home/nvidia/ping/productive-ui')
doc=root/'docs/reviews/v08/capture-precision-357'
ev=root/'evidence/v08/capture-precision-357'
owned=root/'.artifacts/capture-precision-357'
for p in (doc,ev,owned):p.mkdir(parents=True,exist_ok=True)
before=root/'docs/reviews/v08/skill-evolution-352/after'
after=doc/'after'
assert not after.exists(),'357 already prepared'
shutil.copytree(before,after)
source=root/'.artifacts/kanso-cold-353/phase2/harbour-original'
shutil.copytree(source,owned/'harbour-original')
shutil.copytree(root/'.artifacts/kanso-cold-353/phase2/portable-note',owned/'original-portable-note')
p=after/'scripts/capture-design.mjs';s=p.read_text()
old="""    const differences = [];
    const compare = (a,b,key) => {
      if (a && typeof a === 'object') {
        for (const name of Object.keys(a)) compare(a[name],b?.[name],key ? key+'.'+name : name);
      } else if (a !== b) differences.push({field:key,source:a,output:b ?? null});
    };"""
new="""    const differences = [], geometryRoundingDifferences = [];
    const geometryPrecisionCssPixels = 0.001;
    const compare = (a,b,key) => {
      if (a && typeof a === 'object') {
        for (const name of Object.keys(a)) compare(a[name],b?.[name],key ? key+'.'+name : name);
      } else if (a !== b) {
        const difference = {field:key,source:a,output:b ?? null};
        if (/^nodes\\.\\d+\\.rect\\.(x|y|width|height)$/.test(key) &&
            Number.isFinite(a) && Number.isFinite(b) && Math.abs(a-b) <= geometryPrecisionCssPixels)
          geometryRoundingDifferences.push({...difference,delta:b-a});
        else differences.push(difference);
      }
    };"""
assert s.count(old)==1;s=s.replace(old,new,1)
s=s.replace("offline:observed.offline, differences, replay:observed.replay,","offline:observed.offline, differences, geometryRoundingDifferences, geometryPrecisionCssPixels, replay:observed.replay,",1)
s=s.replace("'element bounds','scroll positions'","'element bounds within 0.001 CSS px','scroll positions'",1)
p.write_text(s)
p=after/'references/stitch-workflow.md';s=p.read_text()
s=s.replace("actual asset reads, exact offline presentation comparison and incomplete items.","actual asset reads, offline presentation comparison, raw geometry differences and incomplete items.")
old="A mismatch or unexecuted verification returns @partial@ with the exact difference. Small CSS pixel-serialization errors are corrected to the sampled geometry and then compared exactly.".replace('@',chr(96))
new="An actionable mismatch or unexecuted verification returns @partial@ with the exact difference. Bounds retain their raw numeric values: SVG serialization differences at or below 0.001 CSS px are listed separately as @geometryRoundingDifferences@. Larger bounds changes remain failures. Full form values, scroll positions, focus/selection, native top-layer state and backdrop styles must match exactly.".replace('@',chr(96))
assert s.count(old)==1;p.write_text(s.replace(old,new,1))
p=after/'references/screen-outputs.md';s=p.read_text()
s=s.replace("@complete@ requires the full captured values and operated geometry/state to match.".replace('@',chr(96)),"@complete@ requires exact captured values and operated state; bounds use the declared 0.001 CSS px precision, with raw subpixel differences retained in the report.".replace('@',chr(96)),1)
p.write_text(s)
changes=[];patch=[]
for p in sorted(before.rglob('*')):
 if p.is_file():
  rel=p.relative_to(before);q=after/rel
  if p.read_bytes()!=q.read_bytes():
   changes.append(str(rel))
   patch.extend(difflib.unified_diff(p.read_text().splitlines(True),q.read_text().splitlines(True),fromfile='352/'+str(rel),tofile='357/'+str(rel)))
(doc/'source.diff').write_text(''.join(patch))
(doc/'change-record.json').write_text(json.dumps({'input':'complete frozen352, 60files','changed':changes,'trigger':'independent353 original capture invocation, retained unchanged','precisionCssPixels':0.001,'rawBoundsRetained':True,'otherStateComparison':'exact','shippingChanged':False},indent=2))
print(json.dumps({'changed':changes,'source':str(owned/'harbour-original'),'fileCount':sum(p.is_file() for p in after.rglob('*'))}))
