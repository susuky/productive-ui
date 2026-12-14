require('./host.cjs')(async({open,url})=>{let p=await open();await p.goto(url+"#fixtures/workshop.sqlite");await p.waitForSelector('#result tr');
await p.evaluate(()=>editor.contentEditable='true');let dump=async()=>console.log(await p.evaluate(()=>[editor.innerHTML,editor.innerText,editor.textContent,editor.value]));
for (let s of ["select 'abc';","a\nb\n","a\nb\n\n","a\n\nb","a\n\nb\n\n\n"]){await p.fill('#editor',s);await dump();await p.keyboard.press('Enter');await dump();await p.keyboard.type('x');await dump()}
});
