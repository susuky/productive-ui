from pathlib import Path
import json,re,subprocess,array,math
def load(p):return json.loads(p.read_text())
def save(p,data):p.write_text(json.dumps(data,ensure_ascii=False,indent=2))
def read_caption(p):
    return [[a,b,t.strip()] for a,b,t in re.findall(r'(\d\d:\d\d:\d\d[.,]\d{3}) --> (\d\d:\d\d:\d\d[.,]\d{3})\n(.+?)(?=\n\n|\Z)',p.read_text().strip(),re.S)]
def audio(p):
    raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(p),'-ac','1','-ar','48000','-f','s16le','-'])
    data=array.array('h',raw)
    rms=lambda part:round(math.sqrt(sum(x*x for x in part)/len(part)),1)
    ms=[[t,rms(data[t*48:t*48+48])] for t in range(2800,3300)]
    return {'window_ms':ms,'peak':max(ms,key=lambda v:v[1]),'first_rms_above_200':next((v for v in ms if v[1]>200),None)}
report=[]
for p in sorted(Path('review/trial').glob('*/*/run.json')):
 d=p.parent;alias=d.parent.name;w=d.name;run=load(p);st={v[0]:v[1:] for v in run['steps']};native=load(d/'native-edited.json');q=Path('review/specific')/alias/w
 capt={str(f):read_caption(f) for f in list(d.glob('*.vtt'))+list(d.glob('*.srt'))+list(q.glob('*.vtt'))+list(q.glob('*.srt'))}
 def track(folder,pattern):return capt[str(next(folder.glob(pattern)))]
 checks={'sameAfterTransfer':track(d,'editor*.vtt')==track(d,'restored*.vtt'),'undo':track(d,'sample*.vtt')==track(d,'undo*.vtt'),'played':all(st[k][1]['time']>st[k][0]['time'] and st[k][1]['play'] for k in ['playing','restored-playback','local-reattached']),'reopenedEdit':all(st[k][0]['caption']=='聽到第二聲。\nA higher note follows.' and st[k][0]['start']=='00:03.200' for k in ['edited','reopened','transferred']),'attach':st['local-transferred'][0]['reconnect'] and not st['local-transferred'][0]['src'] and st['local-reattached'][1]['ready']>=2,'native':len(native['cues'])==4 and native['cues'][1][1:]==[3.2,5.7,'聽到第二聲。\nA higher note follows.'] and native['tests'][3][1]==[] and native['tests'][5][1]==['聽到第二聲。\nA higher note follows.']}
 if w=='1440':
    profile=audio(d/'sample-sundown.webm');save(d/'audio.json',profile);print('audio',alias,profile['first_rms_above_200'],profile['peak'])
 if (q/'run.json').exists():
    specific=load(q/'run.json');sel={v[0]:v[1:] for v in specific['steps']};print(q,specific['errors'])
    if not specific['errors']:
        checks['providedBilingual']=track(d,'editor*.vtt')==track(q,'guide-timed.vtt')
        if alias=='P07':checks.update({'trueTiming':track(q,'mine*.vtt')==track(q,'guide-sundown.vtt'),'srt':track(q,'mine*.srt')==track(q,'guide-synced.srt')==track(q,'re-export*.srt'),'earlyNative':len(load(q/'native-early-fix.json')['cues'])==4})
        else:
            watch=sel['exported-playing'][0]
            checks.update({'ownUploadPlayer':watch['playing'] and any(t['mode']=='showing' and t['active']==['聽到第二聲。\nA higher note follows.'] and len(t['cues'])==4 for t in watch['tracks'])})
 save(d/'captions.json',capt)
 r=dict(alias=alias,width=w,errors=run['errors'],check=checks,allCues=track(d,'all*.vtt'),nativeTimes=[v[1:3] for v in native['cues']])
 report.append(r);print(alias,w,'failed:',[k for k,v in checks.items() if not v],'errors',run['errors'])
save(Path('review/playback-observations.json'),report)

