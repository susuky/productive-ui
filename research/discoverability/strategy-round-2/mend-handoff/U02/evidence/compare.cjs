const {chromium}=require('playwright'), fs=require('node:fs');
const out=(key,data)=>{console.log(key,data);fs.appendFileSync('evidence/compare.jsonl',JSON.stringify({at:new Date().toISOString(),key,data})+'\n')};
(async()=>{const b=await chromium.launch({headless:true,args:['--disable-gpu']});try{
await Promise.all(['maris','shopto','tool','public'].map(async key=>{const page=await b.newPage({locale:'en-GB',viewport:{width:1366,height:768}}),url=require('./'+key+'.json').url; page.setDefaultTimeout(6500);try{
const r=await page.goto(url,{waitUntil:'domcontentloaded',timeout:15000});out(key,[r.status(),url]);await page.waitForTimeout(600);
if(key==='maris'){
const volunteers='Priya Shah: Sat; max 3\nTom Bennett: Sat; max 2\nMarta Silva: Sat; max 2\nElliot Green: Sat; max 3',shifts='2026-12-05, A, Toasters, 1\n2026-12-05, B, Clothes, 2\n2026-12-05, C, Bikes, 1\n2026-12-05, D, Chairs, 1\n2026-12-05, E, Lamps, 2\n2026-12-05, F, Last fixes, 3', slots='A=9:30am-10:45am, B=10am-11:30am, C=11am-12:30pm, D=12:30pm-1:45pm, E=1:30pm-2:45pm, F=2:45pm-4pm'
out(key,{volunteers,shifts,slots});await page.fill('#volunteers',volunteers);await page.fill('#shifts',shifts);await page.fill('#slots',slots);await page.click('#build');await page.waitForTimeout(500);out(key,(await page.innerText('body')).split('Build the roster').at(-1).slice(0,1100));if(await page.isVisible('#dl-csv')){const [d]=await Promise.all([page.waitForEvent('download'),page.click('#dl-csv')]);out(key,fs.readFileSync(await d.path(),'utf8').slice(0,1500))}
}
if(key==='shopto'){
const entries=[['s1','09:30','10:45','Priya'],['s2','10:00','11:30','Priya'],['s4','12:30','13:45','Elliot'],['s5','13:30','14:45','Elliot']];out(key,entries);await page.getByText('＋ 新增一列',{exact:true}).click();const cells=page.locator('table input');for(let n=0;n<4;n++){const [name,start,end,person]=entries[n];for(const [i,v] of [name,'2026-12-05',start,end,person].entries())await cells.nth(n*5+i).fill(v)}
await page.click('#run');await page.waitForTimeout(500);out(key,(await page.innerText('body')).split('產生核對結果').at(-1).slice(0,500))
}
if(key==='tool'){await page.click('#owExample');out(key,(await page.innerText('body')).split('Your data & answer').at(-1).slice(0,460));const [d]=await Promise.all([page.waitForEvent('download'),page.click('#owSave')]);out(key,[d.suggestedFilename(),Object.keys(JSON.parse(fs.readFileSync(await d.path(),'utf8')))])}
if(key==='public'){await page.click('.export summary');out(key,await page.innerText('.export'));await page.click('.export summary');await page.locator('[data-overlap-person=p1]').first().click();await page.click('#overlap-apply');out(key,await page.innerText('#conflict-filter'))}
}catch(e){out(key,e.message)}}))
}finally{await b.close()}})()
