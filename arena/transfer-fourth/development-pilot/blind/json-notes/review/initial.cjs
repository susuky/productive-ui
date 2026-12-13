const {play,scene,order,viewports,save}=require('./base.cjs')
play(async b=>{for(const v of viewports)for(const a of order)await scene(b,a,v,'',async({d,shot,aria,w,h,log,p})=>{await shot('initial');let ui=await aria();save(d+'/initial.txt',ui);log('start',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]));if(w===1440||h===480)console.log(d,ui.slice(0,2200))})})
