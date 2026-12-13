require('./browser.cjs')(process.argv[2], async ({create,shot,open,write,save,snapshot,record,assert,fs}) => {
    const original = fs.readFileSync('input/announcement.md','utf8');
    const changed = original.replace('North Quay release','海港公告 • Release').replace('Friday', 'Sunday').replace('list.  ', 'list. ').replace('west', 'east').trimEnd();
    for (const [w,h] of [[1340,824],[320,420]]) {
        const page = await create(w,h,w<500);
        await open(page,'input/announcement.md');
        await page.waitForFunction(() => document.title === 'North Quay release');
        await shot(page,w + '-editor');
        await save(page,'Approved');
        await shot(page,w + '-saved');
        const first = await snapshot(page,w + '-one');
        assert.equal(first.draft,original);
        await page.locator('#close-versions').click();
        await write(page,changed);
        await save(page,'Approved');
        await page.locator('#version-list button').last().click();
        await shot(page,w + '-diff');
        await page.locator('#restore-version').click();
        await shot(page,w + '-restored');
        await page.keyboard.press('Control+z');
        const undo = await snapshot(page,w + '-undo');
        assert.equal(undo.draft, changed);
        assert.equal(undo.versions[0].text, original);
        assert.equal(undo.versions[1].text, changed);
        record(w + 'px 各自命名兩次、比對、還原、Ctrl+Z、轉出');
    }
});
