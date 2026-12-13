import json
from pathlib import Path
from collections import Counter
xml=json.loads(Path('xml.json').read_text())
cases=[json.loads(f.read_text()) for f in sorted(Path('captures').rglob('events.json'))]
def output(version,w,route,stem):
    return xml[f'captures/{version}/{w}/{route}/{stem}.svg']
def states(version,w,route):
    return {e['step']:e for e in json.loads(Path(f'captures/{version}/{w}/{route}/events.json').read_text())['events']}
ids=lambda row:[x['id'] for x in row['objects']]
base=ids(xml['bay.svg'])
panels=0
for case in cases:
    if case['version']!='v5':continue
    assert case['completed'] and not case['errors']
    for e in case['events']:
        if len(e['selected'])!=1:continue
        item=next(x for x in e['children'] if x['id']==e['selected'][0])
        assert e['fields']['elem_id'][:2]==[item['id']]*2, (case['kind'],e['step'])
        assert e['fields']['elem_class'][:2]==[item['cls'] or '']*2
        panels+=1
summary=[]
for w,h in [(1440,900),(390,640),(320,480)]:
    get=lambda k,n:output('v5',w,k,n)
    ev=lambda k:states('v5',w,k)
    assert ids(get('noEdit','unchanged'))==base
    assert ev('edit')['first-cycle']['selected']==['teak']
    assert ev('reverse')['reverse-cycle']['selected']==['estuary']
    for v,prefix in [('v4','lagoon'),('v5','teak')]:
        assert ids(output(v,w,'edit','append'))==[prefix+'q',*base[1:]]
        assert ids(output(v,w,'edit','append-undo'))==base
        assert ids(output(v,w,'edit','append-redo'))==[prefix+'q',*base[1:]]
        assert states(v,w,'edit')['first-focused']['fields']['elem_id'][0]==prefix
    assert ids(get('reverse','reverse'))==(['teak','lagoonz','estuary','pier'] if w==1440 else ['teak','lagoon','estuaryz','pier'])
    assert ids(get('switch','after-switch'))==['teak','lagoon','estuaryv','pier']
    for n,expected in [('rename','Elm'),('rename-undo','El'),('rename-redo','Elm'),('renewed','Elmr'),('renewed-undo','Elm'),('renewed-redo','Elmr')]:
        assert ids(get('flow',n))==[expected,*base[1:]]
        assert get('flow',n)['samePaintingAsInput']
    for n,name,cl in [('id-class','松灣5','海濱 雲朵'),('class-undo','松灣5','warm'),('id-undo','teak','warm'),('id-redo','松灣5','warm'),('class-redo','松灣5','海濱 雲朵'),('more','松灣5','海濱 雲朵d'),('more-undo','松灣5','海濱 雲朵'),('more-redo','松灣5','海濱 雲朵d')]:
        row=get('attrs',n)
        assert ids(row)==[name,*base[1:]] and row['objects'][0]['class']==cl
        assert row['samePaintingAsInput'] and row['objects'][1:]==get('noEdit','unchanged')['objects'][1:]
    hist=ev('history')
    assert [hist[n]['focus'] for n in ['open-undone','open-redone','select-lagoon','move-undone','move-redone']]==['tool_undo','tool_redo','BODY','tool_undo','tool_redo']
    assert [get('history',s)['objects'][1]['cx'] for s in ('moved','undone','redone')]==['147','146','147']
    for n,txt in [('texts','Harb晴灣or'),('continued','Harb晴灣ori')]:
        assert [e['content'] for e in get('text',n)['objects'] if e['type']=='text']==[txt,'N8沙洲']
    color=ev('color')
    assert color['colored']['selected']==['lagoon','teak']
    assert color['modified']['selected']==['estuary']
    for stage in ['revert','reapply','integrated-open']:
        source='multi' if stage=='revert' else 'colored'
        for prop in ['fill','alpha','stroke','sw','opacity','box']:
            assert [x[prop] for x in color[stage]['children']]==[x[prop] for x in color[source]['children']], (w,stage,prop)
    assert get('color','integrated')['rgba']==[[63,63,63,166],[63,63,63,204],[153,68,102,230]]
    assert get('color','integrated')['objects'][2]['class']=='deltav'
    for v in ['v5','v4','upstream']:
        assert not states(v,w,'openUndo')['just-undo']['children'] and ids(output(v,w,'openUndo','after-undo'))==base
        if w==1440:assert output(v,w,'double','undone')['objects'][-1]['content']=='Harbokr'
    for v in ['v5','v4']:
        assert not states(v,w,'text-undo')['undo-text']['children']
        assert output(v,w,'text-undo','after-undo')['objects'][-1]['content']=='Harbokr'
        assert output(v,w,'text-undo','recovered')['samePaintingAsInput']
        if w==1440:continue
        assert states(v,w,'visible')['zh']['hit']['uncoveredWidth']==0
        assert ids(output(v,w,'gesture','swipe'))==([*base,'svg_1'] if w==390 else base[1:])
        assert ids(output(v,w,'gesture-id','swipe'))==(['松灣5',*base[1:],'svg_1r'] if w==390 else [*base[1:],'松灣5r'])
        for route,first in [('gesture','teak'),('gesture-id','松灣5')]:
            recovered=output(v,w,route,'undo-gesture')
            assert ids(recovered)==[first,*base[1:]] and recovered['samePaintingAsInput']
    summary.append({'viewport':[w,h],'cycle':'pass','realIdInput':'teakq','idClass':'pass','historyMove':[146,147,146,147],'palette':'pass','textCompositionAndReopen':'pass','swipe':{1440:'not-applicable',390:'clone',320:'delete'}[w],'swipeAfterId':{1440:'not-applicable',390:'clone-then-svg_1r',320:'move-rect-to-top'}[w]})
result={'revision':'selection-event-v5','status':'blocked','selectionFix':'pass','releaseReady':False,'scope':'REVIEW-v5.md','initialAssessment':'preliminary.md','findings':[{'severity':'blocking','title':'手機頂列水平滑動意外執行指令，下一字可寫到複本','reproducedIn':['v5','v4'],'evidence':'captures/{v5,v4}/{390,320}/{gesture,gesture-id,visible}/','replay':'gesture.cjs','recovery':'滑動後一次 Undo。續打一字後兩次 Undo 並重新保存。'},{'severity':'inherited','title':'既有文字編輯未形成獨立復原操作，復原開檔後畫布與原生下載內容分離','reproducedIn':['v5','v4','upstream-desktop-double-click'],'evidence':'captures/{v5,v4,upstream}/1440/double/'}],'views':summary,'singleSelectionAndBothFields':panels,'runs':dict(Counter(r['version'] for r in cases)),'interrupted':dict(Counter(r['version'] for r in cases if not r.get('completed'))),'browserErrors':{v:sum(len(r['errors']) for r in cases if r['version']==v) for v in ['v5','v4','upstream']},'nativeSvg':len(xml)-1,'xmlParsedAndRenderedIncludingInput':len(xml),'evidence':'xml.json','fullReview':'review.md'}
Path('result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False))

