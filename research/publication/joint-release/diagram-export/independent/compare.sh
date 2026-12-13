#!/bin/sh
set -eu
work=.artifacts/joint-iteration/export-diagram-review/independent
dest="$work/before"
mkdir -p "$dest/repeat"
git show HEAD:skills/productive-ui/scripts/export-diagram.mjs > "$dest/export-diagram.mjs"
cp "$work/inputs/brand.css" "$dest/repeat/styles.css"
for width in 1000 1280
do
  node "$dest/export-diagram.mjs" "$work/inputs/native.json" --out "$dest/repeat" --title 預約館藏與跨館調閱 --caption 有書時通知取件，缺書時改申請館際調閱。 --audience 給竹風書房值班館員 --lang zh-Hant --page 0 --width "$width" --css "$dest/repeat/styles.css" > "$dest/repeat-$width.json"
done
node "$dest/export-diagram.mjs" "$work/inputs/rendered.json" --out "$dest/rendered" --title 預約館藏與跨館調閱 --caption 有書時通知取件，缺書時改申請館際調閱。 --audience 給竹風書房值班館員 --lang zh-Hant --page 1 --width 1000 --css "$work/inputs/brand.css" > "$dest/rendered.json"
node --input-type=module - "$work" <<'NODE'
import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const work=process.argv[2]
const dir=work+'/before'
const read=filename=>readFile(filename,'utf8')
const out={source:'HEAD:skills/productive-ui/scripts/export-diagram.mjs',originalCSS:await read(work+'/inputs/brand.css')===await read(dir+'/repeat/styles.css')}
const browser=await chromium.launch({headless:true})
try{
 for(const [name,width] of [['repeat',1280],['rendered',1000]]){
   const page=await browser.newPage({viewport:{width,height:700}})
   await page.goto(pathToFileURL(dir+'/'+name+'/index.html').href)
   await page.evaluate(async()=>{await document.fonts.ready;await document.querySelector('img').decode()})
   out[name]=await page.evaluate(()=>{const v=document.querySelector('.diagram-viewport');return {main:document.querySelector('main').clientWidth,scrollWidth:v.scrollWidth,viewport:v.clientWidth}})
   await page.screenshot({path:dir+'/'+name+'.png',fullPage:true})
   await page.close()
 }
}finally{await browser.close()}
await writeFile(dir+'/checks.json',JSON.stringify(out,null,2)+'\n')
console.log(out)
NODE

