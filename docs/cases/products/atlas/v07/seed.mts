import {createSqlite} from './current/scripts/sqlite-test-db.ts';
import {save,recordChange} from './current/apps/api/src/db.ts';
import {id} from './current/packages/domain/types.ts';
import {wellnessFixture} from './current/tests/fixtures/wellness.ts';
const name='Alex',day='2026-12-04';
for(const[port,phase]of[[39871,'baseline'],[39872,'current']] as const){
 const db=createSqlite(new URL('./'+phase+'.sqlite',import.meta.url).pathname);
 const response=await fetch('http://127.0.0.1:'+port+'/v1/auth/developer',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,secret:'atlas-v07-isolated-fixture',deviceId:id(),timezone:'Asia/Taipei'})});
 if(!response.ok)throw Error('Fixture login '+response.status);
 const user=(await db.query('SELECT id FROM users WHERE subject=$1',['dev:'+name])).rows[0].id;
 const rows=wellnessFixture(30,day,user,0).filter(row=>!(row.kind==='health'&&['heart_rate','hrv'].includes(String(row.data.metric))));
 const localClock=(value:any):any=>Array.isArray(value)?value.map(localClock):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([key,entry])=>[key,localClock(entry)])):typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(value)?new Date(Date.parse(value)-8*3600000).toISOString():value;
 for(const row of rows){row.data=localClock(row.data);if(row.data.timezone)row.data.timezone='Asia/Taipei';row.createdAt=localClock(row.createdAt);row.updatedAt=localClock(row.updatedAt);}
 await db.transaction(user,async q=>{for(const row of rows){await save(q,row);await recordChange(q,user,row);}});await db.close();console.log(JSON.stringify({port,name,rows:rows.length,day}));
}
