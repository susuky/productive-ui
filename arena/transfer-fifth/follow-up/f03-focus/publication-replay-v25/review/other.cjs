const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
(async()=>{await run('pref',async({Open,act,p,shot,enter,K,snap,wh,L,dl})=>{
await Open();await act('#silt');console.log(await L('#rect_width button').evaluateAll(es=>es.map(e=>[e.parentNode.host?.outerHTML.slice(0,200),e.getBoundingClientRect().y])));
let show=()=>L('input:visible,button:visible,select:visible').evaluateAll(es=>es.filter(e=>!e.dataset.color&&e.id!=='inner').map(e=>e.outerHTML.slice(0,210)));
await act('#main_button');await act('#tool_editor_prefs');await shot('prefs');console.log(await show());
},[screens[0]]);await run('misc',async({Open,act,p,shot,K,type,snap,wh,L,dl,point})=>{await Open();await act('#silt');await act('#palette-toggle');await act('#palette-new');await type('Near');await act('#palette-save');await snap('save');await dl('out','#palette-export');await act('#palette-edit');console.log(await L('button:visible').evaluateAll(es=>es.filter(e=>e.id.startsWith('palette')).map(e=>[e.id,e.textContent])));await act('#palette-cancel');await act('#palette-toggle');await act('#sidepanel_handle');await shot('panel');console.log(await L('#sidepanels').evaluate(e=>e.innerHTML.slice(0,1600)));
},[screens[0]]);await run('hdr',async({Open,act,p,shot,K,type,snap,wh,L,dl,point})=>{await Open(M);await act('#tool_text');await act('#cedar');await K('End');await K('Shift+Home');await snap('shift');console.log(await L('#svgroot').evaluate(e=>[...e.querySelectorAll('[id*=text], [id*=hilite],[fill*=blue],[opacity="0.5"]')].map(e=>e.outerHTML.slice(0,320))));await type('z');await snap('z');await dl('more');await snap('SAVE');await K('Control+z');await snap('ctrlZ');await K('Control+y');await snap('ctrlY');await type('ke');await snap('ke')
},[screens[0]])
})()
