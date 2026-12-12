const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch();try{
const p=await b.newPage({locale:'en-GB'});p.setDefaultTimeout(8500);
const url='https://marisstella.app/volunteer-shift-scheduler/';
await p.goto(url,{waitUntil:'domcontentloaded'});
let result=[];
for(const volunteers of ['Ada: any','Ada: any\nBea: any']){
const inputs={volunteers,shifts:'2026-12-05, A, Toasters, 1\n2026-12-05, B, Sewing, 1',slots:'A=9:30am-10:45am, B=10am-11:30am'};
for(const [id,value] of Object.entries(inputs))await p.fill('#'+id,value);
await p.click('#build');await p.waitForTimeout(250);
const roster=await p.locator('table').first().innerText();
let body=await p.locator('body').innerText();let excerpt=body.slice(body.indexOf('Clear\n')+6,body.indexOf('Fairness')).slice(-450);
result.push({url,time:new Date(),inputs,roster,excerpt});console.log(result.at(-1));
}
fs.writeFileSync('evidence/alternative.json',JSON.stringify(result,null,2))
}finally{await b.close()}
})();
