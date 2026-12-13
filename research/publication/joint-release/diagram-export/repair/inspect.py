from pathlib import Path
from subprocess import check_output
import json, sys
root=Path(__file__).parent
before, after = (sys.argv[1:] or ['before','after'])
def read(name):
    return json.loads((root/name).read_text())
def pixels(folder):
    return check_output(['convert',str(root/folder/'wide/figure.png'),'-format','%[pixel:p{111,309}] %[pixel:p{1635,312}] %[pixel:p{1761,826}] %[pixel:p{1915,698}]','info:'],text=True).split()
sequence=read('inputs/native.json')['pages'][0]['sequence']
events=sequence['events']
people={p['id']:p['native_record']['description'] for p in sequence['participants']}
labels=[e['native_record']['message'] for e in events if not e['kind'].endswith('_END')]
byId=[[str(e['index']),e['kind']] for e in events]
routes=[[people[n['from']],people[n['to']]] for n in [e['native_record'] for e in events] if n['from']]
stages={}
for stage in [before,after]:
    exports=read(stage+'/checks.json')
    for e in exports:
        assert e['stdoutMatches'] and e['outputsPresent'] and e['svgText'] and e['pngSize'][0]==e['width']*2
        for v in e['html']:
            phone=v['viewport']==320
            assert v['styles']==e['stylesheet'] and v['viewport']==v['pageWidth'] and v['orderFirst']==phone
            assert v['titleColor']==('rgb(23, 60, 53)' if e['id']=='plain' else 'rgb(32, 73, 162)' if phone else 'rgb(35, 59, 120)')
            assert v['events']==byId and v['labels']==labels and v['routes']==routes and v['nested']==1
            assert v['collapsed'] and v['expanded'] and v['original']
            if phone:
                assert v['imageWidth']==0
        if stage==after:
            assert e['brandIntact'] and e['brandApplied'] and e['widths']==[e['width']]
            assert e['stylesheet']==('diagram.css' if e['id'].startswith('repeat') else 'styles.css')
            assert all(v['main']==v['viewport'] for v in e['html'])
    wide=next(e for e in exports if e['id']=='wide')['html'][0]
    assert (wide['imageWidth'],wide['figureWidth'],wide['scrollRight'])==(1180,928,252)
    stages[stage]={
      'brandCharacters':[e['inputCharacters'] for e in exports if e['id'].startswith('repeat')],
      'mainWidth':[e['html'][0]['main'] for e in exports if e['id'].startswith('repeat')],
      'views':sum(len(e['html']) for e in exports),
      'pngLeftActorRightActorArrowBorder':pixels(stage)}
print(json.dumps(stages,indent=2))
