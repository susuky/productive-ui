require('./common.cjs')(async ({open,sizes})=>{
 const page=await open(sizes[2]);
 await page.locator('[data-id=studio-21]').tap();
 await page.addStyleTag({content:`
 header{padding:3px 8px;height:44px}.brand{width:auto}.brand strong,#project,nav #download{display:none}
 nav{width:auto}.page-bar{padding:0 7px}.workspace{height:auto;display:contents}.inventory,.foot,.properties {display:none}
 main{background:#f1f3f6;display:grid;height:436px;grid-template:42px 1fr 100px/1fr 78px;gap:5px;padding:0 6px}
 .board{grid-area:2/1;margin:0}.page-bar{grid-area:1/1/2/3}
 #fields{grid-area:2/2;display:grid;gap:5px}
 #relation{grid-area:3/1/4/3;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:5px;border-radius:9px}
 #relation span{display:grid;font-size:12px;gap:4px;text-align:center}
 #relation b{padding:8px 4px;border-radius:5px}
 #relation i{padding:2px 4px;color:#253bd6;font-style:normal}
 .bottom{grid-template:42px 1fr 60px/1fr 97px}
 .bottom #relation{grid-area:2/2;display:grid;align-content:space-evenly;justify-content:center}
 .bottom #fields{grid-area:3/1/4/3;grid-template-columns:repeat(5,1fr)}
 #fields div{background:white;border:1px solid #d3d7e4;display:grid;font-weight:bold;font-size:16px;padding:4px 6px;border-radius:8px}
 #fields small{font-size:11px}
 `});
 for(const variant of ['side','bottom']){
 for(const x of [108,99]){
 await page.evaluate(({x,variant})=>{
 const field=document.querySelector('input[name=x]');field.value=x;field.dispatchEvent(new Event('input',{bubbles:true}));
 document.querySelector('#relation')?.remove();document.querySelector('#fields')?.remove();
 const main=document.querySelector('main'); main.className=variant;
 main.insertAdjacentHTML('beforeend','<div id=fields>'+['X','Y','Width','Height','Angle'].map((n,i)=>'<div><small>'+n+'</small>'+[x,12,90,50,'0°'][i]+'</div>').join('')+'</div><div id=relation><span><b style="background:#ffaecd">#2 Studio pass</b>2027-03-21</span><span><strong style="color:'+(x<102?'#ac2b19':'#2130c0')+'">'+(x<102?'Overlap':'Gap')+'</strong>'+Math.abs(x-102)+' mm</span><span><b style="color:white;background:#2747cc">#1 Studio pass</b>2027-03-20</span></div>');
 },{x,variant});await page.screenshot({path:'output/concept-'+variant+'-'+x+'.png'})
 }}
});
