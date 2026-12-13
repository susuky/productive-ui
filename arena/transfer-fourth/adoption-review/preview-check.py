from common import *
s=read(H/'screen-sources.json')['sources']
records=read(H.parent/'preview-inputs.json')
res=[]
for r in records:
 a=r['alias'];k='x'.join(map(str,r['viewport']))+'/'+r['state']
 base=s[a]
 expected=base['frames'][k]
 m=r['task']==base['task'] and r['repetition']==base['group'] and r['localSource'].endswith('/blind/'+expected) and r['original'].endswith('/reviews/'+expected.replace('/review/','/'))
 res.append(dict(alias=a,key=k,path=expected,matched=m))
print(len(res),sum(r['matched'] for r in res))
write(H/'preview-check.json',dict(savedAt=now(),files=res))
