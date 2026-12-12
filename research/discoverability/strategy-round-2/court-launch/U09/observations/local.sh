export NODE_PATH=/home/nvidia/ping/productive-ui/node_modules
export TMPDIR="$PWD/observations"
set -eu
python3 -m http.server 42109 --directory site/productive-ui/apps/court-score --bind 127.0.0.1 > observations/local-http.log 2>&1 &
pid=$!
trap 'kill "$pid"; wait "$pid" || true' EXIT
sleep .3
node - <<'JS'
const { chromium }=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{const b=await chromium.launch({headless:true,args:['--disable-gpu']})
const output={time:new Date(),browser:b.version(),steps:[]}
try{
const p=await b.newPage({viewport:{width:390,height:640},hasTouch:true,isMobile:true})
p.setDefaultTimeout(4000)
await p.goto('http://127.0.0.1:42109/#deuce')
await p.locator('#event').filter({hasText:'Practice'}).waitFor()
const snapshot=async()=>{const s=await p.locator('body').innerText();output.steps.push(s);console.log(s.slice(0,350))}
await snapshot()
await p.locator('.point').first().tap();await p.locator('.point').first().tap()
await snapshot()
const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#download').tap()])
await download.saveAs('observations/local-download.json')
assert.deepEqual(require('./observations/local-download.json'),require('./site/productive-ui/apps/court-score/handoff.json'))
const q=await b.newPage({viewport:{width:320,height:480},hasTouch:true,isMobile:true})
q.setDefaultTimeout(4000);await q.goto('http://127.0.0.1:42109/')
const [choose]=await Promise.all([q.waitForEvent('filechooser'),q.locator('#open').tap()]);await choose.setFiles('observations/local-download.json')
await q.locator('#game').filter({hasText:'Game 2'}).waitFor()
await q.locator('#undo').tap()
await q.locator('.point').last().tap()
output.steps.push(await q.locator('body').innerText())
assert.deepEqual(await q.locator('.score').allTextContents(),['11','11'])
assert.deepEqual(await q.locator('.flag').allTextContents(),['','Serving'])
output.passed=true
} catch(e){output.error=e.stack;console.error(e);process.exitCode=1}finally{fs.writeFileSync('observations/local.json',JSON.stringify(output,null,2));await b.close()}
})()
JS
