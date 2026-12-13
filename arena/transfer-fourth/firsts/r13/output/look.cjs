const run=require('./serve.cjs');
run('site',async(b,url)=>{
for(const [w,h] of [[1300,810],[390,765],[320,568]]){
 const p=await b.newPage({viewport:{width:w,height:h}});
 p.on('pageerror',e=>console.error('ERROR',e));
 await p.goto(url);await p.waitForTimeout(130);
 if(w===1300)console.log(await p.locator('.leaflet-control-layers-base').innerHTML());
 await p.screenshot({path:'output/start-'+w+'.png'});
 await p.locator('#sample').click({timeout:1300});
 await p.waitForTimeout(220);
 await p.locator('#dismiss').click({timeout:1400});
 await p.screenshot({path:'output/live-'+w+'.png'});
 await p.locator('#home').click({timeout:1000});await p.waitForTimeout(100);
 await p.screenshot({path:'output/full-'+w+'.png'});
 await p.locator('.edit:visible').click({timeout:1200});
 await p.screenshot({path:'output/form-'+w+'.png'});
 await p.close();
}
});
