const {run,aliases,sizes,Work,wait,fs,path,editButton}=require('./common.cjs')
const request=process.argv.slice(2)
run(async(browser,origin)=>{
for (let alias of aliases){for(let size of sizes){
 const key=alias+'-'+size[0];if(request.length&&!request.includes(key))continue
 const a=new Work(browser,origin,alias,size,process.env.VIS_FOLDER||'visual')
 let step=1
 try{
 await a.context()
 await a.loc('#regions').getByText('Bell',{exact:true}).first().waitFor()
 await a.shot('1',1500)
 step=2;await a.pick('R03');await a.shot('2',350)
 step=3;await a.edit();await a.type('#start',9401);await a.type('#end',10670);await a.shot('3',350)
 step=4;await a.submit();let file=await a.download('edited')
 a.record('downloaded region',{region:JSON.parse(fs.readFileSync(file)).regions.find(r=>r.id==='R03')})
 await a.context();await a.open(file);await a.shot('4',4550)
 step=5;const info=await a.loc(editButton[alias]).evaluate(el=>[el.innerText,el.ariaLabel,el.closest('section').querySelector('#current-id,#active-name,#identity')?.innerText].join(' '));a.record('current selection',{info})
 if(!info.includes('R03'))await a.pick('R03');await a.edit();await a.type('#end',10725);await a.submit();await a.shot('5',450);let next=await a.download('continued')
 a.record('continued region',{region:JSON.parse(fs.readFileSync(next)).regions.find(r=>r.id==='R03')});console.log(key,'done',a.log.firstFailures.length,JSON.parse(fs.readFileSync(next)).regions.find(r=>r.id==='R03').endMs)
 }catch(e){await a.shot('blocked-'+step);a.log.failure={step,error:e.stack};console.log(key,step,e.message.slice(0,300))}finally{await a.finish()}
}}}).catch(e=>{console.error(e);process.exitCode=1})
