from pathlib import Path
from contact import sheet,products
import subprocess
exec(Path('independent.py').read_text().split('for a in products:')[0])
result={}
for d in ('flow/Q21','session-first-repair/Q21'):
    p=Path(d)
    for k,v in {'initial':source,'edited':common,'project':project}.items():
        path=p/(k+'.json')
        result[str(path)]=read(path)==v
    for s in project['pages']:
        path=p/(s['name']+'.svg')
        result[str(path)]=svg_check(path,s)['allMatch']
    info=subprocess.check_output(['pdfinfo',p/'Front.pdf'],text=True)
    (p/'Front.pdfinfo.txt').write_text(info)
    subprocess.run(['pdftoppm','-r','72','-singlefile','-png',p/'Front.pdf',p/'Front-early'],check=True)
    result[str(p/'Front.pdf')]=[i for i in info.splitlines() if 'Pages:' in i or 'Page size:' in i]
    sheet([p/'Front-independent.png',p/'Spare-independent.png',p/'Front-early.png'],3,p/'earlier.png',415)
for a in products:
    case=Path('cases')/a
    for k,v in {'new-date':edit(source,'studio-21',date='2027-04-21'),'undone-date':source,'saved-spare':source,'back-to-saved':source,'undo-import':source,'reimport':source,'new-roundtrip':read('recovery/'+a+'/new-project.json')}.items():
        path=case/(k+'.json')
        if path.is_file():result[str(path)]=read(path)==v
write('early-inspection.json',result)
print(result)
