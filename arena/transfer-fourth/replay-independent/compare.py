"""比較重播產物與封存功能紀錄。先跑 validate.py，曲線另在該次重播目錄執行 python3 -B ../assemble.py。"""
from validate import *
archive=P(sys.argv[1]).resolve()
report={'group':3,'comparedAt':datetime.now(timezone.utc).isoformat(),'tokens':None,'cost':None,'tasks':{}}
for task in (C,H):
    independent=read(BASE/task/'independent.json')
    run=BASE/independent['root']
    expected=read(BASE/task/'checks.json')['checks']
    old=read(archive/task/'group-3/functions.json')
    fresh=read(run/'functions.json')
    op=independent['operations']
    summary={'root':independent['root'],'native':independent['totals']['native'],
             'independent':'%s/independent.json'%task,'display':independent['totals']['display'],
             'exit':int((BASE/task/'replay.exit').read_text()),'products':{},
             'eventFailures':op['failures'],'retry':op['corrections'],
             'firstInputCount':op['events']['first-type' if task==C else 'first-key'],
             'firstInputMismatch':op['firstInputMismatch'],'finalInputMismatch':op['finalInputMismatch'],
             'independentIssues':[dict(path=k,errors=v['errors']) for k,v in {**independent['native'],**independent['display']}.items() if v['errors']],
             'missing':independent['missing'],'differentMetadata':[k for k in old.keys()|fresh.keys() if k!='products' and old.get(k)!=fresh.get(k)],
             'nativeDownloadsLogged':op['events']['download'],'replayIssues':[]}
    report['tasks'][task]=summary
    if task==C:
        for a in aliases(C):
            records=read(run/'measurements'/f'{a}.json')
            summary['replayIssues'].extend([[key,d['discrepancies']] for key,d in records.items() if d['discrepancies']])
        points=[z for q in independent['native'].values() for z in q.get('predictions',[])]
        summary['predictions']=len(points)
        summary['maxAbsoluteErrorMgL']=max(z['absError'] for z in points)
        summary['minNonIntegerDecimals']=min(z['digits'] for z in points if F(z['value']).denominator!=1)
        summary['selectionTrace']=[dict(tab=x['count'],current=x['active']) for x in read(run/'reverse-import/V18/1440x900/events.json') if x['what']=='tab-after-select']
        summary['separateStandardsImport']={k:len(v['u']) for k,v in independent['display'].items() if k.endswith('/csv-received')}
    else:
        summary['replayIssues']=read(run/'native-comparisons.json')['differentFiles']
        summary['outsideAtReceipt']=[x for x in op['received'] if not x['target']['on']]
    missingEvidence=[]
    for a in aliases(task):
        left=old['products'][a]['checks']
        right=fresh['products'][a]['checks']
        rows=[]
        for n,title in enumerate(expected,1):
            before=left[n-1]
            after=right[n-1]
            delta=[k for k in sorted(before.keys()|after.keys()) if before.get(k)!=after.get(k)]
            problems=[f for f in after['evidence'] if not (run/f).is_file()]
            missingEvidence.extend(problems)
            assoc=[]
            for f in after['evidence']:
                stem=f.removesuffix('.aria').removesuffix('.ui.json')
                if f in independent['native']:assoc.append(f)
                if stem in independent['display']:assoc.append(stem)
            res=dict(number=n,check=title,original=before['status'],replay=after['status'],actual=after['actual'],
                     definitionMatches=before['check']==after['check']==title and before['number']==after['number']==n,
                     changedFields=delta,evidenceCount=len(after['evidence']),missingEvidence=problems,independentRecords=assoc)
            if delta:res['before']={k:before.get(k) for k in delta}
            rows.append(res)
        summary['products'][a]=dict(originalCount=len(left),replayCount=len(right),checks=rows)
    allchecks=[r for x in summary['products'].values() for r in x['checks']]
    summary['replayStatus']=Counter(r['replay'] for r in allchecks)
    summary['changedChecks']=sum(bool(r['changedFields']) or not r['definitionMatches'] for r in allchecks)
    summary['missingEvidence']=len(set(missingEvidence))
    print(task,'metadata',summary['differentMetadata'],'summary',summary['replayStatus'],'changed',summary['changedChecks'],'missing evidence',summary['missingEvidence'])
    print('raw issues',summary['replayIssues'],summary['independentIssues'])
    print('different',[(a,r['number'],r['changedFields']) for a,d in summary['products'].items() for r in d['checks'] if r['changedFields']])
    print('without direct data or display',[(a,r['number']) for a,d in summary['products'].items() for r in d['checks'] if not r['independentRecords']])
report['downloadCount']=sum(sum(t['native'].values()) for t in report['tasks'].values())
report['displayCount']=sum(t['display'] for t in report['tasks'].values())
report['changedChecks']=sum(t['changedChecks'] for t in report['tasks'].values())
report['adapter']={'replayChanged':False,'independentParser':'首次擷取單檔匯入列 ID 時，字串轉義把規則中的詞界轉成退格字元。修正本地解析器後以原畫面重跑。','before':'partial-initial.json','after':'partial-retest.json'}
save(BASE/'checks.json',report)

