const {main,aliases,aria,shot,fs,write,file,settings,ready}=require('./common.cjs')
const {act,btn,edit}=require('./actions.cjs')
main(async({open})=>{for(const a of aliases){let p=await open(a,[320,480]);await p.getByText('Open studio',{exact:true}).first().tap();await ready(p);console.log(a,(await aria(p)).split('- main:')[0]);await shot(p,a,'menu');await p.context().close()}})
