const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
(async()=>{await run('dialog',async({Open,act,p,shot,enter,K,snap,wh,L,dl})=>{
await Open();await act('#silt');if(wh[0]===1440)console.log(await L('#rect_width button,#rect_width input,#main_button se-menu-item').evaluateAll(es=>es.map(e=>e.outerHTML.slice(0,200))));
let show=()=>L('input:visible,button:visible,select:visible').evaluateAll(es=>es.filter(e=>!e.dataset.color&&e.id!=='inner').map(e=>e.outerHTML.slice(0,220)));
await act('#palette-toggle');await act('#palette-new'); console.log(await show());
await K('Escape');await act('#main_button');await shot('menu');await act('#tool_prefs');await shot('prefs');console.log(await show())
},[screens[0]]);await run('edit',async({Open,act,p,shot,K,type,snap,wh,L,dl,point})=>{
await Open(M);await act('#tool_text');await act('#cedar');await snap('once');await K('End');await K('Shift+ArrowLeft');await snap('shift');await shot('shift');if(wh[0]===1440)console.log(await L('#svgroot line, #svgroot rect').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width>0||e.getBoundingClientRect().height>0).map(e=>e.outerHTML.slice(0,200)).slice(-18)));await type('kkz');await snap('type');await dl('kkz');await K('Control+z');await snap('undo');await type('s');await snap('more')
});
})()
