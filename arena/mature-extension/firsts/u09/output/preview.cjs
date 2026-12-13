const {run,shot,input,path,assert,fs,replace,value,picker} = require('./support.cjs');
run(async({open})=>{
    for (const [w,h,mobile] of [[1366,768,false],[320,480,true]]) {
        const page=await open(w,h,mobile);
        const act=selector=>mobile ? page.tap(selector) : page.click(selector);
        const sample=await fs.readFile(path.join(input,'announcement.md'),'utf8');
        await picker(page,'#openbutton',path.join(input,'announcement.md'),mobile);
        await page.waitForFunction(()=>document.title==='North Quay release');
        assert.equal(await value(page),sample);
        await shot(page,'editor-'+w);
        await act('#versions-button');
        await shot(page,'empty-'+w);
        await page.fill('#version-name','Approved');
        await act('#save-version');
        await shot(page,'saved-'+w);
        await act('#close-versions');
        await replace(page,sample.replace('Friday','Thursday').replace('west','south').replace('list.  ','list.').replace('headcount.\n','headcount.'));
        await act('#versions-button');
        await page.fill('#version-name','Approved');
        await act('#save-version');
        await act('#version-list button:last-child');
        await shot(page,'diff-'+w);
        await act('#restore-version');
        assert.equal(await value(page),sample);
        console.log('PASS preview screenshots and restore at',w);
    }
});
