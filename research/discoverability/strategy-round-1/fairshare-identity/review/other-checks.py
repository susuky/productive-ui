from recalculate import readc,readj,here,evaluate,calc
from datetime import datetime,timezone
from pathlib import Path
from decimal import Decimal as D
import json, re
report=dict(at=datetime.now(timezone.utc).isoformat(),recomputed=[],offline=[],sources={},screenSummaries=[])
for a in ['original','P02','P04','P06']:
    entry={'original':'sample','P02':'service-charge','P04':'table-fee','P06':'service'}[a]
    for width in ['1440','390','320']:
        s=here/'scenarios'/a/width
        ev=readj(s/'events.json')
        assert ev['completed'] and ev['blockedMismatch'] and ev['afterAll']=='true'
        for name in ['percentage','six']+(['deep-link'] if a=='P02' else []):
            r=evaluate(s,name+'.json',[name+'.csv']);report['recomputed'].append(r)
            assert r['recomputed_cents'][-1][2:]=={'percentage':(3806,1304,1210,1292),'six':(4650,1588,1487,1575),'deep-link':(2839,1170,630,1039)}[name]
        access=here/'access'/a/width;acc=readj(access/'access.json')
        assert acc['completed'] and acc['offline']['root']['sampleVisible']
        report['offline'].append(dict(alias=a,width=int(width),page=acc['locationBefore'],test=acc['offline'],try_bottom=acc['tryBottom'],visible_rows=acc['visibleDishes'],downloads=acc['downloads']))
        assert readj(access/'static-sample.json')==readj(here/'links'/a/width/'sample.json')
        if a!='original':
            for name,csv in [('sample','split'),(entry,entry)]:
                r=evaluate(access,'static-'+name+'.json',['static-'+csv+'.csv']);report['recomputed'].append(r)
        s=readj(here/'roundtrip'/a/width/'run.json')['screens'];assert len(s['01-landing']['jsonld'])==1
        meta=json.loads(s['01-landing']['jsonld'][0])
        assert meta['author']['name']=='susuky' and meta['url']==s['01-landing']['canonical']
        report['screenSummaries'].append(dict(alias=a,width=int(width),title=s['01-landing']['title'],canonical=s['01-landing']['canonical'],author=meta['author']['name'],overflow=[k for k,v in s.items() if v['scrollWidth']>int(width)+1]))
    d=here/'blank'/a
    ev=readj(d/'events.json')
    assert ev['completed'] and ev['blocked'] and 'Undid' in ev['pages']['undo']['text']
    for label in ['actual']+{'original':[],'P02':['fee-two','fixed'],'P04':[],'P06':['weighted']}[a]:
        r=evaluate(d,label+'.json',[label+'.csv']);report['recomputed'].append(r)
        if label=='actual':assert readc(d/'actual.csv')==readc(here/'links'/a/'320'/('export-'+entry+'.csv'))
        if label=='fee-two':assert r['recomputed_cents'][-1][2:]==(2839,1215,675,949)
        if label=='fixed':assert readc(d/'actual.csv')==readc(d/'fixed.csv')
        if label=='weighted':assert r['recomputed_cents'][-4][2:]==(600,400,200,0)
    if a=='P06':assert '$43.31' in ev['pages']['percent-with-fee']['text']
    path=here.parent/(a if a=='original' else a+'/site')/'productive-ui/apps/fairshare'
    report['sources'][a]={}
    for name in ['README.md','evidence.md']:
        links=re.findall(r'\]\(([^)]+)\)',(path/name).read_text())
        inspected=[dict(link=x,available=(path/x.split('#')[0]).is_file()) for x in links if not x.startswith('https:')]
        report['sources'][a][name]=inspected
        print(a,name,'missing local links:',[x['link'] for x in inspected if not x['available']])
    if a=='P06':
        inputs=readj(here.parent/'P06/.work/discoverability/queries.json')
        for name in ['captures','postcaptures']:
            block=readj(here.parent/f'P06/.work/discoverability/{name}.json')
            counts=[]
            for row in block:
                raw=row['raw_response'].splitlines();assert len(row['results'])==len(raw)==5
                for n,(result,line) in enumerate(zip(row['results'],raw),1):
                    assert result['rank']==n and result['url'] in line
                counts.append(dict(prompt=row['prompt'],target=[item for item in row['results'] if item['url'] in inputs['target']['urls']],urlsReconciled=len(raw)))
            report['sources'][a][name]=counts
    if a=='P04':
        lists=readj(here.parent/'P04/checks/search.json');allrefs=[x for q in lists for x in q['observed_urls']]
        report['sources'][a]['queries']=[dict(prompt=q['q'],count=len(q['observed_urls'])) for q in lists]
        for f in ['brand-rendered','guide-rendered','hiyori-rendered','competitor']:
            ref=readj(here.parent/f'P04/checks/{f}.json')['url']
            report['sources'][a][f]=dict(url=ref,inSearch=ref in allrefs)
        matched=readj(here/'competitor/test.json')['perDiner'];assert matched==['US$20.00','US$12.00']
    if a=='P02':
        report['sources'][a]['statusThenNow']=[dict(url=x['url'],original=x['status'],repeat=y['status']) for x in readj(here.parent/'P02/checks/entries.json') for y in readj(here/'external.json') if x['url']==y['url']]
report['additionalJsonCases']=len(report['recomputed'])
report['additionalCsv']=sum(len(q['csv']) for q in report['recomputed'])
report['allCsv']=report['additionalCsv']+sum(len(q['csv']) for q in readj(here/'arithmetic.json')['cases'])
report['fractions']={
    'P02 Kai USD':str(round(D(316)*D('11.55')/D('31.55')/100,4)),
    'P06 initial discount cents':[str(round(D(300)*gross/D(4350),2)) for gross in (1490,1383,1477)],
    'P06 service discount cents':[str(round(D(300)*gross/D(4950),2)) for gross in (1690,1583,1677)]}
print(report['fractions'])
print('additional JSON',report['additionalJsonCases'],'additional CSV',report['additionalCsv'],'all CSV',report['allCsv'])
(here/'other-results.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
