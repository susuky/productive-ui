from pathlib import Path
import json, copy, collections
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/actual-refinement-349'
P=R/'.artifacts/actual-refinement-349/before/review-tools/native_compare.py'
N={'__name__':'native_read','__file__':str(P)}
exec(compile(P.read_text(),str(P),'exec'),N)
N['EV']=E

def normalized(rows, owner):
    rows=copy.deepcopy(rows)
    header=rows[0]['value']
    assert header['ownerId']==owner
    header['ownerId']='<native-account>'
    for kind,prefix,field in [('planDrafts','plan-form:v1:','ownerId'),('trainingDrafts','training-form:v1:','ownerId'),('sessionNoteDrafts','session-note:v1:','userId')]:
        for draft in header.get(kind,[]):
            expected=prefix+owner+':'
            assert draft['key'].startswith(expected), (kind,draft['key'])
            draft['key']=prefix+'<native-account>:'+draft['key'][len(expected):]
            assert draft['value'][field]==owner
            draft['value'][field]='<native-account>'
    records={}
    for row in rows:
        if row['type']!='record':continue
        value=row['value']
        assert value['userId']==owner
        value['userId']='<native-account>'
        records[value['id']]=value
    return header,records

def compare(left,right,name):
    lm,lr,lf=N['unpack'](E/'downloads'/left,name+'-left')
    rm,rr,rf=N['unpack'](E/'downloads'/right,name+'-right')
    lh,lv=normalized(lr,lm['ownerId']);rh,rv=normalized(rr,rm['ownerId'])
    record_changes={i:N['changes'](lv[i],rv[i]) for i in lv.keys()&rv.keys() if lv[i]!=rv[i]}
    media={i:{'nameEqual':i in rf and v['name']==rf[i]['name'],'fullBytesEqual':i in rf and v['bytes']==rf[i]['bytes'],'bytes':len(v['bytes'])} for i,v in lf.items()}
    result={'left':left,'right':right,'ownerMappingOnly':{'from':lm['ownerId'],'to':rm['ownerId'],'fields':['records.userId','header.ownerId','draft.key owner segment','planDraft.value.ownerId','sessionNoteDraft.value.userId']},'leftCount':len(lv),'rightCount':len(rv),'removed':sorted(lv.keys()-rv.keys()),'added':sorted(rv.keys()-lv.keys()),'headerChanges':N['changes'](lh,rh),'recordChanges':record_changes,'media':media,'addedMedia':sorted(rf.keys()-lf.keys()),'allCompleteValuesEqual':lh==rh and lv==rv and lf==rf}
    (E/(name+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    return result

results={}
for name,left,right in [
 ('restore1-complete-value-comparison','whole-cold-output-153.atlas','restore1-received.atlas'),
 ('between-restores-real-work','restore1-received.atlas','restore1-after-real-work.atlas'),
 ('restore2-complete-value-comparison','restore1-after-real-work.atlas','restore2-received.atlas')]:
    results[name]=compare(left,right,name)
for filename in ['restore1-empty.atlas','restore2-empty.atlas']:
    m,rows,media=N['unpack'](E/'downloads'/filename,filename[:-6]+'-proof')
    h=rows[0]['value'];assert m['recordCount']==0 and len(media)==0 and all(len(h.get(k,[]))==0 for k in ['planDrafts','trainingDrafts','sessionNoteDrafts'])
    results[filename]={'records':0,'media':0,'drafts':0}
assert results['restore1-complete-value-comparison']['allCompleteValuesEqual']
assert results['restore2-complete-value-comparison']['allCompleteValuesEqual']
summary={k:{'equal':v.get('allCompleteValuesEqual'),'records':v.get('rightCount'),'recordChangeCount':len(v.get('recordChanges',{})),'headerChangeCount':len(v.get('headerChanges',[]))} if 'left' in v else v for k,v in results.items()}
(E/'two-empty-restores-summary.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary,indent=2))
