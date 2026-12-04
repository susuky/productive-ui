import {createSqlite} from '/home/nvidia/ping/training-atlas/scripts/sqlite-test-db.ts';
import {save,recordChange} from '/home/nvidia/ping/training-atlas/apps/api/src/db.ts';
import {id} from '/home/nvidia/ping/training-atlas/packages/domain/types.ts';
import {wellnessFixture} from '/home/nvidia/ping/training-atlas/tests/fixtures/wellness.ts';
import {writeFile} from 'node:fs/promises';
import {calculateMealNutrition} from '/home/nvidia/ping/training-atlas/packages/domain/nutrition.ts';
const base=process.env.ATLAS_TEST_URL!,secret=process.env.ATLAS_TEST_DEV_SECRET!,out=process.env.ATLAS_TEST_OUTPUT!;
const db=createSqlite(process.env.ATLAS_TEST_DB!);
const day='2026-12-04', name='Atlas V08 design '+Date.now(),at=day+'T12:00:00Z';
const response=await fetch(base+'/v1/auth/developer',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,secret,deviceId:id(),timezone:'Asia/Taipei'})});
if(!response.ok)throw Error('fixture login '+response.status);
const user=(await db.query('SELECT id FROM users WHERE subject=$1',['dev:'+name])).rows[0].id;
const shift=(value:any):any=>Array.isArray(value)?value.map(shift):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,shift(v)])):typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(value)?new Date(Date.parse(value)-8*3600000).toISOString():value;
const rows=wellnessFixture(60,day,user,0).filter(r=>!(r.kind==='health'&&['heart_rate','hrv'].includes(r.data.metric))||r.data.date===day);
for(const row of rows){row.data=shift(row.data);row.createdAt=at;row.updatedAt=at;if(row.data.timezone)row.data.timezone='Asia/Taipei';if(row.data.date===day&&row.data.measuredAt&&Date.parse(row.data.measuredAt)>Date.parse(at))row.data.measuredAt=at;}
rows.find(r=>r.kind==='preferences'&&r.data.key==='display')!.data.timezone='Asia/Taipei';
function row(kind:string,data:any){const r={id:id(),kind,userId:user,revision:1,createdAt:at,updatedAt:at,deletedAt:null,data};rows.push(r as any);return r;}
row('preferences',{key:'overview_metrics',metrics:['training','sleep','hrv','rhr','weight','vo2max']});
const active=row('sessions',{date:day,status:'active',name:'上肢力量 · A',startAt:day+'T10:30:00Z'});
for(const [position,name,weight,reps] of [[0,'槓鈴臥推',65,8],[1,'坐姿划船',45,10],[2,'啞鈴肩推',18,10]] as any[]){
 const ex=row('exercises',{name,trackingMode:'weight_reps',weightMode:position===2?'per_hand':'total',primaryMuscles:[position===0?'chest':position===1?'back':'shoulders']});
 const block=row('blocks',{sessionId:active.id,exerciseId:ex.id,nameSnapshot:name,position});
 for(let j=0;j<4;j++)row('sets',{sessionId:active.id,blockId:block.id,exerciseId:ex.id,position:j,weight,reps,status:position===0&&j<2?'completed':'planned',setKind:'work',effort:position===0&&j<2?7:undefined,effortScale:'RPE'});
}
for(const [name,kcal,protein,carbs,fat] of [['燕麥優格與水果',480,28,62,13],['香煎雞胸飯',720,48,85,18]] as any[]) {
 const itemId=id(); const food:any={schemaVersion:1,name,version:'1',foodType:'dish',state:'prepared',basis:{value:'100',unit:'g'},source:{provider:'manual',sourceId:itemId,version:'1'},nutrients:[['energy',kcal,'kcal'],['protein',protein,'g'],['carbohydrate',carbs,'g'],['fat',fat,'g']].map(([key,value,unit])=>({id:key,nutrientId:key,value:String(value),unit,basis:'mass',status:'label'}))};
 row('nutrition_records',{schemaVersion:1,name,date:day,timezone:'Asia/Taipei',mealSlot:kcal===480?'breakfast':'lunch',status:'consumed',occurredAt:day+'T04:00:00Z',calculation:calculateMealNutrition({items:[{id:itemId,food,quantity:{value:'100',unit:'g'}}]})});
}
await db.transaction(user,async q=>{for(const r of rows){await save(q,r as any);await recordChange(q,user,r as any);}});
await db.close();
await writeFile(out+'/fixture.json',JSON.stringify({name,user,day,at,activeId:active.id,count:rows.length,rows},null,2));
console.log(JSON.stringify({name,day,activeId:active.id,count:rows.length}));
