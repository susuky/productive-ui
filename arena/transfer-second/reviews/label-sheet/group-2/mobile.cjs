const {main,aliases,aria,shot,fs}=require('./common.cjs')
main(async({open})=>{for(let a of aliases){let p=await open(a,[320,480]);console.log(a);let s=await aria(p);console.log(s.split('\n').filter(l=>/button|textbox|studio|Studio|Position/.test(l)).join('\n'));fs.writeFileSync(a+'/mobile.txt',s);await shot(p,a,'phone-preview');await p.context().close()}})
