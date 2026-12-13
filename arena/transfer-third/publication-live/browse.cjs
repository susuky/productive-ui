const {chromium}=require('playwright'),p=require('node:path'),fs=require('node:fs');
module.exports=async fn=>{const out=__dirname,b=await chromium.launch({headless:true}),base='https://susuky.github.io/productive-ui/arena/';const save=(name,value)=>fs.writeFileSync(p.join(out,name),JSON.stringify(value,null,2)+'\n');try{await fn({b,save,base,p,fs,out})}finally{await b.close()}};
