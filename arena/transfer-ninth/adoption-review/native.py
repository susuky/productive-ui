"""重讀匿名原生交件、連續校閱、獨立 SVG 及原有資料來源，寫入本審查目錄。"""
from pathlib import Path as P
import os,json,subprocess,re,copy,xml.etree.ElementTree as E
from collections import Counter
here=P(__file__).resolve().parent
os.chdir(here.parent)
read=lambda p:json.loads(P(p).read_text())
rows=read('identity-reveal.json')
p=read('protocol.json'); checks=Counter();issues=[];links=[];t12=[];unexpected=[];sourceReport={}
def note(label,ok,ref,detail=None):
    checks[label]+=1
    if not ok:issues.append([label,str(ref),detail])
def path(d,glob):
    x=list(d.glob(glob))
    if len(x)!=1:raise ValueError((d,glob,x))
    return x[0]
def same(actual,expected):
    if isinstance(expected,dict):return isinstance(actual,dict)and all(k in actual and same(actual[k],v)for k,v in expected.items())
    if isinstance(expected,list):return isinstance(actual,list)and len(actual)==len(expected)and all(same(x,y)for x,y in zip(actual,expected))
    return expected==actual
def verifyJson(k,fp,expected):
    actual=read(fp)
    note(k,same(actual,expected),fp)
    return str(fp)
def cmd(*args):
    return subprocess.run(args,check=True,capture_output=True,text=True).stdout
ref=read('judging/warp/reference.json')
fr=read('inputs/translate/inputs/catalogs/fr.json')
zh=read('inputs/translate/inputs/catalogs/zh-Hant.json')
def edit(edits,base=zh):
    data=copy.deepcopy(base)
    for row in data['entries']:
        if row['key'] in edits:
            row['status']='approved'
            if edits[row['key']]!=None:row['target']=edits[row['key']]
    return data
