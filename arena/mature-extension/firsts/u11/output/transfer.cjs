const assert = require('node:assert/strict');
const run = require('./run.cjs');
const {editor,stored,replaceText,shot,upload,download,saveBrowser,inView,file}=require('./checks.cjs');
run(async ({page,errors,external})=>{
    const p = await page(1090,680);
    try {
        const saved='# Browser copy\n\nFriday, 18:00\n';
        const draft='# Revision with spaces  \n\n\n新稿 🐟\t\n\n';
        await replaceText(p,saved);
        await saveBrowser(p);
        await p.click('#versionsbutton');
        await p.fill('#versionName','Local copy');
        await p.click('#saveVersionButton');
        await p.click('#closeVersions');
        await replaceText(p,draft);
        await p.click('#versionsbutton');
        const initial=JSON.parse(await download(p,'#exportVersions','initial.json'));
        const valid={draft:'# Different title\n\n\n  Last line  ',versions:[
            {id:'v4',name:'Approved',text:'# Different title\n\n\n  Last line  \n'},
            {id:'α',name:'Approved',text:''},
            {id:'自己 2026',name:'<Draft> • 發佈 🚲',text:'# Friday\n\nCross-browser 漢字\n'}]};
        const bad=[
            Buffer.from('{bad json}'),Buffer.from([255,254,253]),
            null,[], {},{draft:'x',versions:null},{draft:4,versions:[]},
            {draft:'x',versions:[null]},{draft:'x',versions:[{id:'',name:'A',text:'x'}]},
            {draft:'x',versions:[{id:'1',name:'   ',text:'x'}]},
            {draft:'x',versions:[{id:3,name:'A',text:'x'}]},
            {draft:'x',versions:[{id:'1',name:'A',text:null}]},
            {draft:'x',versions:[valid.versions[0], valid.versions[0]]}
        ];
        for(let i=0;i<bad.length;i++){
            await upload(p,'#importVersions',file(bad[i]));
            await p.waitForSelector('#transfer[open]');
            assert.equal(await p.locator('#transferTitle').innerText(),'Could not open file');
            assert.ok(await p.locator('#replaceTransfer').isHidden());
            assert.equal(await editor(p),draft);
            assert.equal(await stored(p),saved);
            if(i===bad.length-1) await shot(p,'invalid');
            await p.keyboard.press('Escape');
            await p.waitForSelector('#transfer[open]',{state:'hidden'});
        }
        assert.deepEqual(JSON.parse(await download(p,'#exportVersions','invalid-after.json')),initial);
        console.log('PASS 13 種無效檔案均拒絕，確認草稿、版本與 Browser Save 未變');
        await p.click('#closeVersions');
        await upload(p,'#openbutton',file(valid));
        await p.waitForSelector('#transfer[open]');
        await shot(p,'disk-confirm');
        assert.ok(await p.locator('#cancelTransfer').evaluate(e=>document.activeElement===e));
        await p.keyboard.press('Enter');
        assert.equal(await editor(p),draft);
        await p.keyboard.press('Alt+v');
        assert.deepEqual(JSON.parse(await download(p,'#exportVersions','cancel-after.json')),initial);
        await p.keyboard.press('Escape');
        await upload(p,'#openbutton',file(valid));
        await p.waitForSelector('#transfer[open]');
        await p.keyboard.press('Tab');
        assert.ok(await p.locator('#replaceTransfer').evaluate(e=>document.activeElement===e));
        await p.keyboard.press('Enter');
        assert.equal(await editor(p),valid.draft);
        assert.equal(await p.title(),'Different title');
        assert.equal(await stored(p),saved);
        await p.keyboard.press('Alt+v');
        assert.deepEqual(JSON.parse(await download(p,'#exportVersions','imported.json')),valid);
        console.log('PASS 原有 Open from Disk 開啟版本檔，Enter 預設取消、Tab Enter 接受，保留非英文名稱與既有 ID');
        await p.locator('.versionRow').last().click();
        assert.equal(await p.locator('.changeRow.added').count(),0);
        assert.equal(await p.locator('.changeRow.removed').count(),1);
        assert.match(await p.locator('.changeRow.removed').innerText(),/Final newline/);
        await shot(p,'newline');
        await p.keyboard.press('Escape');
        await p.locator('.versionRow').nth(1).click();
        await p.click('#restoreVersion');
        assert.equal(await editor(p),'');
        assert.equal(await p.title(),'Markdown Editor');
        assert.equal(await p.locator('#out').innerHTML(),'');
        await p.keyboard.press('Control+z');
        assert.equal(await editor(p),valid.draft);
        await p.click('#versionsbutton');
        await p.fill('#versionName','Approved');
        await p.click('#saveVersionButton');
        const extended=JSON.parse(await download(p,'#exportVersions','extended.json'));
        assert.equal(extended.versions.length,4);
        assert.equal(new Set(extended.versions.map(x=>x.id)).size,4);
        assert.deepEqual(extended.versions.slice(0,3),valid.versions);
        console.log('PASS 單獨移除尾端換行、還原空版本及復原、匯入後同名新增避開已用 v4');
        await upload(p,'#importVersions',file({draft:'',versions:[]}));
        await p.click('#replaceTransfer');
        assert.equal(await editor(p),'');
        assert.equal(await stored(p),saved);
        await p.click('#versionsbutton');
        assert.deepEqual(JSON.parse(await download(p,'#exportVersions','empty.json')),{draft:'',versions:[]});
        await p.reload();
        assert.equal(await editor(p),saved);
        await p.click('#versionsbutton');
        assert.equal(await p.locator('.versionRow').count(),0);
        assert.deepEqual(errors,[]);
        assert.equal(external.size,0);
        console.log('PASS 同時匯入空草稿與空清單，重載仍保留 Browser Save');
    } catch(e) {
        await shot(p,'failure');
        console.log('active',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,180)));
        throw e;
    }
});
