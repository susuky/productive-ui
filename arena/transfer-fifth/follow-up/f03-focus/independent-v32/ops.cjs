const base=require('./base.cjs'),{fs,path,S,cp,chromium,wait,options,storage}=base;
async function focus(p){return p.evaluate(()=>{let d=document.activeElement,r=[];while(d){r.push(d.id||d.tagName);d=d.shadowRoot?.activeElement}return r.join('/')})}
async function keys(p,a,...ks){for(let k of ks){await p.keyboard.press(k);await wait(28);a.push([k,await focus(p)])}}
async function nav(p,a,target,reverse=false){for(let k=0;k<35;k++){if(target.test(await focus(p)))return;await keys(p,a,reverse?'Shift+Tab':'Tab')}throw Error('keyboard did not reach '+target+' '+JSON.stringify(a.slice(-16)))}
async function tap(p,a,l){if(typeof l==='string')l=p.locator(l);let b=await l.boundingBox(),x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2);if(!(x>0&&y>0&&x<p.viewportSize().width&&y<p.viewportSize().height))throw Error('offscreen '+l+' x='+x+' y='+y);await p.touchscreen.tap(x,y);await wait(90);a.push(['tap '+l,x,y,await focus(p)])}
async function shot(p,n){await wait(155);await p.screenshot({path:S+'/'+n+'.png'})}
async function read(p){return await p.evaluate(()=>{let s=document.querySelector('se-storage-dialog')?.shadowRoot,d=s?.querySelector('#dialog_container'),sel=s?.querySelector('select'),c=s?.querySelector('input');return {url:location.href,visible:!!d?.getBoundingClientRect().width,selection:sel?.value,check:c?.checked,label:s?.querySelector('label')?.innerText,menu:!!document.querySelector('#tool_clear')?.getBoundingClientRect().width,cookies:document.cookie,store:Object.fromEntries(Object.entries(localStorage).map(([k,v])=>[k,v.slice(0,1500)]))}})}
async function prefs(p,i,a,index,remember=true,cancel=false,okkey='Enter',pic=''){
 const sel=p.locator('select#se-storage-pref'),check=p.locator('input#se-remember');await sel.waitFor({state:'visible'})
 if(i){await tap(p,a,sel);await keys(p,a,'Home',...Array(index).fill('ArrowDown'),'Enter')}
 else if(index)await keys(p,a,...Array(index).fill('ArrowDown'));
 if(!i)await keys(p,a,'Tab')
 if(remember!==await check.isChecked()){if(i)await tap(p,a,check);else await keys(p,a,'Space')}
 await wait(140);a.push({before:await read(p)});if(pic)await shot(p,pic)
 if(i)await tap(p,a,'button#storage_'+(cancel?'cancel':'ok'));else await keys(p,a,'Tab',...(cancel?['Tab']:[]),okkey);
 await wait(650);await p.locator('#palette-toggle').waitFor({state:'visible'});a.push({after:await read(p),focus:await focus(p)})
}
async function menu(p,i,a,which){
 if(i)await tap(p,a,p.getByRole('button',{name:/logo SVG-Edit/}));else{await nav(p,a,/main_button/);await keys(p,a,'Enter')}
 await wait(165);
 if(which==='esc'){await keys(p,a,'Escape');await wait(100);a.push({esc:await read(p)});return}
 if(i)await tap(p,a,p.getByRole('menuitem',{name:which==='open'?/Open SVG/:/Save as SVG/}));else{let target=which==='open'?'tool_open':'tool_save_as';for(let j=0;j<11&&await focus(p)!==target;j++){await keys(p,a,'ArrowDown');await wait(130)}if(await focus(p)!==target)throw Error('menu '+target+' not reached');a.push(['menu-focus',await focus(p)]);await p.keyboard.press('Enter');a.push('Enter')}
}
async function palette(p,i,a){if(i)await tap(p,a,'#palette-toggle');else await keys(p,a,'Alt+p');await wait(240)}
async function palread(p){return await p.evaluate(()=>{let el=document.querySelector('#palette-list')?.closest('[role=region],section,aside')||document.body;return [document.activeElement.id,...[...el.querySelectorAll('input,select,button,[role="status"]')].filter(t=>t.getBoundingClientRect().width).map(t=>[t.id,t.getAttribute('aria-label')||t.innerText,t.value,t.disabled,Math.round(t.getBoundingClientRect().y)]).filter(t=>!t[1]?.includes('Fill with'))]})}
async function headed(n,fn){
 const display=':'+n,env={...process.env,DISPLAY:display},xv=cp.spawn('Xvfb',[display,'-screen','0','1650x1090x24','-nolisten','tcp'],{stdio:'ignore'});await wait(500);
 let b;try{if(xv.exitCode!==null)throw Error('display busy');b=await chromium.launch({headless:false,env,args:['--no-first-run','--no-default-browser-check','--disable-features=UsePortalFileChooser']});let xd=(...args)=>cp.execFileSync('xdotool',args,{env,encoding:'utf-8'}).trim(),win=()=>xd('search','--onlyvisible','--name','.*','getwindowname','%@'),osShot=n=>cp.execFileSync('import',['-window','root',S+'/'+n+'.png'],{env});await fn(b,xd,win,osShot)}finally{await b?.close();xv.kill()}
}
module.exports={...base,focus,keys,nav,tap,shot,read,prefs,menu,palette,palread,headed}