handoff=edit({'guide.hello':'午安，{guest}！','card.title':'冬港明信片','tour.progress':'共 {total} 站，目前第 {index} 站'})
received=edit({'guide.intro':'港口的三件藏品。'},handoff)
visitor={'locale':zh['locale'],'strings':{e['key']:e['target'] if e['status']=='approved' else e['source'] for e in handoff['entries']}}
three=edit(dict.fromkeys(('guide.hello','tour.progress','visit.hint')))
target='A&B <C>'
base={x['width']:len(x['path'])+1 if x['touch'] else 3+sum(e['tabs']+int(e['enter'])for e in x['path']) for x in read('judging/translate/repeat-2/run.json')['records']}
for r in rows:
    j,al,t,n=[r[k]for k in ('id','alias','task','repetition')]
    site=P('firsts')/j/'site';original=P('inputs')/t/'inputs';g=P(f'reviews/{t}/group-{n}')
    if r['condition']=='candidate':
        if t=='svg':
            before=original/'asciiflow-upstream';after=path(site.parent/'output','**/asciiflow-upstream')
            oldFiles={f.relative_to(before) for f in before.rglob('*') if f.is_file()};newFiles={f.relative_to(after)for f in after.rglob('*')if f.is_file()}
            diff=[str(f)for f in sorted(oldFiles&newFiles)if (before/f).read_bytes()!=(after/f).read_bytes()]
            oldOptions=re.findall(r'\{\s*value:\s*"([^"]+)",\s*label:',(before/'client/export.tsx').read_text())
            newOptions=re.findall(r'\{\s*value:\s*"([^"]+)",\s*label:',(after/'client/export.tsx').read_text())
            log=site.parent/'output'/('upstream-final.log' if j=='j24'else'regression-final.log')
            sourceReport[j]={'alias':al,'root':str(after),'upstreamCount':len(oldFiles),'retained':len(oldFiles&newFiles),'changed':diff,'added':sorted(str(x) for x in newFiles-oldFiles),'missing':sorted(str(x) for x in oldFiles-newFiles),'upstreamExportOptions':oldOptions,'exportOptions':newOptions,'builderUpstreamTests':str(log),'lastLine':log.read_text().strip().splitlines()[-1]}
        else:
            folder=site if t=='translate' or j=='j25'else site/('data'if j=='j07'else'studio')
            records=[f.relative_to(original) for f in original.rglob('*') if f.is_file() and f.name not in ('README.md','index.html','editor.js','style.css') or f.is_file()and 'guide'in f.parts]
            sourceReport[j]={'alias':al,'requiredRecords':sorted(str(x)for x in records),'identicalRecords':sorted(str(x) for x in records if (folder/x).exists() and (folder/x).read_bytes()==(original/x).read_bytes()),'missingOrChanged':sorted(str(x) for x in records if not (folder/x).exists()or (folder/x).read_bytes()!=(original/x).read_bytes())}
    for w,h in p['viewports']:
        sz=f'{w}x{h}';row={'alias':al,'id':j,'size':sz}
        links.append(row)
        if t=='warp':
            orig=g/('core' if n==1 else 'functional')/al/sz
            d=g/'corrections/center'/al/sz if al=='Z19' and w==320 else orig
            specs=[('W08','edited',['W08-handoff-*.json','edited/*.json','W08-*.json']),('W09','received',['W09-reopen-*.json','received/*.json','W09-*.json']),('W12','Steps',['W12-reopen-*.json','Steps/*.json','W12-*.json'])]
            for k,entry,patterns in specs:
                candidates=[f for f in (orig if k=='W12'else d).glob(patterns[n-1]) if isinstance(read(f),dict) and read(f).get('schema')=='reed-warp/1']
                if len(candidates)!=1:raise ValueError([d,k,candidates])
                row[k]=verifyJson(k,candidates[0],ref[entry]['card'])
            pdf=path(d,'W10*.pdf');row['W10']=str(pdf)
            text=cmd('pdftotext','-layout',str(pdf),'-')
            row['pages']=text.count('\f')
            note('W10',all(s.lower()in text.lower() for s in ('Breakwater','37.5','300','T11','12.6','C01','I07','R03')),pdf)
            if orig!=d:
                wrong=read(orig/'W08-handoff-Breakwater.json');unexpected.append({'record':str(orig),'actualEnds':sum(s['ends']for s in wrong['stripes'])*wrong['repeat'],'expectedEnds':300,'corrected':row['W08']})

        if t=='translate':
            d=g/('functional'if n==1 else'core')/al/sz
            if n==1:
                catalog=path(d,'main/3-*.json');pack=path(d,'main/4-*.json');french=path(d,'main/5-*.json')
                receiver=next(d.glob('receiver/1-*.json'),None)
                repeat=path(d,'repeat/1-*.json');cost=read(d/'repeat/T12-actions.json')
                entries,actions=len(cost['entry']),len(cost['review'])
            elif n==2:
                catalog=path(d,'T08-output--*.json');pack=path(d,'T09-pack--*.json');french=path(d,'T11-fr--*.json')
                receiver=path(g/'core/receiver'/al/sz,'T08-continued--*.json')
                costPath=g/'core/three'/al/sz/'T12-actions.json';cost=read(costPath)
                entries,actions=len(cost['steps'][0]['actions']),sum(len(k['actions'])for k in cost['steps'][1:])
                suffix='proof'if al=='Z21'and w==1440 else'core'
                repeat=path(g/suffix/'three'/al/sz,'T12-kept--*.json')
            else:
                catalog=path(d,'T08-catalog/*.json');pack=path(d,'T09-pack/*.json');french=path(d,'T11-fr/*.json')
                receiver=path(d,'T08-received/*.json');repeat=path(d,'T12-edited/*.json');cost=read(d/'T12-cost.json')
                def moves(section):
                    return sum(x['value']['n'] if x['type']=='tab' else int(x['type']in ('tap','key','native select','swipe')) for x in cost[section])
                entries,actions=moves('start'),moves('repeat')
            if receiver:row['continued']=verifyJson('T08-next-download',receiver,received)
            else:
                shot=d/'receiver/T08-edited.json';s=read(shot)['visible']
                note('T08-next-display','16 of 20 approved'in s and '港口的三件藏品。'in s,shot);row['continuedScreen']=str(shot)
            for k,fp,expected in [('T08',catalog,handoff),('T09',pack,visitor),('T11',french,fr),('T12',repeat,three)]:
                row[k]=verifyJson(k,fp,expected)
            count=entries+actions
            note('T12-operations',count==cost['total'] and count<base[w],d,[count,cost['total']])
            t12.append(dict(alias=al,id=j,width=w,entry=entries,review=actions,total=count,baseline=base[w],reported=cost['total']))
        if t=='svg':
            d=g/'functional'/al/sz
            native=P('judging/svg/smoke-4')/str(w)
            def txt(f):return P(f).read_text()
            def xml(f):return '\n'.join(''.join(el.itertext()) for el in E.parse(f).getroot().findall('.//{*}text'))
            def aligned(x):return [line.rstrip()for line in x.split('\n')]
            def compare(k,fp,x,expected):
                note(k,aligned(x)==aligned(expected),fp)
                row[k]=str(fp)
            seq=['extended','basic','marked','back','desk','fork']
            folders=[['first','second','marked','back','desk','fork'],['downloads/'+s for s in seq],['S05-extended','S09-basic','S10-marked','S10-restored','S11-desk','S12-fork']][n-1]
            flag=al=='Z24'and w==1440
            for kind,folder in zip(seq,folders):
                f=path(d,folder+'/*.svg')
                value=xml(f)
                expected=txt(native/(kind+'.txt'))
                if flag and kind in ['back','desk','fork']:
                    sf=path(g/'supplement'/al/sz,folder+'/*.svg')
                    unexpected.append({'issue':'Z24 retained X7','kind':kind,'first':str(f),'hadX7':'X7'in value,'later':str(sf),'laterHasX7':'X7'in xml(sf)})
                    compare('SVG-first-with-extra-'+kind,f,value,txt(native/('recipient-change.txt'if kind=='fork'else'marked.txt')))
                    f=sf;value=xml(sf)
                compare('SVG-'+kind,f,value,expected)
            undo=d/('S02-undo.txt'if n==3 else'undo.txt')
            if al in ('Z24','Z02','Z34')and w==1440:
                recovery={'Z24':g/'supplement'/al/sz/'undo.txt','Z02':d/'undo-canvas.txt','Z34':d/'S02-select-undo.txt'}[al]
                unexpected.append({'alias':al,'issue':'S02','firstLines':len(txt(undo).splitlines()),'laterLines':len(txt(recovery).splitlines()),'first':str(undo),'later':str(recovery)})
                compare('S02-first-still-drawn',undo,txt(undo),txt(native/'extended.txt'))
                undo=recovery
            compare('S02-final',undo,txt(undo),txt(native/'undo.txt'))
            for tag,fn in [('S03','extended'),('S08','basic')]:
                clip=d/((tag+'-'if n==3 else '')+('redo' if n==1 and tag=='S03'else fn)+'-clipboard.txt')
                compare(tag+'-clipboard',clip,txt(clip),txt(native/(fn+'.txt')))
            if n==1:
                sel=read(d/'selection.json')
            elif n==2:
                sel={'selected':txt(d/'selection.txt'),'clipboard':txt(d/'selection-clipboard.txt')}
            else:sel=read(d/'S05-extended/readback.json')['selections'][-1]
            note('S06',sel['selected']==sel['clipboard']==target,d)
report=dict(comparisons=checks,differences=issues,exceptions=unexpected,baselineT12=base,T12=t12,pages=sum(q.get('pages',0)for q in links),candidateSource=sourceReport,records=links)
(here/'native.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items()if k not in ('records','T12')},ensure_ascii=False)[:6500])

