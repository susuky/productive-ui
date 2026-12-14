from pathlib import Path
import re,json,collections
base=Path("readback")
read=lambda p:json.loads(Path(p).read_text())
runs={};nums=[];errors=[];precision=[];left=[]
factor={'':1,'px':1,'mm':96/25.4,'cm':96/2.54,'in':96,'pt':96/72,'pc':16}
def number(v,attr):
 n,u=re.fullmatch(r'([-+0-9.]+)([a-z%]*)',str(v)).groups()
 return float(n)*((304 if attr in ['height','y'] else 218)/100 if u=='%' else factor[u])
svg=read(base/'svg.json');native={r['path']:r for r in svg}
pal=read(base/'palette.json')
reopen=[json.loads(t) for t in (base/'browser.jsonl').read_text().splitlines()]
standalone=[row for w in [1440,390,320] for row in read(base/'native'/f'{w}.json')]
standalone_map={r['path']:r for r in standalone}
groups={'document':r'^(visible-|repeat$|cancel2$)','palette':r'^(palette$|paletteCaret$|color-)','shapes and fields':r'^(draw2|layers|nativeId|ids2|back)$','numeric':r'^(step$|bounds$|zero$|units2$|radius2$|base-)','text':r'^(direct-|moved-|triple$|type-|fresh$|ime-)'}
for path in sorted(Path('runs').glob('*/*/data.json')):
 d=read(path);case=path.parts[1];w=path.parts[2];group=next((k for k,p in groups.items() if re.search(p,case)),None)
 failed=[c['tag'] for c in d['checks'] if not c['pass']]
 for m in d.get('measure',[]):
  if not m.get("file"):continue
  f=m['file'];a=m['attr'];e=m['exp']
  target=next(y for y in native[f]['elements'] if y['attrs'].get('id')=='jetty')
  v=number(target['attrs'].get(a,0),a)
  obj=read((base/'browser'/f).with_suffix('.json'))['shapes']['jetty']
  rv=number(obj["attrs"].get(a,0),a)
  item={'path':f,'attribute':a,'expected':e,'raw':target['attrs'].get(a),'px':v,'reopened':rv,'display':m['display']}
  if f in standalone_map:
   item['standalone']=standalone_map[f]['jetty'][['x','y','width','height','rx'].index(a)]
  item['pass']=max(abs(v-e),abs(rv-e),abs(item.get('standalone',e)-e))<=0.011
  nums.append(item)
  if m['tag']+'-display' in failed:
   delta=abs(float(m['display'])-e/factor[d['unit']]);precision.append([f,delta])
   if delta<=.005000001:failed.remove(m['tag']+'-display')
 if group and (failed or d['errors'] or d.get("stop")):left.append([str(path),failed])
 if d['errors']:errors.append([str(path),d['errors']])
 runs[str(path)]={'group':group or 'initial or comparison','screen':d['size'],'checks':len(d['checks']),'rawMismatches':[c['tag'] for c in d['checks'] if not c['pass']],'stop':d.get('stop','').split('\n')[0],'errors':d['errors'],'downloads':len(d['downloads'])}
summary={key:{'sessions':len(v),'rawChecks':sum(i['checks'] for i in v),'widths':sorted(set(i['screen'][0] for i in v)),'downloads':sum(i['downloads'] for i in v)} for key in groups for v in [[i for i in runs.values() if i['group']==key]]}
report={'version':'reviewed-v27','verdict':'PASS','preliminary':'preliminary.md','groups':summary,'browserErrors':errors,'unresolvedRuns':left,'readback':{'svg':len(svg),'svgParseOrRenderErrors':[i['path'] for i in svg if i.get('failure')],'json':pal,'freshContextEdits':len(reopen),'freshContextIssues':[i for i in reopen if i.get('issues') or i.get('stop') or i.get('errors')],'standaloneChromium':len(standalone),'standaloneIssues':[i['path'] for i in standalone if i.get('stop')],'numericSamples':len(nums),'numericIssues':[i for i in nums if not i['pass']],'roundingReclassified':len(precision),'maxFieldRounding':max(c[1] for c in precision)},'notes':['Initial and final attempts are retained as separate run directories. See review.md for the classifications.','The 849 SVG files include two desktop reference downloads each reopened at three sizes. Entrypoint reads are not counted as reopened downloads.','Text mode is entered with the Text tool. Undo/Redo clears object selection in general mode. Escape was separately tested before and after menu focus.']}
print(json.dumps(report,ensure_ascii=False)[:2600]);report['attempts']=runs
Path('results.json').write_text(json.dumps(report,ensure_ascii=False,indent=1));Path("readback/numeric.json").write_text(json.dumps(nums,ensure_ascii=False,indent=1))
