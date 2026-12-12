require('./browser.cjs')(async({p,button,act,side,snap,key,focus})=>{
 const pay=button(/Record payment INV-109/),undo=button(/^Undo/);
 const view=async s=>console.log(s,Math.round((await pay.boundingBox()).y),Math.round((await undo.boundingBox()).y),await focus());
 await act(pay);await p.keyboard.type('23.45');await key('Enter');await p.waitForTimeout(240);await view('posted');
 const area=await undo.boundingBox();await p.touchscreen.tap(area.x+area.width/2,area.y+area.height/2);
 await p.waitForTimeout(450);await view('undone');await snap('undoTouch');await p.waitForTimeout(1550);await view('settled');await snap('settled');
})
