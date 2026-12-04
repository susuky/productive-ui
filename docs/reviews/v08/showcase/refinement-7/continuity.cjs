const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root='docs/reviews/v08/showcase/refinement-7',out=path.join(root,process.argv[2]?'continuity-'+process.argv[2]:'continuity');fs.mkdirSync(out,{recursive:true});
const fixtures=JSON.parse(fs.readFileSync(path.join(root,'before/results.json'),'utf8')).storage;
const result={started:new Date().toISOString(),method:'Restore the actual baseline browser storage captured after visible-control workflows into a fresh context; reopen the current sources. No synthetic product records.',checks:[],errors:[],states:[]};
const urls={queue:'http://127.0.0.1:5840/arena/candidates/queue-v08-productive-ui-converged-2/',margin:'http://127.0.0.1:5840/studies/margin/',afterimage:'http://127.0.0.1:5840/studies/festival/'};
function check(name,actual,expected){result.checks.push({name,actual,expected,passed:JSON.stringify(actual)===JSON.stringify(expected)});}
async function data(p,name){result.states.push({name,...await p.evaluate(()=>({url:location.href,local:Object.fromEntries(Object.entries(localStorage)),session:Object.fromEntries(Object.entries(sessionStorage)),body:document.body.innerText.slice(0,5500)}))});}
(async()=>{let b;try{b=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
for(const product of ['queue','margin','afterimage'].filter(x=>!process.argv[2]||process.argv[2]===x)){
 const c=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(6000);
 try{
  const fixture=fixtures.find(x=>x.product===product&&x.viewport==='desktop'&&x.state===(product==='queue'?'draft-and-saved-owner':product==='margin'?'saved-list-after-undo':'overlap-after-undo'));
  const old=new URL(fixture.url),target=urls[product]+old.search+old.hash;await p.goto(target);await p.evaluate(s=>{localStorage.clear();sessionStorage.clear();for(const[k,v]of Object.entries(s.local))localStorage.setItem(k,v);for(const[k,v]of Object.entries(s.session))sessionStorage.setItem(k,v)},fixture);await p.reload();
  if(product==='queue'){
   check('Queue baseline draft survives upgrade',await p.locator('#owner').inputValue(),'Nora');
   check('Queue stored owner survives upgrade',await p.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-107').owner),'Mina');
   check('Queue exact query/filter survive upgrade',await p.evaluate(()=>[document.querySelector('#search').value,document.querySelector('#status-filter').value]),['Billing','blocked']);
   await p.locator('#discard').click();await p.locator('#archive').click();
   check('Queue next cue after filtered archive',await p.locator('.continuation h2').innerText(),'Mobile session refresh');
   check('Queue Undo remains visible next to cue',await p.locator('#undo').isVisible(),true);
   await p.locator('#next-record').click();
   check('Queue cue opens actual next release',await p.locator('#detail-title').innerText(),'Mobile session refresh');
   check('Queue cue preserves query/filter',await p.evaluate(()=>[document.querySelector('#search').value,document.querySelector('#status-filter').value]),['Billing','blocked']);
   check('Queue outside-result orientation',await p.locator('#position').innerText(),'Billing\nOutside current results');
   await p.screenshot({path:path.join(out,'queue-next-record-with-undo-desktop.png')});
   await p.locator('#back').click();await p.locator('#undo').focus();await p.keyboard.press('Enter');await p.reload();
   check('Queue next cue does not break Undo',await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-107');return[x.status,x.owner]}),['blocked','Mina']);
  }
  if(product==='margin'){
   check('Margin actual reading list survives upgrade',await p.evaluate(()=>JSON.parse(localStorage.getItem('margin-reading-list'))),['quiet-day']);
   check('Margin rendered saved book survives upgrade',await p.locator('[data-book="quiet-day"]').count(),1);
   await p.locator('#shelves-nav').click();
   check('Margin saved shelf query survives upgrade',await p.locator('#search-input').inputValue(),'Quiet');
   check('Margin saved shelf category survives upgrade',await p.locator('[data-category="Essays"]').getAttribute('aria-pressed'),'true');
  }
  if(product==='afterimage'){
   check('Afterimage actual overlap plan survives upgrade',await p.locator('.plan-row').count(),2);
   check('Afterimage overlap duration survives upgrade',(await p.locator('.conflict-panel h2').innerText()).replace(/\s+/g,' ').trim(),'11:40–12:10 overlap 30 min');
   await p.getByRole('button',{name:'Keep Letters in Motion',exact:true}).click();await p.reload();
   check('Afterimage upgraded plan resolves and reloads',(await p.locator('.plan-summary').innerText()).replace(/\s+/g,' ').trim(),'1 screening · 55 min No overlaps');
  }
  await data(p,product+'-upgrade');
 }catch(e){result.errors.push({product,phase:'upgrade',error:String(e)});}
 await c.close();
}
for(const product of ['queue','margin','afterimage'].filter(x=>!process.argv[2]||process.argv[2]===x)){
 const c=await b.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(6000);
 try{
  await p.goto(urls[product]);
  if(product==='queue')await p.locator('.record[data-id="REL-107"]').click();
  if(product==='margin')await p.getByRole('button',{name:'The Shape of a Quiet Day',exact:true}).click();
  if(product==='afterimage')await p.getByRole('button',{name:'View film: Letters in Motion',exact:true}).click();
  await p.screenshot({path:path.join(out,product+'-normal-320.png')});
  await p.evaluate(()=>{const values=[...document.querySelectorAll('body,body *')].map(e=>{const s=getComputedStyle(e);return[e,parseFloat(s.fontSize),parseFloat(s.lineHeight)]});for(const[e,f,l]of values){if(f)e.style.setProperty('font-size',f*2+'px','important');if(l)e.style.setProperty('line-height',l*2+'px','important')}});
  const measures=await p.evaluate(product=>{
   const selector=product==='queue'?'.primary':product==='margin'?'#detail-save':'#film-dialog [data-save]';
   const e=document.querySelector(selector),r=e.getBoundingClientRect(),region=document.querySelector(product==='queue'?'.detail-reading':product==='margin'?'.detail-content':'#detail-content');
   const rr=region.getBoundingClientRect(),owner=product==='queue'?document.querySelector('#owner'):null;
   return{documentWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,action:{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom},region:{height:rr.height,scrollHeight:region.scrollHeight,clientHeight:region.clientHeight},owner:owner?{width:owner.getBoundingClientRect().width,fontSize:getComputedStyle(owner).fontSize,selected:owner.selectedOptions[0].textContent,requiredWidth:(()=>{const ctx=document.createElement('canvas').getContext('2d'),cs=getComputedStyle(owner);ctx.font=cs.font;return ctx.measureText(owner.selectedOptions[0].textContent).width+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)+24})()}:null};
  },product);
  result.states.push({name:product+'-320-text-2x',measurements:measures});
  check(product+' narrow enlarged document fits',measures.documentWidth<=321,true);
  check(product+' narrow enlarged action fits',measures.action.x>=0&&measures.action.x+measures.action.width<=321&&measures.action.y>=0&&measures.action.bottom<=569,true);
  if(measures.owner)check('Queue enlarged owner label fits',measures.owner.width>=measures.owner.requiredWidth,true);
  await p.screenshot({path:path.join(out,product+'-enlarged-320.png')});
  if(product==='queue'){
   await p.locator('#owner').selectOption('Mina');await p.locator('.primary').click();await p.reload();
   check('Queue narrow enlarged save writes owner',await p.locator('#owner').inputValue(),'Mina');
  }
  if(product==='margin'){await p.locator('#detail-save').click();await p.reload();check('Margin narrow enlarged save writes book',await p.locator('#detail-save').getAttribute('aria-label'),'Remove from reading list');}
  if(product==='afterimage'){await p.locator('#film-dialog [data-save]').click();await p.reload();check('Afterimage narrow enlarged save writes film',await p.locator('#film-dialog [data-save]').getAttribute('aria-pressed'),'true');}
 }catch(e){result.errors.push({product,phase:'narrow',error:String(e)});}
 await c.close();
}
}finally{if(b)await b.close();result.finished=new Date().toISOString();result.summary={passed:result.checks.filter(x=>x.passed).length,failed:result.checks.filter(x=>!x.passed).length,errors:result.errors.length};fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result.summary));if(result.summary.failed||result.errors.length)process.exitCode=1;}})().catch(e=>{console.error(e);process.exitCode=1});
