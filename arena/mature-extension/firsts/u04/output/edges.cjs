require('./browser.cjs')(process.argv[2], async ({directory,create,shot,file,download,open,write,save,snapshot,record,assert,fs,path}) => {
    const page = await create(320,300,true);
    const click = selector => page.locator(selector).click();
    const show = () => click('#versions-button');
    const close = () => click('#close-versions');
    const data = {draft:'',versions:[
        {id:'v4',name:'批准版本 🌿',text:'# 第一版\n\n\n\tIndented  \n\n'},
        {id:'v5',name:'批准版本 🌿',text:''},
        {id:'✎-7',name:'Editorial notes with a very long name: ' + '版本'.repeat(16),text:'# 最後版\n'+'Word'.repeat(32)}
    ]};
    const transferFile = async (data,label) => {
        const filename = path.join(directory,label+'.json');
        fs.writeFileSync(filename, JSON.stringify(data));
        await open(page,filename);
        await page.locator('#replace-document').waitFor();
        await shot(page,label+'-replace');
        await click('#replace-document [value=replace]');
    };
    await transferFile(data,'01-special-ids');
    assert.deepEqual(await snapshot(page,'02-special'),data);
    await show();
    await shot(page,'03-short-list');
    await page.locator('#version-list button').first().click();
    await shot(page,'04-long-line');
    assert.equal(await page.locator('#diff').evaluate(el => el.scrollWidth <= el.clientWidth),true);
    await click('#show-list');
    await page.locator('#version-list button').last().click();
    await click('#restore-version');
    assert.equal(await page.title(),'第一版');
    assert.equal((await snapshot(page,'05-tabs')).draft,data.versions[0].text);
    await page.keyboard.press('Control+z');
    assert.deepEqual(await snapshot(page,'06-empty-undo'),data);
    await save(page, '批准版本 🌿');
    const four = await snapshot(page,'07-resaved');
    assert.deepEqual(four.versions.slice(0,3),data.versions);
    assert.equal(new Set(four.versions.map(v => v.id)).size,4);
    assert.equal(four.versions[3].text,'');
    await close();
    record('空草稿、含符號的外部 ID、同名另存、長行折行、縮排與尾端空白皆保留，新增版本避開既有 v4、v5');
    const bounds = [];
    const widths = [320,350,360,361,375,390,420,421,430,500,550,551,576,650,700,701,760,761,840,960,1020,1021,1070,1120,1440];
    for (const width of widths) {
        const height = width < 701 ? 300 : 510;
        await page.setViewportSize({width,height});
        const checkPage = async (which,selector) => {
            const out = await page.locator(selector).evaluateAll(elements => elements.filter(el => {
                const r = el.getBoundingClientRect();
                return (r.width && r.height) && (r.top < 0 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1);
            }).map(el => el.id));
            if (out.length) bounds.push({width,which,out});
        };
        await checkPage('editor','#navbar button, #in');
        await show();
        await checkPage('versions','#versions input, #versions header button, #versions footer button');
        if ([320,421,551,701,1021].includes(width)) await shot(page, '08-versions-' + width);
        await close();
        if ([320,421,551,701,1021].includes(width)) await shot(page, '09-editor-' + width);
    }
    assert.deepEqual(bounds,[]);
    record('25 個寬度從 320 至 1440，工具列與版本表單主要控制皆在可視範圍');
    await page.setViewportSize({width:320,height:300});
    await transferFile({draft:'',versions:[]},'10-clear');
    assert.deepEqual(await snapshot(page,'11-empty'),{draft:'',versions:[]});
    await click('#browsersavebutton');
    await click('.sweet-alert button.confirm');
    await page.locator('.sweet-alert').waitFor({state:'hidden'});
    await page.reload({waitUntil:'networkidle'});
    assert.deepEqual(await snapshot(page,'12-empty-saved'),{draft:'',versions:[]});
    record('空清單完整取代、Browser Save 空字串重載');
    await write(page,'# Typing\n\nqzqzmisspell.');
    assert(await page.locator('.CodeMirror-code .cm-spell-error').filter({hasText:'qzqzmisspell'}).count());
    await page.keyboard.press('Control+s');
    await page.locator('.sweet-alert.visible').waitFor();
    await shot(page,'13-overwrite');
    await click('.sweet-alert .cancel');
    await page.locator('.sweet-alert').waitFor({state:'hidden'});
    await page.keyboard.press('Control+Shift+s');
    await page.locator('#menu').waitFor();
    await shot(page,'14-download');
    await page.keyboard.press('Escape');
    await page.reload({waitUntil:'networkidle'});
    assert.equal((await snapshot(page,'15-cancelled')).draft,'');
    record('離線拼字有標記，Ctrl+S 取消覆寫和 Ctrl+Shift+S 下載選單正常');
});
