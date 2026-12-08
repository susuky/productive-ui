import json,sys,runpy
from pathlib import Path
read_native=runpy.run_path(str(Path(__file__).with_name('native-read.py')))['read_native']
def differences(a,b,path=''):
    if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
    if isinstance(a,dict):
        out=[]
        for k in sorted(a.keys()|b.keys()):
            if k not in a or k not in b:out.append({'path':path+'/'+k,'before':a.get(k),'after':b.get(k)})
            else:out+=differences(a[k],b[k],path+'/'+k)
        return out
    if isinstance(a,list):
        if len(a)!=len(b):return [{'path':path,'before':a,'after':b}]
        return sum((differences(x,y,path+'/'+str(i)) for i,(x,y) in enumerate(zip(a,b))),[])
    return [] if a==b else [{'path':path,'before':a,'after':b}]
def compare(left,right):
    lm,lr,le=read_native(left);rm,rr,re=read_native(right)
    a={x['value']['id']:x['value'] for x in lr if x['type']=='record'}
    b={x['value']['id']:x['value'] for x in rr if x['type']=='record'}
    business=[];envelopes=[]
    for id in sorted(a.keys()&b.keys()):
        x,y=a[id],b[id]
        d=differences({k:x[k] for k in ['id','kind','data','deletedAt']},{k:y[k] for k in ['id','kind','data','deletedAt']})
        if d:business.append({'id':id,'kind':x['kind'],'differences':d})
        d=differences({k:v for k,v in x.items() if k not in ['id','kind','data','deletedAt']},{k:v for k,v in y.items() if k not in ['id','kind','data','deletedAt']})
        if d:envelopes.append({'id':id,'differences':d})
    lh=next(x['value'] for x in lr if x['type']=='header');rh=next(x['value'] for x in rr if x['type']=='header')
    def drafts(h):
        return json.loads(json.dumps(h.get('planDrafts',[])).replace(h['ownerId'],'OWNER'))
    media=[]
    for e in lm['entries']:
        if e['type']=='media':media.append({'id':e['id'],'name':e.get('name'),'bytes':len(le[e['id']]),'directBytesEqual':le[e['id']]==re.get(e['id'])})
    return {'left':str(left),'right':str(right),'leftCount':len(a),'rightCount':len(b),'missing':sorted(a.keys()-b.keys()),'added':[{k:b[i][k] for k in ['id','kind','data','deletedAt']} for i in sorted(b.keys()-a.keys())],'businessDifferences':business,'draftDifferences':differences(drafts(lh),drafts(rh)),'originalMedia':media,'envelopeDifferences':envelopes}
if __name__=='__main__':
    result=compare(sys.argv[1],sys.argv[2]);Path(sys.argv[3]).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in result.items() if k not in ['envelopeDifferences','added']},ensure_ascii=False));print('added',len(result['added']),'envelopeChanged',len(result['envelopeDifferences']))
