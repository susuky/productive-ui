globalThis.choose=async rex=>{
 let opt=p.getByRole('option',{name:rex}).first()
 if(!await opt.count())return button(rex)
 if(m){let [x,y]=await rect(opt);if(y>h-10)await drag(x,h-40,x,h-165);return use(opt)}
 let data=await p.getByRole('option').allInnerTexts(),i=data.findIndex(s=>s.match(rex)),f=await focus()
 if(f[1]!=='option')return use(opt)
 let j=data.indexOf(f[5]);if(j<0||i<0)throw Error('option focus')
 for(let b=0;b<Math.abs(i-j);b++)await key(i>j?'ArrowDown':'ArrowUp')
 await wait(150)
 if(!(await focus())[5]?.match(rex))throw Error('option target')
 await key('Enter');await wait(450)
}
globalThis.wrapped=async()=>{await choose(/basic/i);await button(/^wrap:?\s*none/i);note('wrapping',await visible());await choose(/#.*hash/i);await toSvg()}
await expr(async()=>{await wrapped();await remaining();for(let i of [1,2])await vrun('Z15',i);await start('Z26',0);await draw01();info(await describe());await afterDraw();for(let i of [1,2])await vrun('Z26',i)})
