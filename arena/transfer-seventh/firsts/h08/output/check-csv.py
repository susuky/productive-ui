import json,csv
for base,file in [('transfer','regions'),('phone','phone')]:
    extracted=json.load(open('output/'+base+'.json'))['regions']
    with open('output/'+file+'.csv',newline='') as f:
        reader=csv.DictReader(f,strict=True)
        assert reader.fieldnames==['id','label','startMs','endMs','note']
        rows=list(reader)
        assert rows==[{k:str(item[k]) for k in reader.fieldnames} for item in extracted]
        print(file,len(rows),'records match JSON including Unicode, embedded quotes, commas and line breaks')
