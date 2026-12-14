require('./browser.cjs')(async ({page,base,assert})=>{
 for (const [width,ext] of [[1440,'sqlite'],[1440,'sql'],[320,'sqlite']]){
    const p=await page(width)
    await p.goto(base+'input/product/#fixtures/workshop.'+ext)
    await p.locator('#result table').waitFor()
    console.log(await p.locator('#db-name').innerText(),await p.locator('#editor').innerText(),await p.locator('#result tbody tr').count(), 'File toolbar visible?',await p.locator('#toolbar').isVisible())
    await p.check('Original '+ext)
    if(width===1440){
        await p.keyboard.press('Control+/')
        await p.getByRole('button',{name:'workshops'}).click()
        console.log('Columns', await p.locator('#result tbody tr').allInnerTexts())
        await p.locator('#editor').click()
        await p.keyboard.press('Control+a')
        await p.keyboard.insertText('SELECT COUNT(*) FROM confirmed_roster')
        await p.keyboard.press('Control+Enter')
        console.log('confirmed',await p.locator('#result tbody').innerText())
        await p.getByRole('link',{name:'settings'}).click()
        await p.locator('#settings').waitFor()
        console.log('Settings loaded')
    }
    await p.context().close()
 }
})
