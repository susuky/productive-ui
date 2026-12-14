require('./harness.cjs')(async client=>{
for(const [w,h] of [[1440,900],[390,640],[320,480]]){
 const p=await client(w,h),save=label=>p.screenshot({path:'output/'+(process.argv[2]||'look')+'-'+w+'-'+label+'.png'});
 await save('start');
 if(w===1440)await p.locator('.marker[data-id=R03] .body-handle').click();
 else await p.locator('.marker[data-id=R03] .body-handle').tap();
 console.log('selected',await p.evaluate(()=>[scrollY,document.documentElement.scrollWidth,document.querySelector('.selected').dataset.id]));
 await save('selected');
 if(w===1440)await p.locator('#details').click();else await p.locator('#details').tap();
 await save('editor');
}
})
