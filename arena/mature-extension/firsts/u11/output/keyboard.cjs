const assert=require('node:assert/strict');
const run=require('./run.cjs');
const {editor,stored,shot}=require('./checks.cjs');
run(async({page,errors,external})=>{
    const p=await page(1152,640);
    const press=k=>p.keyboard.press(k);
    const active=()=>p.evaluate(()=>document.activeElement.id);
    const approved='# Approved\n\nShip Wednesday.  \n';
    const rewrite='# New copy\n\nShip Tuesday.\n\n';
    try{
        await press('Control+a');
        await p.keyboard.insertText(approved);
        await p.waitForFunction(t=>editor.getValue()===t,approved);
        await press('Alt+v');
        await p.keyboard.type('Team approval');
        await press('Enter');
        await press('Escape');
        await p.waitForFunction(()=>editor.hasFocus());
        await press('Control+a');
        await p.keyboard.insertText(rewrite);
        await p.waitForFunction(t=>editor.getValue()===t,rewrite);
        await press('Alt+v');
        assert.equal(await active(),'versionName');
        await press('Tab');
        await press('Enter');
        assert.equal(await active(),'comparison');
        assert.equal(await editor(p),rewrite);
        await press('Tab');
        await press('Tab');
        assert.equal(await active(),'restoreVersion');
        await shot(p,'focused');
        await press('Enter');
        assert.equal(await editor(p),approved);
        await press('Control+z');
        assert.equal(await editor(p),rewrite);
        assert.equal(await stored(p),null);
        assert.deepEqual(errors,[]);
        assert.equal(external.size,0);
        console.log('PASS 全程鍵盤輸入、Alt+V、命名、Escape 回編輯器、Tab 開啟比較、Enter 還原、Ctrl+Z');
    }catch(e){
        await shot(p,'failure');
        console.log('active',await active());
        throw e;
    }
});
