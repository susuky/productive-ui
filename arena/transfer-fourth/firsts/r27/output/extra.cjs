const assert=require('node:assert/strict'),fs=require('fs');
require('./helper.cjs')(async open=>{
 const p=await open(390,750,true);
 await p.tap('#detail .edit');await p.fill('#value','1.10');await p.tap('dialog [type=submit]');
 assert.equal(await p.textContent('.rsq b'),'1.000000');
 await p.tap('#detail .history');
 assert.equal(await p.textContent('.rsq b'),'0.949367');
 await p.click('#new');await p.click('dialog [type=submit]');
 for(const [name,content] of [['unknowns.csv','id,label,response\r\n"u,1","同名, ""低""\r\n二",0.3\r\nu2,"同名",1.4'],['standards.csv','\uFEFFid,label,concentration,response,included\r\n"s""1",同名,0,0.1,true\r\ns2,同名,2.5,0.7,true\r\ns3,"複測\n第三",18,5.75,false']]){
   await p.click('#import');await p.setInputFiles('#files',{name,mimeType:'text/csv',buffer:Buffer.from(content)});await p.click('dialog [type=submit]');
 }
 assert.equal(await p.textContent('#uRows .answer strong'),'0.833333');
 assert.equal(await p.textContent('#sCount'),'納入 2 / 3');
 assert.equal(await p.locator('#uRows .label').first().textContent(),'同名, "低"\r\n二'.replace('\r\n','\n'));
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#exportU')]);
 const s=fs.readFileSync(await dl.path(),'utf8');
 assert.ok(s.includes('"u,1","同名, ""低""\r\n二",0.3,0.8333333'));
 console.log('Corrected detail undo, independent CSV imports, BOM, CRLF and escaped id/label round trip OK.');
 await p.evaluate(()=>{window.orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}});
 await p.locator('#sRows input').first().click();
 assert.ok(await p.isVisible('#saveError'));
 await p.evaluate(()=>{Storage.prototype.setItem=window.orig});
 await p.click('[data-action=retry]');await p.reload();
 assert.equal(await p.textContent('#sCount'),'納入 1 / 3');
 console.log('Save failure and retry OK');
});
