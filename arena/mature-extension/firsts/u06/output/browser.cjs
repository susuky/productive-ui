const { chromium } = require('playwright');
const { createServer } = require('node:http');
const { readFileSync, existsSync, statSync } = require('node:fs');
const path = require('node:path');
const site = path.resolve(__dirname, '../site');
const mount = '/u06/check/another-path/';
const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.aff':'text/plain','.dic':'text/plain'};
const errors = [];
async function run(test) {
    const server = createServer((req, res) => {
        const url = new URL(req.url, 'http://localhost');
        const file = path.resolve(site, url.pathname.slice(mount.length) || 'index.html');
        if (!url.pathname.startsWith(mount) || !file.startsWith(site + '/') || !existsSync(file) || !statSync(file).isFile()) {
            res.writeHead(404).end('Not found');
            return;
        }
        res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
        res.end(readFileSync(file));
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const origin = 'http://127.0.0.1:' + server.address().port;
    let browser;
    try {
        browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-gpu']});
        async function fresh(opts={}) {
            const ctx = await browser.newContext({acceptDownloads:true, viewport:{width:1350,height:810},...opts});
            await ctx.route('**/*',route=>{
                if(route.request().url().startsWith(origin + '/')) return route.continue();
                errors.push('External request: ' + route.request().url());
                return route.abort();
            });
            const page = await ctx.newPage();
            page.setDefaultTimeout(3500);
            page.on('pageerror', e=>errors.push(e.stack));
            page.on('dialog',d=>d.accept());
            page.on('response',r=>{if(!r.ok()) errors.push(r.url() + ' ' + r.status())});
            await page.goto(origin+mount);
            await page.locator('#in .CodeMirror').waitFor();
            return page;
        }
        await test(fresh,errors);
        if(errors.length) throw new Error(errors.join('\n'));
        console.log('PASS no external requests, HTTP errors or uncaught page errors');
    } finally {
        await browser?.close();
        server.close();
        if(errors.length) console.error(errors);
    }
}
module.exports = {run};
