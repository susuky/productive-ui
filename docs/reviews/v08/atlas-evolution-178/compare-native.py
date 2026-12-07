from pathlib import Path
import collections,json,runpy,sys
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/atlas-evolution-178'
helper=runpy.run_path(str(R/'docs/reviews/v08/atlas-evolution-153/native_compare.py'))
def compare_native(name):
 initial=helper['decode'](E/'native-exports'/(name+'-initial.atlas'));final=helper['decode'](E/'native-exports'/(name+'-final.atlas'))
 a={r['value']['id']:r['value'] for r in initial['records'] if r['type']=='record'};b={r['value']['id']:r['value'] for r in final['records'] if r['type']=='record'}
 changes=[{'id':k,'kind':a.get(k,b.get(k))['kind'],'fields':helper['differences'](a.get(k),b.get(k))} for k in sorted(set(a)|set(b)) if a.get(k)!=b.get(k)]
 media_a={x['metadata']['id']:x for x in initial['entries'] if x['metadata']['type']=='media'};media_b={x['metadata']['id']:x for x in final['entries'] if x['metadata']['type']=='media'}
 media=[{'id':k,'beforeBytes':len(media_a[k]['bytes']),'afterBytes':len(media_b[k]['bytes']),'sameBytes':media_a[k]['bytes']==media_b[k]['bytes'],'metadataChanges':helper['differences'](media_a[k]['metadata'],media_b[k]['metadata'])} for k in sorted(set(media_a)&set(media_b))]
 result={'recordCounts':{'before':len(a),'after':len(b)},'kindCountsBefore':dict(collections.Counter(r['kind'] for r in a.values())),'kindCountsAfter':dict(collections.Counter(r['kind'] for r in b.values())),'addedRecordIds':sorted(set(b)-set(a)),'removedRecordIds':sorted(set(a)-set(b)),'changedRecords':changes,'unchangedRecordCount':sum(a[k]==b.get(k) for k in a),'addedMediaIds':sorted(set(media_b)-set(media_a)),'removedMediaIds':sorted(set(media_a)-set(media_b)),'media':media,'initialNativeFile':str(E/'native-exports'/(name+'-initial.atlas')),'finalNativeFile':str(E/'native-exports'/(name+'-final.atlas'))}
 (E/'raw'/(name+'-full-native-field-diff.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');return result
if __name__=='__main__':
 for name in sys.argv[1:]:print(json.dumps(compare_native(name),ensure_ascii=False,indent=2))
