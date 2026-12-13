const meters=[{id:'NORTH-1',name:'Workshop'},{id:'NORTH-2',name:'Workshop'},{id:'ELONGATED-ID-23',name:'Garden studio · Backup solar storage'},{id:'NORTH-3',name:'Vacant'}]
const readings=[
['A','NORTH-1','2026-10-01T12:00',103455.568,'First · 基準'],
['B','NORTH-1','2026-10-02T12:00',103464.568,'Copper pipes'],
['C','NORTH-1','2026-10-03T12:00',103473.568,''],
['D','NORTH-1','2026-10-04T00:00',103494.068,'Heater, "overnight"\nNo EV'],
['E','NORTH-1','2026-10-06T00:00',103512.068,'2 days'],
['F','NORTH-1','2026-10-07T00:00',103512.068,''],
['G','NORTH-1','2026-10-07T00:01',103505.956,'Check'],
['H','NORTH-1','2026-10-07T05:27',103505.957,''],
['I','NORTH-1','2026-11-13T06:09',103840.957,'Long gap'],
['J','NORTH-2','2026-10-04T00:00',12.001,''],
['K','NORTH-2','2026-10-03T00:00',12.0,''],
['L','ELONGATED-ID-23','2026-10-02T00:00',94575433.532,'A very long note, with punctuation "😅" and 中文。\nSecond line.'],
['M','ELONGATED-ID-23','2026-10-03T00:00',94575433.536,''],
['N','ELONGATED-ID-23','2026-11-03T00:00',94575433.537,''],
['O','ELONGATED-ID-23','2026-11-03T00:01',94575433.654,''],
].map(([id,meterId,at,kWh,note])=>({id,meterId,at,kWh,note})).sort((a,b)=>a.id.charCodeAt(0)%3-b.id.charCodeAt(0)%3)
module.exports={meters,readings}
