const env=require('./env.cjs'), fs=require('node:fs')
env('site',async(url,newPage,dims)=>{
 const p=await newPage(dims[0])
 // Use Sqlime's existing interaction tests, skip the two that need live GitHub.
 // Isolate IndexedDB between tests as the original harness does for localStorage.
 await p.route('**/test/suite.js',route=>{
    let source=fs.readFileSync('site/test/suite.js','utf8')
    source=source.replace('    await testLoadGist();','').replace('    await testLoadGistInvalid();','')
    source=source.replace('    app.frame.src = "../index.html";',`
    app.frame.src = "about:blank";
    await wait(SMALL_DELAY);
    await new Promise((resolve,reject)=>{
        const r=indexedDB.deleteDatabase("sqlime.workspace:/");
        r.onsuccess=resolve; r.onerror=reject;
    });
    app.frame.src = "../index.html";`)
    route.fulfill({body:source,contentType:'text/javascript'})
 })
 await p.goto(url+'test/suite.html')
 await p.waitForTimeout(22500)
 console.log(await p.innerText('#console'))
})
