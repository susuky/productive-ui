const fs=require('fs');const {trial}=require('../transfer-tenth/input-preparation/private/harness.cjs');const out='.artifacts/joint-iteration/work-exploration-shoe/payment-observation';fs.mkdirSync(out,{recursive:true});
trial('shoe-bench',async({fresh,hit,shot,event,base,width,assert})=>{
 const p=await fresh();await p.goto(base+'/apps/shoe-bench/index.html');await hit(p.getByRole('button',{name:'＋ 接件',exact:true}));
 const values={'客人姓名':'測試客人 林先生','電話':'0900000000','鞋款與原始鞋況':'棕色皮靴；右腳後跟磨損。','維修工作':'更換雙腳鞋跟與保養','報價（NT$）':'1250','累計已收（NT$）':'500','取件日期':'2026-12-20','取件時間':'16:30','客人交代':'先完成右腳，再確認兩側高度。'};
 for(const [name,value]of Object.entries(values))await p.getByLabel(name,{exact:true}).fill(value);
 await p.locator('#editor input[type=file]').setInputFiles('docs/work/assets/refinement-318/shoe.jpg');
 await p.locator('#editor img').first().waitFor();
 await shot(p,'filled');event('filled fields',await p.locator('#editor input,#editor textarea').evaluateAll(xs=>xs.map(x=>({name:x.name,type:x.type,value:x.type==='file'?x.files[0]?.name:x.value}))));
 await hit(p.getByRole('button',{name:'儲存維修單',exact:true}));await p.locator('#editor').waitFor({state:'hidden'});
 await shot(p,'saved');event('saved text',await p.locator('body').innerText());
 event('saved controls',await p.locator('button,input').evaluateAll(xs=>xs.filter(x=>x.getBoundingClientRect().width&&x.getBoundingClientRect().height).map(x=>({tag:x.tagName,id:x.id,name:x.getAttribute('aria-label'),text:x.innerText,type:x.type,placeholder:x.placeholder}))));
 await hit(p.getByRole('button',{name:/收尾款 750/}));await shot(p,'paid');event('paid text',await p.locator('body').innerText());event('paid actions',await p.locator('button,summary').evaluateAll(xs=>xs.filter(x=>x.getBoundingClientRect().width&&x.getBoundingClientRect().height).map(x=>({tag:x.tagName,id:x.id,name:x.getAttribute('aria-label'),text:x.innerText}))));console.log(width,await p.locator('body').innerText());
},{root:'docs',out}).catch(e=>{console.error(e);process.exitCode=1});