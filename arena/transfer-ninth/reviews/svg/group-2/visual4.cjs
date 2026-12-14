globalThis.use=async (loc,k='Enter')=>{
 if(!await loc.isVisible())throw Error('control not visible '+loc)
 let [x,y]=await rect(loc)
 if(m){await hit(x,y);return}
 await activate(f=>f[0]!=='canvas'&&f[0]!=='body'&&f[6]<=x&&f[7]<=y&&f[6]+f[8]>=x&&f[7]+f[9]>=y,k)
}
globalThis.textArrow=async()=>{
 await tool('text');await hit(80,210)
 await type('A&B <C>');await key('Enter');await wait(400)
 await tool('arrow');await drag(100,330,220,380)
}
globalThis.s1=async()=>{
 await step(1,2200,'新增 Desk，框內輸入 A&B <C>，按 Enter 後切箭頭工具拖曳，放開後等 1100 ms 再等待。')
 await tool('export');await wait(600);note('export controls',await visible())
}
fs.renameSync(dir+'/SV1.png',dir+'/targeting-error.png');fs.renameSync(dir+'/observed.json',dir+'/targeting-error.json');record.steps=[];note('reviewer correction','keyboard targeting matched canvas covering tools; undo unintended second box, focus by actual button');await key('Control+z');await wait(600);await textArrow();await s1();info(await describe())
