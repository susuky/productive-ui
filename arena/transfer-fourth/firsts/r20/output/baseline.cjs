require('./runner.cjs')(async({open})=>{
const p=await open(360,580,'input/app/');
await p.locator('#file').setInputFiles('input/samples/evening.json');await p.locator('#rows tr').first().waitFor();
await p.screenshot({path:'output/before.jpg'});
console.log(await p.evaluate(()=>['.table','#rows button','#editor','#save'].map(s=>[s,document.querySelector(s).getBoundingClientRect().toJSON()])));
await p.locator('#query').fill('JORDAN');await p.locator('#rows button').tap();await p.locator('#checked').check();await p.locator('#save').tap();
console.log(await p.evaluate(()=>JSON.parse(localStorage['checkin-desk/v1']).undo));await p.locator('#undo').tap();
});
