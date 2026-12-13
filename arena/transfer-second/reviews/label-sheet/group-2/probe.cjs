const {main,aliases,aria,shot,fs}=require('./common.cjs')
main(async({open})=>{for(let a of aliases){let p=await open(a);console.log(a);let s=await aria(p);console.log(s);fs.writeFileSync(a+'/initial.txt',s);await shot(p,a,'preview');await p.context().close()}})
