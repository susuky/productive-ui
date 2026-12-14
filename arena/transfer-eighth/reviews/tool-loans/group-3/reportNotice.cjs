const {fs,path,out,base,sample,sizes,aliases,now,write,run,change,open,ui,info}=require('./ui.cjs')
const {controls}=require('./controls.cjs')
run(async()=>{const jobs=[];for(const a of aliases){
 const s=await open(a,0),u=await controls(s,out,[]),api=require('./'+a+'.cjs')(u)
 await api.load(sample)
 jobs.push((async()=>{const notices=[];for(const delay of [0,6200,9000]){
 await u.wait(delay);notices.push({time:now(),message:(await s.p.locator('body').innerText()).split('\n').filter(x=>/sample\.json|Opened/.test(x)).join(' ')})
 }await s.ctx.close();return {alias:a,notices}})())
}const data=await Promise.all(jobs);write(path.join(out,'notice-observation.json'),data);console.log(data.map(x=>[x.alias,x.notices.map(z=>z.message)]))})
