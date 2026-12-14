globalThis.makeDesk=async (name='Desk')=>{
 await key('Control+a');await type(name);await key('Enter');await wait(500)
 note('named',name,await visible())
 if(await p.getByRole('button',{name:/^> Desk/}).count()) await key('Escape')
 await wait(400)
}
globalThis.drawDesk=async ()=>{
 await tool('box')
 await drag(60,160,250,300)
 await tool('text')
 await hit(80,210)
 await type('A&B <C>');await key('Enter')
 await wait(400)
 await tool('arrow')
 await drag(100,330,220,380)
}
await makeDesk();info(await visible());await drawDesk()
await step(1,1800,'新增 Desk，框內輸入 A&B <C>，按 Enter 後切箭頭工具拖曳，放開後等 1100 ms 再等待。')
await tool('export');info(await describe())
