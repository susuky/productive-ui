const {run,make,changed}=require('./after.cjs')
run(async o=>{
const {p,id,shot,b,text,key,doIt,wait}=o,{receive,dump,download,record,notes,note,jump,select,ui}=make(o)
await receive(id+'/'+(process.env.PHONE||'320x480')+'-work-phone.json')
await jump('east');await dump('return-east')
await jump('west');await dump('return-west')
await download('raw','return-raw',changed(8))
})
