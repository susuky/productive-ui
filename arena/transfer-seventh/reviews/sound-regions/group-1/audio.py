from pathlib import Path
import os,wave,array,json
out=Path(os.environ.get('REVIEW_OUTPUT', Path(__file__).resolve().parent))
base=Path(os.environ.get('REVIEW_ROOT', Path(__file__).resolve().parents[2]))
with wave.open(str(base/'original/product/recording.wav'),'rb') as f:
 n=f.getframerate()
 data=array.array('h',f.readframes(f.getnframes()))
 peaks=[max(abs(x) for x in data[i*n//1000:(i+20)*n//1000]) for i in range(0,20000,20)]
 spans=[]
 for i,p in enumerate(peaks):
  if p>=5000:
   if not spans or spans[-1][1]!=20*i:spans.append([20*i,20*(i+1)])
   else:spans[-1][1]=20*(i+1)
 report={'source':'original/product/recording.wav','rate':n,'channels':f.getnchannels(),'frames':f.getnframes(),'pcmBytesPerSample':f.getsampwidth(),'peakWindowMs':20,'threshold':5000,'minPeak':min(peaks),'maxPeak':max(peaks),'louderIntervals':spans}
 print(report)
 (out/'waveform-reference.json').write_text(json.dumps(report,indent=2)+'\n')
