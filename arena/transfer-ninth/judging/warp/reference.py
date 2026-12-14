"""整經卡的獨立算例。從本檔所在目錄定位原始資料，僅輸出評審用量。"""
import csv, json
from decimal import Decimal, ROUND_CEILING
from pathlib import Path
from collections import Counter
from copy import deepcopy

folder = Path(__file__).resolve().parents[2] / 'warp' / 'inputs'
def read(name):
    return json.loads((folder / (name+'.json')).read_text())

stock = {r['yarn']: Decimal(r['metres']) for r in csv.DictReader((folder / 'cones.csv').read_text().splitlines())}
def totals(card):
    end_count = Counter()
    for row in card['stripes']:
        end_count[row['yarn']] += row['ends'] * card['repeat']
    cloth = card['clothCm'] * card['pieces']
    exact = cloth * (Decimal(100) + card['takeUpPct']) / 100 + card['loomCm'] + card['gapCm'] * (card['pieces'] - 1)
    wound = exact.to_integral_value(rounding=ROUND_CEILING)
    metres = {code: n*wound/100 for code,n in end_count.items()}
    return {'orderedRepeat':card['stripes'],'repeat':card['repeat'],'ends':sum(end_count.values()),'widthCm':sum(end_count.values())/card['endsPerCm'],'exactPerEndCm':float(exact),'woundPerEndCm':int(wound),'totalM':float(sum(metres.values())), 'byYarn':{code:{'ends':end_count[code],'pullM':float(m),'shortM':float(max(0,m-stock[code]))} for code,m in metres.items()}}

before = read('breakwater')
edit = deepcopy(before)
edit.update(pieces=2,repeat=5)
edit['stripes'][2]['ends']=8
extra=deepcopy(edit)
extra['stripes'].append(dict(yarn='S08',ends=3))
received=deepcopy(edit)
received['repeat']=3
new={'schema':'reed-warp/1','name':'Steps','endsPerCm':4,'clothCm':40,'pieces':2,'gapCm':6,'loomCm':35,'takeUpPct':5,'repeat':3,'stripes':[{'yarn':'I09','ends':10},{'yarn':'S08','ends':6}]}
cases={'Breakwater':before,'edited':edit,'extra':extra,'received':received,'Dusk':read('dusk'),'Steps':new}
print(json.dumps({k:{'card':card,'result':totals(card)} for k,card in cases.items()},indent=2,ensure_ascii=False))
