import subprocess,json,sys
from pathlib import Path
o=Path(__file__).resolve().parent
for g in map(Path,sys.argv[1:]):
    k=g.parent.name+g.name[-1]
    rec=json.loads((o/(k+'.json')).read_text())
    paths=[]
    for alias,p in rec['products'].items():
        for dim,data in p['frames'].items():
            if dim=='1440x900':continue
            paths.append(str(g/data['received-first']))
    of=o/(k+'-received.jpg')
    subprocess.run(['montage',*paths,'-tile','4x4','-gravity','NorthWest','-background','#555555','-geometry','260x565+2+2','-quality','86',str(of)],check=True)
    print(of.name,'rows',','.join(rec['products']),'bytes',of.stat().st_size)
