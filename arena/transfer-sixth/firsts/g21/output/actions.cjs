require('./runner.cjs')(async({load,sizes})=>{
for(const size of sizes){
 const {p,context,act,snap,touch}=await load(size);
 const press=k=>p.keyboard.press(k);
 const focus=()=>p.evaluate(()=>document.activeElement.tagName+' '+document.activeElement.className);
 const source=()=>p.evaluate(()=>GraphvizOnline.editor.getValue());
 const input=await source();
 console.log(await p.evaluate(()=>{const s=document.querySelector('#surface svg');return [s.outerHTML.slice(0,600),s.querySelector('.svg-pan-zoom_viewport').outerHTML.slice(0,400),getComputedStyle(s).overflow,getComputedStyle(s).padding]}))
 await act('#engine select');await press('n');await press('e');await press('Enter');
 console.log('engine',await p.locator('#engine select').inputValue(),await focus());
 await act('nav [data-view=dot]');
 await act('#editor .ace_scroller');
 console.log('editor focus',await focus())
 await press('Control+End');await press('Enter');await p.keyboard.insertText('// updated');
 await p.waitForTimeout(410);
 console.log('edited', (await source()).slice(-75),await p.locator('#syntax').textContent());
 await act('nav [data-view=diagram]');await act('nav [data-view=dot]');
 console.log('dot back',await focus(),await p.locator('#position').innerText());
 if(touch) await act('#undo');else await press('Control+z');
 console.log('undo', (await source()).slice(-50));
 await act('#search');await p.keyboard.insertText('check_west');await press('Enter');console.log('search',await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()));await press('Escape');
 await act('#settings');await act('#ace_settingsmenu .settings-close');console.log('settings count',await p.locator('#ace_settingsmenu').count());
 await context.close()
}
})
