const {session,sleep,save}=require('./base.cjs');
async function inner(p){return p.evaluate(()=>{let a=document.activeElement, list=[];for(;a;a=a.shadowRoot?.activeElement)list.push([a.tagName,a.id,a.value,a.checked,a.getAttribute('title'),a.selectedOptions?.[0]?.textContent,a.innerText?.slice(0,70),[...a.options||[]].map(o=>o.textContent)]);return list})}
session(async({fresh,tab})=>{
 const b=await fresh();await Promise.all(['arena','svg'].flatMap(type=>[0,1,2].map(async i=>{
  let t=await tab(b,i,'scout'+i,type),{p,out,log,hit,k,snap,view}=t;let ctr=[[1267,218],[340,205],[270,280]][i];
  if(type==='arena'){
   if(!i){for(let n=1;n<15;n++){await k('Tab');let f=await t.inspect();log('tab',n,f);if(f[1]==='conditions-tab'){await k('Enter');break}}}else await hit(...ctr);
   await snap('run');let v=await view();save(out+'/visible.json',v);if(!i){console.log('run',JSON.stringify(v.slice(0,26)));console.log((await p.locator('select:visible').evaluateAll(els=>els.map(e=>[e.id,[...e.options].filter(a=>/seventh-h03|seventh-h32|fifth-f03|seventh-image-compare|interface-design|no-skill|productive-ui|fixture/.test(a.value)).map(a=>[a.textContent,a.value,a.index])]))))}else console.log('mobile run',i,JSON.stringify(v.slice(0,12)));return
  }
  const focus=async marker=>{let f=await inner(p);log('active',marker,f);if(!i)console.log(marker,JSON.stringify(f.at(-1)))};
  await focus('initial');for(const key of ['Shift+Tab','Shift+Tab','Shift+Tab','Shift+Tab','Tab','Shift+Tab','Tab','Tab','Tab','Tab']){await k(key);await focus(key)}
  if(!i){await k('ArrowDown');await focus('second');await k('ArrowDown');await focus('third');await k('Home','Tab','Space','Space','Tab','Enter');}
  else await hit(...[[0,0],[155,448],[121,374]][i]);
  await sleep(350);await snap('ok');await focus('ok');if(!i){for(let j=0;j<5;j++){await k('Tab');await focus('tab'+j)}}await hit(58,15);await snap('menu');await focus('menu');await k('Escape');await snap('esc');await hit(51,t.height-22);await snap('library');let v=await view();if(!i)console.log('palette',JSON.stringify(v.slice(0,24)));
 })))
});
