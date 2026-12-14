const op=require('../transfer-fifth/corrections/f03-focus/independent-v32/ops.cjs'),{A,fs,storage,wait,snap,focus,keys,tap}=op
async function inspect(p,a,n){
 let st=await snap(p,A,n),r=await p.evaluate(()=>{let compact=el=>{let rr=el.getBoundingClientRect(),x=rr.x+rr.width/2,y=rr.y+rr.height/2,t=document.elementFromPoint(x,y);return {id:el.id,label:el.tagName==='SELECT'?el.selectedOptions[0]?.textContent:el.getAttribute('aria-label')||el.innerText.trim()||el.querySelector('img')?.alt,href:el.href||undefined,box:[rr.x,rr.y,rr.width,rr.height].map(Math.round),hit:!!(t&&el.contains(t))}};return {active:document.activeElement.id,links:[...document.querySelectorAll('a,button,select,summary')].filter(el=>el.getBoundingClientRect().width>0).map(compact).filter(f=>f.id||f.hit||/preview|report|observ|prepare|desktop|mobile|phone|Product|fixture|task/i.test(f.label)),text:document.body.innerText.replace(/^(?:.* · .*\n){5,}/gm,'').slice(0,1450),imgs:[...document.images].filter(i=>i.getBoundingClientRect().width).slice(0,4).map(i=>[i.alt,i.src,i.naturalWidth,i.naturalHeight])}});let item={name:n,url:st.url,viewport:st.size,scroll:st.scroll,...r};a.push(item);return item
}
async function sw(p,dir){let c=await p.context().newCDPSession(p),h=p.viewportSize().height,x=p.viewportSize().width-27,start=dir>0?h-63:115,end=dir>0?125:h-63;for(let j=0;j<12;j++){await c.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x,y:start+(end-start)*j/11}]});await wait(26)}await wait(160);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();await wait(260)}
async function reach(p,i,a,id,reverse,commit=true){
 let sel=p.locator('#'+id),count=0;
 while(count<25){if(!i){if(await focus(p)===id)break;await keys(p,a,reverse?'Shift+Tab':'Tab')}
 else{let r=await sel.boundingBox();if(!r)throw Error('missing '+id);if(r.y>=0&&r.y+r.height<=p.viewportSize().height)break;let dir=r.y<0?-1:1;await sw(p,dir);a.push(['swipe',dir,await p.evaluate(()=>scrollY)])}count++}
 if(count>=25)throw Error('travel limit '+id);
 a.push({target:id,via:i?'swipe':reverse?'Shift+Tab':'Tab',count});if(commit){if(i)await tap(p,a,sel);else await keys(p,a,'Enter');await wait(300)}
}
async function choose(p,i,a,id,value){
 const s=p.locator('#'+id),opts=await s.evaluate(el=>Array.from(el.options).map(o=>[o.value,o.textContent])),j=opts.findIndex(v=>v[0]===value||v[1].startsWith(value+' · '));if(j<0)throw Error('missing option '+value);
 if(i)await reach(p,i,a,id,false,true);else await reach(p,i,a,id,false,false);
 await p.keyboard.press('Home');if(j>opts.length/2){await p.keyboard.press('End');for(let k=0;k<opts.length-1-j;k++)await p.keyboard.press('ArrowUp')}else for(let k=0;k<j;k++)await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await wait(300);
 a.push({selected:id,expected:opts[j],index:j,actual:await s.evaluate(el=>[el.value,el.selectedOptions[0]?.textContent])})
}
module.exports={...op,inspect,sw,reach,choose}
