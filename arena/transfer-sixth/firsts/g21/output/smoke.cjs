require('./runner.cjs')(async({load,sizes})=>{
for (const size of sizes) {
 const {p,context,act,snap}=await load(size);
 console.log((await p.locator('body').innerText()).slice(0,950));
 await snap('overview');
 await act('#surface .node[data-id="check_east"]');
 await snap('east');
 console.log('selected',await p.locator('#selected').innerText());
 await act('nav [data-view=dot]');await snap('dot');
 await act('#settings');await snap('settings');
 await context.close()
}
})
