const {chromium} = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const assert = require('node:assert/strict');

const sizes = [[1440,900],[390,640],[320,480]];
const pages = [];
const mime = {html:'text/html', js:'text/javascript', css:'text/css', json:'application/json', svg:'image/svg+xml'};
async function run(test) {
  const server = http.createServer((req,res)=>{
    const file = req.url.split('/').pop() || 'index.html';
    if (!fs.readdirSync('site').includes(file)) return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]+'; charset=utf-8'});
    res.end(fs.readFileSync('site/'+file));
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + '/rehearsal/test/index.html';
  let browser, otherBrowser;
  try {
    browser = await chromium.launch({args:['--disable-gpu']});
    otherBrowser = await chromium.launch({args:['--disable-gpu']});
    for (const [width,height] of sizes) {
      const mobile = width < 800;
      const contextOptions = {viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US'};
      async function makeContext(engine=otherBrowser) {
        const context = await engine.newContext(contextOptions);
        context.setDefaultTimeout(3000);
        await context.route('**/*', r => {
          if (new URL(r.request().url()).origin === origin) return r.continue();
          console.log('BLOCKED',r.request().url());
          return r.abort();
        });
        context.on('page', p => p.on('pageerror', e=>console.error('PAGE ERROR', e)));
        return context;
      }
      const context = await makeContext(browser);
      async function open(c=context) {
        const page = await c.newPage();
        pages.push(page);
        await page.goto(url);
        await page.waitForSelector('#readout .big');
        const actual=await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,devicePixelRatio,navigator.language]);
        console.log('Viewport',actual.join(' '));
        assert.deepEqual(actual,[width,height,width,height,1,'en-US']);
        return page;
      }
      const page = await open();
      await test({page,context,width,height,mobile,open,makeContext,assert});
      await context.close();
    }
  } catch(err) {
    const page=pages.filter(p=>!p.isClosed()).at(-1);
    if(page&&!fs.existsSync('output/first-failure.png')) await page.screenshot({path:'output/first-failure.png'});
    console.error(err);
    process.exitCode=1;
  } finally {
    await otherBrowser?.close();
    await browser?.close();
    server.close();
  }
}
module.exports=run;
