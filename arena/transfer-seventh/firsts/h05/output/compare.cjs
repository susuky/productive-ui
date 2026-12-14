require('./harness.cjs')(async client=>{for(let variant of ['a','b']){
 const p=await client(320,480,'output/arrange.html?'+variant);await p.waitForSelector('button:last-child');
 await require('./touch.cjs')(p,'button:last-child',32);
 console.log(variant,await p.locator('#read').innerText());
 await p.screenshot({path:'output/variant-'+variant+'.png'})
}})
