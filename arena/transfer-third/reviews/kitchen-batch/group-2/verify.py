"""Replay the calculations from supplied inputs and compare every downloaded CSV and JSON."""
from pathlib import Path
from decimal import Decimal
import os, csv, json, re
here=Path(__file__).resolve().parent
task=here.parent.parent
run=here/os.environ.get('RUN','.')
def load(p):
    return json.loads(p.read_text(encoding='utf-8-sig'),parse_float=Decimal)
def save(p,obj):
    p.write_text(json.dumps(obj,indent=2,ensure_ascii=False,default=str)+'\n')
def text(p):
    return p.read_text(encoding='utf-8')
group=next(g for g in load(task/'comparison.json')['groups'] if g['group']==2)
products=[e['alias'] for e in group['entries']]
dims=['%sx%s'%tuple(s) for s in load(task/'review.json')['viewports'][1:]]
recipes=[load(task/'original/samples'/f'{r}.json') for r in ['chicken-rice','egg-rice','tofu-soup','mushroom-omelet']]+[load(task/'lime-egg.json')]
base=[3,1,2,2,0]
phone=[3,3,2,2,1]
stages={'base':base, 'egg3':[3,3,2,2,0], 'egg1':base, 'removed':[3,1,0,2,0], 'undone':base,**{s:phone for s in dims}}
def quantities(plan):
    rows={}
    for r,n in zip(recipes,plan):
        if n==0:continue
        for i in r['ingredients']:
            key=i['itemId'],i['unit']
            amount=Decimal(i['quantity'])*n/r['servings']
            if key not in rows: rows[key]={**i,'quantity':Decimal(0)}
            rows[key]['quantity']+=amount
    return rows
names=['itemId','name','variant','quantity','unit']
def simplify(value): return re.sub(r'\s+','',value)
def compare_csv(file,plan,aria,body):
    with file.open(encoding='utf-8-sig',newline='') as handle:
        reader=csv.DictReader(handle)
        rows=list(reader)
        header=reader.fieldnames
    expected=quantities(plan)
    observed={}
    diff=[]
    mismatch=[]
    boxes=[simplify(m) for m in re.findall(r'checkbox "([^"]+)"',text(aria))]
    visible=simplify(text(body))
    for item in rows:
        k=item.get('itemId'),item.get('unit')
        if k in observed: diff.append(['duplicate',k])
        try:
            assert re.fullmatch(r'\d+(?:\.\d+)?',item['quantity'])
            observed[k]={**item,'quantity':Decimal(item['quantity'])}
        except (AssertionError,TypeError,KeyError):
            diff.append(['quantity',item])
    for k in expected.keys()|observed.keys():
        if expected.get(k)!=observed.get(k):diff.append([k,expected.get(k),observed.get(k)])
    for k,r in expected.items():
        label=r['name']+r['variant']
        amount=format(r['quantity'],'f')
        if '.' in amount:amount=amount.rstrip('0').rstrip('.')
        total=amount+r['unit']
        if (label+total not in boxes and label+'採買總量'+total not in boxes) or label not in visible or total not in visible:
            mismatch.append([k,label,total])
    return {'header':header,'rows':rows,'rowCount':len(rows),'expectedCount':len(expected),'problems':diff,'uiProblems':mismatch,'checkboxCount':len(boxes),'csvMatches':not diff and header==names and len(rows)==len(expected),'uiMatches':not mismatch and len(boxes)==len(expected)}
def verify(alias):
    src=run/'downloads'/alias
    work=load(src/'work.json')
    single=load(src/'egg-rice.json')
    imported={r['id']:r for r in work['recipes']}
    planned={r['id']:r['servings'] for r in work['plan']}
    active=work.get('active',work.get('activeId'))
    desktop=run/'desktop'
    data={'workRecipes':{r['id']:r['servings'] for r in work['recipes']},'workPlan':planned,'active':active,
          'sameRecipes':len(work['recipes'])==5 and imported=={r['id']:r for r in recipes},
          'samePlan':len(work['plan'])==4 and planned=={r['id']:n for r,n in zip(recipes,base) if n},
          'sameOriginal':single==recipes[1],'reimport':text(desktop/f'{alias}-reimport-visible.txt'),
          'shopping':{},'phones':{}}
    for stage,servings in stages.items():
        path=run/'mobile'/f'{alias}-{stage}-shopping' if stage in dims else desktop/f'{alias}-{stage}'
        data['shopping'][stage]=compare_csv(src/(stage+'.csv'),servings,Path(str(path)+'.txt'),Path(str(path)+'-visible.txt'))
    for s in dims:
        pre=run/'mobile'/f'{alias}-{s}'
        rx=load(Path(str(pre)+'-received.json'))
        rx['reopenedPlan']=[line.strip() for line in text(Path(str(pre)+'-plan.txt')).splitlines() if any(r['title'] in line for r in recipes)]
        data['phones'][s]=rx
    return data
if __name__=='__main__':
    for a in products:
        result=verify(a)
        save(run/(a+'-parsed.json'),result)
        print(a,'sameRecipes',result['sameRecipes'],'samePlan',result['samePlan'],'sameOriginal',result['sameOriginal'],'active',result['active'])
        for k,v in result['shopping'].items():
            print('  ',k,v['rowCount'],v['csvMatches'],v['uiMatches'],v['problems'],v['uiProblems'])
        for dim,rx in result['phones'].items():
            print('  ',dim,rx['servings'],rx['field'],'plus',rx['plus'])
        print(result['phones']['320x480']['reopenedPlan'])

