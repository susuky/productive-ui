from pathlib import Path
import importlib.util,json,sys
_spec=importlib.util.spec_from_file_location('atlas_native_reader',Path(__file__).with_name('read-native-atlas.py'))
reader=importlib.util.module_from_spec(_spec);_spec.loader.exec_module(reader)

def compare(left,right):
    a=reader.read_atlas(left);b=reader.read_atlas(right)
    ar={x['value']['id']:x['value'] for x in a['lines'] if x['type']=='record'}
    br={x['value']['id']:x['value'] for x in b['lines'] if x['type']=='record'}
    ah=next(x['value'] for x in a['lines'] if x['type']=='header')
    bh=next(x['value'] for x in b['lines'] if x['type']=='header')
    owners={ah.get('ownerId'),bh.get('ownerId')}
    owners.discard(None)
    def draft_value(value,key=''):
        if isinstance(value,dict):
            return {k:draft_value(v,k) for k,v in value.items() if k not in ('ownerId','userId')}
        if isinstance(value,list):return [draft_value(v) for v in value]
        if isinstance(value,str) and key=='key':
            for owner in owners:value=value.replace(':'+owner+':',':OWNER:')
        return value
    business=[];envelopes=[]
    for rid in sorted(ar.keys()&br.keys()):
        av,bv=ar[rid],br[rid]
        changed=[k for k in ('kind','deletedAt','data') if av.get(k)!=bv.get(k)]
        if changed:business.append({'id':rid,'fields':changed,'before':{k:av.get(k) for k in changed},'after':{k:bv.get(k) for k in changed}})
        changed=[k for k in ('revision','createdAt','updatedAt') if av.get(k)!=bv.get(k)]
        if changed:envelopes.append({'id':rid,'fields':changed,'before':{k:av.get(k) for k in changed},'after':{k:bv.get(k) for k in changed}})
    media=[{'id':k,'beforeBytes':len(v),'afterBytes':len(b['media'][k]) if k in b['media'] else None,'equal':k in b['media'] and v==b['media'][k]} for k,v in a['media'].items()]
    header_diff=[]
    for key in sorted((ah.keys()|bh.keys())-{'ownerId'}):
        if draft_value(ah.get(key))!=draft_value(bh.get(key)):header_diff.append(key)
    return {'left':str(left),'right':str(right),'recordCounts':[len(ar),len(br)],
      'missingRecords':sorted(ar.keys()-br.keys()),'addedRecords':sorted(br.keys()-ar.keys()),
      'businessDifferences':business,'envelopeDifferences':envelopes,
      'media':media,'allLeftMediaExact':all(x['equal'] for x in media),'addedMedia':sorted(b['media'].keys()-a['media'].keys()),
      'headerDifferencesAfterOwnerRemap':header_diff,
      'planDraftCounts':[len(ah.get('planDrafts',[])),len(bh.get('planDrafts',[]))],
      'trainingDraftCounts':[len(ah.get('trainingDrafts',[])),len(bh.get('trainingDrafts',[]))],
      'normalization':'Only ownerId/userId and owner components of native draft keys; business content, whitespace, dates, arrays, units and entry order are compared directly.'}

if __name__=='__main__':
    result=compare(Path(sys.argv[1]),Path(sys.argv[2]))
    text=json.dumps(result,ensure_ascii=False,indent=2)
    if len(sys.argv)>3:Path(sys.argv[3]).write_text(text)
    else:print(text)
