const {main,setup,boot,snap,saved}=require('./browse.cjs')
const path=require('path'),fs=require('fs')
main(async b=>{for(const [w,h] of [[1440,900],[390,640],[320,480]]){
const {context,page:p,click,errors}=await setup(b,w,h),rows=[]
const ready=async(id='#run-select')=>{await p.locator(id).waitFor({state:'visible',timeout:9000});await p.waitForFunction(()=>document.querySelector('#run-select')?.options.length>400&&document.querySelector('#prepare-arm')?.options.length>19)}
const key=k=>p.keyboard.press(k)
const mark=async(label,shot=false)=>{let o=await p.evaluate(()=>{let v=n=>document.getElementById(n)
let refs=Array.from(document.querySelectorAll('a')).filter(e=>e.offsetWidth&&/^(Prepare a comparison|Task prompt|Evaluation method|Raw observations|Open isolated preview|Task brief)$/.test(e.innerText.trim())).map(e=>[e.innerText.trim(),e.href])
return {vp:[innerWidth,innerHeight],url:location.search,task:v('prepare-task').value,arm:v('prepare-arm').value,cmd:v('prepare-command').textContent,run:v('run-select').selectedOptions[0]?.textContent||'',refs}})
rows.push({label,...o});if(shot)await snap(p,w+'-'+label);return o}
try{
 await boot(p,'?view=conditions');await ready('#prepare-task')
 await click('#prepare-arm');await key('Escape');await key('End');await key('Escape');await mark('short')
 await click('#runs-tab');let r=await mark('shortEmpty')
 if(!r.run){await click('a:text-is("Prepare a comparison")');await ready('#prepare-arm');await mark('shortLanded',true)}
 await boot(p,'?view=results&task=sixth-heat-sheet&arm=abe-ui-ux');await ready();let em=await mark('empty-direct')
 if(!em.run){await click('a:text-is("Prepare a comparison")');await ready('#prepare-arm');await mark('directLanded')}
 for(let run of ['queue-productive-ui-v07-1','queue-productive-ui-v05-1','queue-productive-ui-development-1','queue-v08-productive-ui-evolved-1','queue-v08-productive-ui-task-facts-1','queue-v08-productive-ui-visual-1','queue-v08-productive-ui-converged-1','queue-baseline','queue-no-skill-1','queue-v08-no-skill-2','transfer2-r03','sixth-g04','sixth-g06','sixth-g11']){
 await boot(p,'?view=results&run='+run);await ready();let r=await mark('direct-'+run)
 if(w===1440&&['queue-baseline','queue-v08-no-skill-2','transfer2-r03','sixth-g04','sixth-g06','sixth-g11'].includes(run)){
 for(let [label,url] of r.refs){
 if(!/Raw observations|Task prompt|Open isolated preview|Evaluation method/.test(label))continue
 if(new URL(url).origin!=='http://arena.test'){rows.push({run,label,url,local:fs.existsSync(new URL(url).pathname.split('/blob/main/')[1]||'/nonexistent')});continue}
 let page=await context.newPage();try{
 let response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:8500})
 if(label==='Open isolated preview'){await page.waitForLoadState('load');await snap(page,w+'-'+run+'-product')}
 let txt=await page.locator('body').innerText({timeout:3500})
 rows.push({run,label,url,ok:response.ok(),title:await page.title(),length:txt.length,rendered:label==='Open isolated preview'?await page.evaluate(()=>[document.body.getBoundingClientRect().height,document.querySelectorAll('button,select,input,svg,canvas').length]):null,raw:label==='Raw observations'?txt.includes(run):null})
 }catch(e){rows.push({run,label,url,error:String(e)})}finally{await page.close()}
 }
 }
 await click('#conditions-tab');await ready('#prepare-arm');await mark('rerun-'+run,run==='queue-v08-productive-ui-evolved-1')
 }
 await boot(p,'?view=results&run=queue-v08-apple-design-1');await ready()
 await click('#run-select');await key('Escape');await key('ArrowUp');await mark('v7result',true)
 await click('#conditions-tab');await mark('v7cmd',true)
}catch(e){errors.push(e.stack)}
saved(w+'-verify',{rows,errors});console.log(w,rows.length,errors);await context.close()
}})
