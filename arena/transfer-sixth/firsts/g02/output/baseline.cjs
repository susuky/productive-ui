require('./harness.cjs')(async open=>{
const p=await open(320,480),shot=async name=>p.screenshot({path:'output/'+name+'.png'});
await shot('original');
await p.locator('#list button').nth(1).tap();
await p.fill('input[name=x]','91');
console.log(await p.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#paper').getBoundingClientRect().top,document.querySelector('#warning').innerText,scrollY]));
await p.tap('#undo');await p.tap('#save');await p.reload();await p.waitForSelector('#list button');
console.log('restored',await p.inputValue('#date'));
await p.evaluate(()=>{document.querySelectorAll('#list button').forEach((b,i)=>b.querySelector('.copy span').prepend((i+1)+' '))});
await p.addStyleTag({content:`
header{height:44px;padding:0 8px;flex-wrap:nowrap}.brand{width:auto}.brand strong,#download,#print,#project{display:none}nav{width:auto;gap:5px}
main{display:grid;height:436px;grid-template-columns:1fr 136px;grid-template-rows:280px 156px}
.inventory{grid-area:1/2;padding:0 2px;height:100%}.inventory .section-title{height:36px}.section-title{height:32px}
#list{grid-template-columns:1fr;gap:2px}#list button{height:46px;padding:0 4px;gap:4px}#list .chip{width:20px;height:20px}
.workspace{height:100%;grid-template-rows:40px 1fr}.board{margin:0 8px 6px}.page-bar{padding:0 6px}.page-bar span,.foot{display:none}#pages{max-width:100%}
.properties{grid-area:2/1/3/-1;padding:0 8px}form{gap:8px}form>label{display:none}legend{margin:0}label input{margin-top:0}
`});
await shot('split');
await p.addStyleTag({content:`
main{grid-template-columns:1fr;grid-template-rows:230px 50px 156px}.inventory{grid-area:2/1}.inventory .section-title{display:none}#list{display:flex;overflow:auto}#list button{min-width:138px}.workspace{grid-area:1/1}.board{display:block;overflow:auto}#paper{width:100%;height:auto}.page-bar span{display:block}
.properties{grid-area:3/1}`});
await shot('scroll');
const d=await open(1440,900);await d.screenshot({path:'output/original-wide.png'});
});
