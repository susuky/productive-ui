require('./helper.cjs')(async({pageFor,viewports,fs})=>{
const results=[];
for(const vp of viewports){
 const p=await pageFor(vp);
 const grab=async name=>{
   const res=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.querySelector('#track').getBoundingClientRect().toJSON()]);
   console.log(name,res);results.push({name,res});await p.screenshot({path:'output/'+process.argv[2]+vp[0]+'-'+name+'.png'});
 };
 await grab('initial');
 await p.fill('#find','Bell');
 await p.locator('[data-id=R03] .row-select').click();
 await grab('bell');
 await p.locator('[data-id=R03] .action-pencil').click();
 await p.fill('#note','draft');await grab('draft');
 await p.close();
}
fs.writeFileSync('output/'+process.argv[2]+'screens.json',JSON.stringify(results,null,2))
})