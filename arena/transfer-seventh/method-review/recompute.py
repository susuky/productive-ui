"""Run from method-review/. Compute from public input files only."""
import json, wave, array, base64
from pathlib import Path
from decimal import Decimal
from PIL import Image
from io import BytesIO
base=Path('../preparation')
def read(p):return json.loads((base/p).read_text())
l=read('root-inputs/payment-match/ledger.json')
rs={r['id']:r['amountCents'] for r in l['receipts']}
is_={r['id']:r['amountCents'] for r in l['invoices']}
def ledger(actions):
    r0=rs.copy();i0=is_.copy();live=[];trail=[]
    for a in actions:
        if a=='Undo':
            r,i,n=live.pop();r0[r]+=n;i0[i]+=n;state='undone'
        else:
            r,i,n=a
            if r in rs and i in is_ and isinstance(n,int) and (0<n<=min(r0[r],i0[i])):
                live.append(a);r0[r]-=n;i0[i]-=n;state='applied'
            else:state='rejected'
        current=sum(s[2] for s in live)
        assert sum(rs.values())-sum(r0.values())==sum(is_.values())-sum(i0.values())==current
        trail.append(dict(event=a,state=state,receipts=r0.copy(),invoices=i0.copy(),allocated=current,unapplied=sum(r0.values()),due=sum(i0.values()),rows=live.copy()))
    return trail
def pair(r,i,a):return ('PAY-'+str(r),'INV-'+str(i),a)
s=read('root-inputs/sound-regions/session.json')
assert s==read('root-inputs/sound-regions/product/session.json')
with wave.open(str(base/'root-inputs/sound-regions/product/recording.wav')) as w:
    frames=w.getnframes();rate=w.getframerate();samples=array.array('h',w.readframes(frames));channels=w.getnchannels()
    assert channels==1 and w.getsampwidth()==2 and rate==s['recording']['sampleRate'] and frames*1000==rate*s['recording']['durationMs']
wf=read('root-inputs/sound-regions/product/waveform.json');bucket=rate*wf['intervalMs']//1000
peak=[max(map(abs,samples[z:z+bucket])) for z in range(0,frames,bucket)]
assert len(peak)==len(wf['peaks'])
errs={k:max(abs(val/k-q) for val,q in zip(peak,wf['peaks'])) for k in (32767,32768)}
def region(r): return dict(id=r['id'],startMs=r['startMs'],endMs=r['endMs'],duration=r['endMs']-r['startMs'],startFrame=r['startMs']*rate//1000,stopFrame=r['endMs']*rate//1000)
doc=read('mature/fixtures/harbor-draft.json')
im=Image.open(base/'mature/fixtures/harbor.png').convert('RGBA');W,H=im.size
bitmap=Image.open(BytesIO(base64.b64decode(doc['data'][0]['data'].split(',')[1]))).convert('RGBA')
assert bitmap.size==im.size and bitmap.tobytes()==im.tobytes()
b=doc['layers'][1]; ink=[[b['x']+x,b['y']+y,p] for x,y,p in b['data'][0]]
out=dict(payment=dict(totalReceived=sum(rs.values()),totalBilled=sum(is_.values()),gap=sum(is_.values())-sum(rs.values()),example=ledger([pair(903,2403,14325),pair(905,2403,6000),pair(903,2403,5676),pair(903,2403,0),pair(903,2403,-1),pair(903,2403,5675),'Undo',pair(902,2402,17500),pair(901,2401,45000),pair(901,2404,5000)])),sound=dict(regions=[region(r) for r in s['regions']],frames=frames,sampleRate=rate,channels=channels,samplesPerBucket=bucket,numPeaks=len(peak),peakMaxDelta=errs,examplePreciseCorrection=region(dict(id='R03',startMs=9401,endMs=10670))),image=dict(width=W,height=H,totalPixels=W*H,types=[r['type'] for r in doc['layers']],visible=[r['visible'] for r in doc['layers']],embeddedMatchesFixture=True,firstPoint=ink[0],lastPoint=ink[-1],strokes=len(b['data']),exampleSplits={str(a):[int(Decimal(a)*W),W-int(Decimal(a)*W)] for a in ('0.25','0.4','0.5','0.75')}))
Path('independent.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
print({k:v for k,v in out['payment'].items() if k!='example'},out['sound'],out['image'])
