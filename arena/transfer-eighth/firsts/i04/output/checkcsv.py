import csv,json
with open('output/sheet.csv',newline='',encoding='utf-8') as file:
    rows=list(csv.DictReader(file))
with open('output/handoff.json') as file:
    original=json.load(file)['cues']
assert original==rows and len(rows)==24
assert rows[16]['note']=='  Keep, "après".\n\n待全暗再降下。\nLine 4 <div> & g \nG'
print('CSV matches all 24 full cue records in order')
