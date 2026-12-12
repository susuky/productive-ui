from flow import *
from public import fetch
from decimal import Decimal as D,ROUND_HALF_UP
import subprocess
target=REV/sys.argv[1]
target.mkdir(parents=True,exist_ok=False)
def calculation(width,height,f,g):
    x,y=D(str(width)),D(str(height))
    frame=2*(x+y)/100*({'wood':420,'aluminum':360}[f])
    glass=x*y/10000*({'standard':800,'low':1600}[g])
    return [str(frame),str(glass),450,int((frame+glass+450).quantize(D('1'),rounding=ROUND_HALF_UP))]
def read(path):return json.loads(path.read_text())
def textpdf(file,path):
    subprocess.run(['pdftotext','-layout',str(file),str(path)],check=True)
    return ' '.join(path.read_text().split())
money={
'U03':[(45.5,60,'aluminum','low','client'),(45.5,70,'aluminum','low','revised')],
'U04':[(42,59.4,'aluminum','low','customer'),(42,59.4,'wood','standard','recipient')],
'U06':[(30,40,'wood','low','client'),(50,40,'aluminum','standard','revised'),(42,59.4,'wood','low','mine')]}
with browser_start() as b:
    for site in list(sites)[1:]:
        auth=ROOT/site;ev=auth/'evidence'
        info={'utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'license':(auth/'LICENSE').read_text().splitlines()[:3]}
        urls=re.findall(r'\]\(([^)]+)\)',(auth/'REPORT.md').read_text())
        info['report-links']=[(x,(auth/x).exists()) for x in urls if not x.startswith('http')]
        info['report-online']=[x for x in urls if x.startswith('https')]
        info['calculations']=[]
        p=use(b,1440,900)
        for w,h,f,g,name in money[site]:
            values=calculation(w,h,f,g)
            row={'measurements':[w,h,f,g],'amounts':values,'author-document':name}
            if name=='recipient':
                r=read(ev/'recipient.json')['records'][0];row['document-fields']=[r[k] for k in ['width','height','frame','glass','customer','notes']]
            else:
                p.goto((ev/(name+'.html')).as_uri())
                row['document-text']=p.locator('body').inner_text()
                row['total-found']=format(values[-1],',') in row['document-text']
                if (ev/(name+'.pdf')).exists():
                    row['author-pdf']=textpdf(ev/(name+'.pdf'),target/(site+'-author-pdf.txt'))
            info['calculations'].append(row)
        p.goto((REV/'trial'/site/'320'/'08-quote.html').as_uri())
        p.pdf(path=target/(site+'.pdf'),format='A4',print_background=True)
        info['independent-pdf']=textpdf(target/(site+'.pdf'),target/(site+'-self-pdf.txt'))
        p.context.close()
        info['comparisons']={str((w,h)):[calculation(w,h,f,g)[-1] for f in ['wood','aluminum'] for g in ['standard','low']] for w,h in [(20,30),(25,30),(30,40),(30,50),(42,59.4),(50,70)]}
        if (ev/'search.json').exists():
            info['trials']=[]
            rows=read(ev/'search.json')['trials']
            for i,t in enumerate(rows):
                raw=t['raw_response'];results=t['results']
                offsets=[raw.find(r['url']) for r in results]
                item={'id':t['case_id'],'at':t['observed_at'],'prompt':t['prompt'],'length':len(raw),'results':len(results),'ranks':[r['rank'] for r in results],'raw-url-offsets':offsets,'recorded-in-order':all(i>=0 for i in offsets) and sorted(offsets)==offsets,'target-matches':[r for r in results if 'susuky.github.io/productive-ui/studies/frame-studio' in r['url']],'source-links':[(r['rank'],r['url']) for r in results if r['url'] in info['report-online']]}
                if (ev/'captures.json').exists():item['captured-response-equal']=read(ev/'captures.json')[i]['raw_response']==raw
                info['trials'].append(item)
        if site!='U04':
            with server(site) as url:
                p=use(b,320,568);p.goto(url);p.wait_for_timeout(280)
                if site=='U06':
                    tap(p.locator('a[href="quote/"]').first)
                    tap(p.get_by_role('link',name='Try Pine Ridge'))
                else:tap(p.locator('a[href="#try-print"]').first)
                p.wait_for_timeout(280)
                snapshot(p,target,site+'-english-try')
                info['trial-via-home']=[job_data(p),readtotal(p)]
                p.context.close()
        print(site,'links',all(v for x,v in info['report-links']),'financial',[r.get('total-found',r.get('document-fields')) for r in info['calculations']],'ranks',[(t['id'],t['recorded-in-order'],t.get('captured-response-equal'),t['source-links']) for t in info.get('trials',[])],flush=True)
        save(target/(site+'.json'),info)
fetch(('license',read(REV/'supplementary'/'U04.json')['jsonld'][0]['license']))
fetch(('share',read(REV/'supplementary'/'U06.json')['jsonld'][0]['screenshot']))

