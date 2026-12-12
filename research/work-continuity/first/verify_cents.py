from decimal import Decimal
import csv,sys,json
with open(sys.argv[1], encoding='utf-8-sig', newline='') as f:
    names, *lines = csv.reader(f)
assert names==['Receipt','Item','USD','Jo','Ash','Kai']
values = {}
for line in lines:
    amounts = list(map(Decimal, line[2:]))
    assert sum(amounts[1:])==amounts[0], line
    assert all(n.as_tuple().exponent==-2 for n in amounts)
    values[line[1]]=amounts
assert len(values)==7
for i in range(4):
    assert sum(values[r][i] for r in ('Crispy duck','Tea eggs','Chilli noodles','Sesame cake'))==values['Subtotal'][i]
    assert values['Subtotal'][i]+values['Discount'][i]==values['Total'][i]
assert values['Tea eggs']==[Decimal('5.25'),0,Decimal('5.25'),0]
assert values['Chilli noodles']==[Decimal('12.50'),0,0,Decimal('12.50')]
assert values['Crispy duck']==[Decimal('18.95'),Decimal('12.63'),Decimal('6.32'),0]
assert sorted(values['Sesame cake'][1:])==[Decimal('2.26'),Decimal('2.27'),Decimal('2.27')]
assert values['Discount']==list(map(Decimal,['-3.00','-1.03','-0.95','-1.02']))
assert values['Total']==list(map(Decimal,['40.50','13.87','12.88','13.75']))
print(json.dumps(values,default=str))
