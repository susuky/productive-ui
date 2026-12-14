const {run,log,assert}=require('./harness.cjs');
run(async({context,base})=>{
 const ctx=await context(),p=await ctx.newPage();await p.goto(base);await p.locator('#db-name.ready').waitFor();
 const edit=p.locator('#editor');const kb=p.keyboard;const key=k=>kb.press(k);
 const print=async(label)=>log(label,JSON.stringify(await edit.evaluate(e=>({html:e.innerHTML,text:e.textContent,inner:e.innerText,value:e.value}))));
 for (const val of ["\n","A\n","A\nB","A\n\nB","\n\nA","A\n\n\n","\t  A \n B  \n\n"]) {
   await key('Control+a');await kb.insertText(val);await print(val.replaceAll('\n','↵'));
 }
 await key('Control+a');await kb.type('ABC');await key('Enter');await print('Enter');await key('Enter');await kb.type('DEF');await print('second');await key('Shift+Enter');await print('Shift Enter');await kb.type('G');await print('letter');
 await key('Control+a');await key('Backspace');await print('cleared');await key('Enter');await print('Enter first');await kb.type('A');await print('A');
});
