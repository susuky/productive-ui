const host=require('./host.cjs');
host(async({url,open})=>{
for(let [width,height,filename] of [[1440,900,'workshop.sqlite'],[320,480,'workshop.sql']]) {
const p=await open(width,height); await p.goto(url+'#fixtures/'+filename);
await p.waitForSelector("#result tbody tr");
console.log(filename,await p.evaluate(()=>[innerWidth,innerHeight,editor.value,status.textContent,document.querySelector('#result').innerText]));
await p.screenshot({path:'output/original-'+width+'.png'});
await p.locator('#show-tables').click();await p.getByRole('button',{name:'bookings'}).click();
console.log('schema',await p.locator('#result').innerText());
await p.locator('#editor').fill("SELECT name, email FROM people ORDER BY person_id;");
await p.keyboard.press('Control+Enter');
console.log('executed',await p.locator('#status').innerText(),await p.locator('#result').innerText());
} },'input/product');
