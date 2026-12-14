const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
(async()=>{await run('check',async({Open,act,p,shot,enter,K,snap,wh,L,dl})=>{
await Open();await act('#silt');if(wh[0]===1440)console.log(await L('#rect_width,#opacity,#elem_id').evaluateAll(es=>es.map(e=>e.shadowRoot.innerHTML.split('</style>').pop().slice(-940))));
await enter('elem_id','north7');await snap('ID');await enter('elem_id','south3','Tab');await snap('ID2');await enter('rect_width','19.3mm','ArrowUp');await snap('step');await shot('steps');await act('#palette-toggle');await act('#palette-new');await shot('new');if(wh[0]===1440)console.log(await L('#palette-dock').evaluate(e=>e.outerHTML.slice(-2800)));
});await run('tex',async({Open,act,p,shot,K,type,snap,wh,L,dl,point})=>{
await Open(M);await act('#cedar');await snap('once');await act('#cedar');await snap('twice');await K('Home');await K('Shift+ArrowRight');await snap('shift');await shot('shift');if(wh[0]===1440)console.log(await L('#selectorParentGroup').evaluate(e=>e.outerHTML.slice(-1000)));await type('kkz');await snap('type');await dl('kkz');
});await run('old',async({Open,dl,snap,shot})=>{await Open(M);await shot('file');await dl('bluff')},[screens[0]],orig);
})()
