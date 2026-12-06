from pathlib import Path
import json
p=Path('evidence/v08/atlas-refinement-33')
original=json.loads((p/'native-verified-original-complete-records.json').read_text())
after=json.loads((p/'native-verified-after-complete-records.json').read_text())
inputs=json.loads((p/'verified-authored-inputs.json').read_text())['atlas']
by_id=lambda rows:{(r['kind'],r['id']):r for r in rows}
a,b=by_id(original),by_id(after)
def changes(x,y,path=''):
    if isinstance(x,dict) and isinstance(y,dict):
        return [d for k in sorted(x.keys()|y.keys()) for d in (changes(x[k],y[k],path+'.'+k) if k in x and k in y else [{'path':path+'.'+k,'before':x.get(k),'after':y.get(k),'keyPresenceChanged':True}])]
    if isinstance(x,list) and isinstance(y,list):
        if len(x)!=len(y): return [{'path':path,'before':x,'after':y}]
        return [d for i,(u,v) in enumerate(zip(x,y)) for d in changes(u,v,path+'['+str(i)+']')]
    return [] if x==y else [{'path':path,'before':x,'after':y}]
compared=[]
for key in sorted(a.keys()&b.keys()):
    diffs=changes(a[key],b[key])
    compared.append({'kind':key[0],'id':key[1],'sameCompleteData':a[key]['data']==b[key]['data'],'sameCreatedAt':a[key]['createdAt']==b[key]['createdAt'],'sameOwner':a[key]['userId']==b[key]['userId'],'sameDeletionState':a[key]['deletedAt']==b[key]['deletedAt'],'differences':diffs})
sets=sorted([r for r in after if r['kind']=='sets'],key=lambda r:r['data']['position'])
session=next(r for r in after if r['kind']=='sessions')
exercise=next(r for r in after if r['kind']=='exercises')
block=next(r for r in after if r['kind']=='blocks')
meal=next(r for r in after if r['kind']=='nutrition_records')
food=next(r for r in after if r['kind']=='foods')
checks={
 'sameAllNativeIds':set(a)==set(b),
 'allCompleteDataEqual':all(r['sameCompleteData'] for r in compared),
 'allOriginalCreationTimesEqual':all(r['sameCreatedAt'] for r in compared),
 'allOwnersEqual':all(r['sameOwner'] for r in compared),
 'allDeletionStatesEqual':all(r['sameDeletionState'] for r in compared),
 'fullSessionNameEqual':session['data']['name']==inputs['session_title'],
 'fullMultilingualSessionNoteEqual':session['data']['note']==inputs['notes_edited'],
 'fullCustomExerciseNameEqual':exercise['data']['name']==inputs['exercise_title'],
 'fullCustomExerciseNoteEqual':exercise['data']['note']==inputs['exercise_note'],
 'orderedSetValuesEqual':[(r['data']['weight'],r['data']['reps']) for r in sets]==[(s['weight_kg'],s['reps']) for s in inputs['sets']],
 'allSetSessionBlockExerciseRelationshipsEqual':all(r['data']['sessionId']==session['id'] and r['data']['blockId']==block['id'] and r['data']['exerciseId']==exercise['id'] for r in sets),
 'blockRelationshipsEqual':block['data']['sessionId']==session['id'] and block['data']['exerciseId']==exercise['id'],
 'mealNameEqual':meal['data']['name']==inputs['food_title'],
 'mealFoodRelationshipEqual':meal['data']['calculation']['input']['items'][0]['food']['source']['sourceId']==food['id'],
}
result={'method':'Direct comparison of every full native record and every nested value from the two UI-downloaded native exports. Original data is retained in both complete-records JSON files.','beforeRecordCount':len(original),'afterRecordCount':len(after),'removedIds':[list(k) for k in sorted(a.keys()-b.keys())],'addedIds':[list(k) for k in sorted(b.keys()-a.keys())],'checks':checks,'records':compared}
(p/'native-full-comparison.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False,indent=2))
assert all(checks.values())
assert all(d['path'] in ['.revision','.updatedAt'] for r in compared for d in r['differences'])
