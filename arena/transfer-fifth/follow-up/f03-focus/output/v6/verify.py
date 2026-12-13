from pathlib import Path
import json
xml=json.loads(Path('xml.json').read_text())
cases=[json.loads(p.read_text()) for p in sorted(Path('v6').rglob('events.json'))]
def ids(row):return [i['id'] for i in row['objects']]
base=ids(xml['bay.svg'])
summary=[]
assert len(cases)==41
for w,h in [(1440,900),(390,640),(320,480)]:
    events={}
    focus=panels=0
    swipes=[]
    checked=set()
    for case in cases:
        if case['width']!=w:continue
        assert case.get('completed') and not case['errors'],case.get('error') or case['errors']
        kind=case['kind']
        evs=case['events']
        events[kind]={e['step']:e for e in evs}
        for i,e in enumerate(evs):
            trace=e.get('trace')
            if trace:
                prev=evs[i-1]
                for k in ['selected','children','undo','redo','next','focus']:assert e[k]==prev[k],(w,kind,e['step'],k)
                assert e['toolbar']['scroll']!=prev['toolbar']['scroll']
                swipes.append([kind,e['step'],trace['start'][1],prev['toolbar']['scroll'],e['toolbar']['scroll']])
            if len(e['selected'])==1:
                item=next(x for x in e['children'] if x['id']==e['selected'][0])
                assert e['fields']['elem_id'][:2]==[item['id']]*2, (kind,e['step'])
                assert e['fields']['elem_class'][:2]==[item['cls'] or '']*2
                panels+=1
            if e['focus'] in ['elem_id','elem_class'] and not trace and not e['step'].endswith('-before'):
                toolbar=e['toolbar']
                hit=toolbar['hit']
                assert hit['total']==hit['uncovered'] and hit['box'][0]>=toolbar['stickyRight'] and hit['box'][1]<=w,(w,kind,e['step'],hit)
                assert e['chain'][-1][1]==e['fields'][e['focus']][0]
                focus+=1
    def get(route,file,order=base,same=None):
        path=f'v6/{w}/{route}/{file}.svg'
        row=xml[path]
        assert ids(row)==order,(path,ids(row),order)
        if same is not None:assert row['samePaintingAsInput']==same,path
        checked.add(path)
        return row
    ref=get('noEdit','unchanged',base,True)
    if w!=1440:
        assert get('gestures','swipe',base,True)['objects']==ref['objects']
        assert get('tools','drag-move-top',base,True)['objects']==ref['objects']
        assert events['gestures']['gesture-1' if w==390 else 'gesture-2']['trace']['start'][1]==('tool_clone' if w==390 else 'tool_delete')
        assert events['tools']['command-drag']['trace']['start'][1]=='tool_move_top'
    after=events['afterField']
    assert after['after-replacement']['selected']==['松灣5']
    assert after['after-replacement']['toolbar']['scroll']==after['Control+a']['toolbar']['scroll']
    assert after['caret-end']['chain'][-1][2:]==[3,3]
    assert after['after-suffix']['chain'][-1][2:]==[4,4]
    assert after['reopened']['selected']==['松灣5r']
    for file,expected in [('swipe','松灣5r'),('undo-suffix','松灣5'),('redo-suffix','松灣5r')]:
        row=get('afterField',file,[expected,*base[1:]],True)
        assert row['objects'][1:]==ref['objects'][1:]
    assert get('entry','after-entry',['teakt',*base[1:]],True)['objects'][0]['class']=='晴灣 松林遠'
    for k,order in [('clone',base+['svg_1']),('delete',base[1:]),('move_top',[*base[1:],'teak'])]:
        assert events['tools']['tap-'+k]['tap']['target']=='tool_'+k
        before=get('tools',k,order)
        assert get('tools',k+'-undo',base,True)['objects']==ref['objects']
        assert get('tools',k+'-redo',order)['objects']==before['objects']
    for file,order in [('cloned',base+['svg_1']),('undo-clone',base),('redo-clone',base+['svg_1'])]:get('shortcut',file,order)
    assert events['edit']['first-cycle']['selected']==['teak']
    assert events['reverse']['reverse-cycle']['selected']==['estuary']
    for file,name in [('append','teakq'),('append-undo','teak'),('append-redo','teakq')]:get('edit',file,[name,*base[1:]],True)
    get('reverse','reverse',['teak','lagoonz','estuary','pier'] if w==1440 else ['teak','lagoon','estuaryz','pier'],True)
    get('switchShape','after-switch',['teak','lagoon','estuaryv','pier'],True)
    for n,expected in [('rename','Elm'),('rename-undo','El'),('rename-redo','Elm'),('renewed','Elmr'),('renewed-undo','Elm'),('renewed-redo','Elmr')]:
        get('flow',n,[expected,*base[1:]],True)
    for n,name,cl in [('id-class','松灣5','岸邊 雲雀'),('class-undo','松灣5','warm'),('id-undo','teak','warm'),('id-redo','松灣5','warm'),('class-redo','松灣5','岸邊 雲雀'),('more','松灣5','岸邊 雲雀d'),('more-undo','松灣5','岸邊 雲雀'),('more-redo','松灣5','岸邊 雲雀d')]:
        row=get('attrs',n,[name,*base[1:]],True)
        assert row['objects'][0]['class']==cl and row['objects'][1:]==ref['objects'][1:]
    hist=events['history']
    assert [hist[n]['focus'] for n in ['open-undone','open-redone','select-lagoon','move-undone','move-redone']]==['tool_undo','tool_redo','BODY','tool_undo','tool_redo']
    assert [get('history',s)['objects'][1]['cx'] for s in ('moved','undone','redone')]==['147','146','147']
    for n,txt in [('texts','Harb泉水or'),('continued','Harb泉水ori')]:
        assert [i['content'] for i in get('text',n,base+['svg_1'])['objects'] if i['type']=='text']==[txt,'D6灣澳']
    color=events['color']
    assert color['colored']['selected']==['lagoon','teak']
    assert color['modified']['selected']==['estuary']
    for stage in ['revert','reapply','integrated-open']:
        source='multi' if stage=='revert' else 'colored'
        for prop in ['fill','alpha','stroke','sw','opacity','box']:
            assert [x[prop] for x in color[stage]['children']]==[x[prop] for x in color[source]['children']], (w,stage,prop)
    painted=get('color','integrated')
    assert painted['rgba']==[[63,63,63,166],[63,63,63,204],[153,68,102,230]]
    assert painted['objects'][2]['class']=='deltav'
    assert checked=={p for p in xml if p.startswith(f'v6/{w}/')},w
    summary.append(dict(viewport=[w,h],routes=len(events),singleSelectionFields=panels,focusedInputObservations=focus,swipes=swipes,observedAfterSuffix=after['after-suffix']['toolbar']['hit'],unchangedSelectionAfterSwipe=after['caret-end']['selected'],nativeSvg=len(checked)))
result=dict(revision='toolbar-gestures-v6',scope='Author observations only',independentReview='pending',views=summary,routes=len(cases),nativeSvg=len(xml)-1,browserErrors=sum(len(row['errors']) for row in cases),nativeReadback='xml.json',method='Per-file ordered object IDs and attributes via ElementTree, independent librsvg renderings, real pointer/touch/keyboard input and screenshots. Visibility counted at focused input and editing observations. Intentional manual scrolling and pre-swipe observations are listed separately.')
Path('verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False))
