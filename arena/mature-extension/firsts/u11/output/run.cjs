const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

module.exports = async function run(test, directory='site') {
    const root = path.resolve(directory);
    const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png'};
    const server = http.createServer((req, res) => {
        const url = new URL(req.url, 'http://localhost');
        const filename = path.resolve(root, url.pathname.replace(/^\/test\/editor\//, ''));
        if (!filename.startsWith(root + '/') || !fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
            res.writeHead(404).end();
            return;
        }
        res.writeHead(200, {'content-type': mime[path.extname(filename)] || 'application/octet-stream'});
        fs.createReadStream(filename).pipe(res);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = 'http://127.0.0.1:' + server.address().port + '/test/editor/index.html';
    let browser;
    const errors = [];
    const external = new Set();
    async function page(width, height, touch=false) {
        const context = await browser.newContext({viewport:{width,height}, isMobile:touch, hasTouch:touch,acceptDownloads:true});
        await context.route('**/*',route=>{
            let target = route.request().url();
            if(!target.startsWith('http://127.0.0.1:')) {
                external.add(target);
                return route.abort();
            }
            return route.continue();
        });
        const p = await context.newPage();
        p.setDefaultTimeout(4000);
        p.on('pageerror', e=>errors.push(e.message));
        p.on('dialog', dialog=>dialog.accept());
        await p.goto(url);
        await p.evaluate(()=>document.fonts.ready);
        return p;
    }
    try {
        browser = await chromium.launch({executablePath: process.env.CHROME_PATH || '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', headless:true, args:['--disable-gpu','--use-mock-keychain','--password-store=basic']});
        await test({browser, page, url, errors, external});
    } catch(e) {
        console.error(e);
        process.exitCode=1;
    } finally {
        if(errors.length) console.error(errors);
        if(external.size) console.error([...external]);
        if(browser) await browser.close();
        server.close();
    }
};
