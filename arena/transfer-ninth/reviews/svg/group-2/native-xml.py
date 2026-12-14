from pathlib import Path
from xml.etree import ElementTree as ET
import json
from itertools import zip_longest
import re
whole=[]
for dir in sorted(Path('functional').glob('*/*x*')):
    entries=[]
    for file in sorted((dir/'downloads').glob('*/*.svg')):
        name=file.parent.name
        native=dir/(name+'.txt')
        svg=ET.parse(file).getroot()
        texts=svg.findall('.//{*}text')
        if len(texts)==1 and len(texts[0].findall('{*}tspan'))>1:
            texts=texts[0].findall('{*}tspan')
        rows=[''.join(t.itertext()) for t in texts]
        expected=native.read_text().split('\n')
        data=[]
        for num,(src,dataRow) in enumerate(zip_longest(expected,rows,fillvalue=''),1):
            diff=[i for i,(a,b) in enumerate(zip_longest(src,dataRow,fillvalue=' '),1) if a!=b]
            node=texts[num-1] if num<=len(texts) else None
            data.append(dict(row=num,actual=dataRow,expected=src,position={key:node.attrib.get(key) for key in ['x','y','textLength','lengthAdjust']} if node is not None else {},mismatchedColumns=diff))
        same=len(expected)==len(rows) and all(not x['mismatchedColumns'] for x in data)
        entry=dict(actualDownload=str(file),nativePreview=str(native),root=svg.tag,width=svg.attrib.get('width'),height=svg.attrib.get('height'),viewBox=svg.attrib.get('viewBox'),rowCount=len(rows),columnWidths=[len(r) for r in rows],rows=data,allVisibleColumnsMatch=same)
        entries.append(entry)
        if not same:print(file,len(rows),[r['mismatchedColumns'] for r in data][:2])
    (dir/'xml-readback.json').write_text(json.dumps(entries,indent=2,ensure_ascii=False)+'\n')
    whole.extend(entries)
print('Parsed original downloads',len(whole),'matching visible text',sum(e['allVisibleColumnsMatch'] for e in whole))
