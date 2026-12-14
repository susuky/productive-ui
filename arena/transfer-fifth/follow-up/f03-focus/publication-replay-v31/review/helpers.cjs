const {session,save,record,sleep,fs,cp,path,D,A}=require('./base.cjs');
const focal=async(p)=>p.evaluate(()=>{let a=document.activeElement;while(a?.shadowRoot?.activeElement)a=a.shadowRoot.activeElement;return [a?.tagName,a?.id,a?.value,a?.checked,a?.title,a?.getAttribute('aria-label'),a?.innerText?.slice(0,50),a?.selectedOptions?.[0]?.textContent,document.hasFocus()]});
const actions=async(t)=>{
 const {i,p,c,out,k,mobile,snap,hit,log}=t;
 const show=async s=>{let f=await focal(p);log('focus',s,f);return f},keys=async(...seq)=>{let f;for(let key of seq){await k(key);await sleep(36);f=await show(key)}return f};
 const press=async(id,ms=160)=>{let e=p.locator(id);let box=await e.boundingBox();if(!box)throw Error('invisible '+id);let {x,y,width,height}=box;x+=width/2;y+=height/2;if(x<0||x>=t.width||y<0||y>=t.height)throw Error('out of viewport '+id+JSON.stringify(box));log('target',id,box);await hit(x,y,ms)};
 const data=async(name)=>{const state=await p.evaluate(()=>{let root=document.querySelector('#svgcontent');return {title:document.title,svg:root?.outerHTML?.slice(0,6500),elements:[...root?.querySelectorAll('rect,circle,path,text,ellipse')||[]].map(e=>{let r=e.getBoundingClientRect();return [e.tagName,e.id,e.getAttribute('fill'),e.getAttribute('stroke'),e.textContent?.slice(0,30),...[r.x,r.y,r.width,r.height].map(Math.round)]})}});save(out+'/'+name+'.json',state);log('svg',name,state.elements);return state.elements};
 const prefs=async(button='ok')=>{await press('#storage_'+button,370)};
 const until=async(test,key='Tab',limit=20)=>{for(let n=0;n<=limit;n++){let f=await show('step'+n);if(test(f)){log('travel',n,key,f);return n}await k(key);await sleep(24)}throw Error('exceeded focus travel '+key)};
 const tabTo=async id=>until(f=>f[1]===id);
 const type=async(s)=>{log('type',s);await p.keyboard.type(s,{delay:14})};
 return Object.assign(t,{show,keys,press,data,prefs,until,tabTo,type})
};
module.exports={session,save,record,sleep,fs,cp,path,D,A,actions,focal};
