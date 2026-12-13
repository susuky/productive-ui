const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const check = require('./browser.cjs')
const run = 'output/' + process.argv[2]
const key='room-ledger/v1'
const state = p=> p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
const shot = async (p,name)=> {
  await p.waitForTimeout(160)
  await p.screenshot({path:run+'/'+name+'.png'})
}
check(async(browser,url)=>{
  const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
  p.setDefaultTimeout(2800)
  await p.goto(url+'site/')
  await p.locator('#file').setInputFiles('input/samples/evening-shift.json')
  await p.getByText('已匯入工作檔').waitFor()
  await p.tap('#note')
  await p.setViewportSize({width:320,height:290})
  await p.keyboard.press('End')
  await p.keyboard.insertText('。')
  await shot(p,'height-290')
  const save=await p.locator('#save').boundingBox()
  console.log('輸入備註，縮短到 320 × 290，儲存鍵下緣',save.y+save.height)
  if (save.y+save.height>290) process.exitCode=1
  await p.tap('#save')
  await p.setViewportSize({width:320,height:568})
  const sample=JSON.parse(await fs.readFile('input/samples/evening-shift.json'))
  assert.equal((await state(p)).rooms.at(-1).note.includes('。'),true)
  const ledger={
    format:key,
    rooms:[
      {id:'a',floor:'B1',name:'001',note:'  \r\n  行李櫃  \r\n  ',status:'待修'},
      {id:'a-2',floor:'6F',name:'交誼廳',note:'6F',status:'待檢'},
      {id:'b',floor:'B1',name:'交誼廳',note:'地下室',status:'完成'},
      {id:'pent',floor:'12F',name:'東側家庭套房',note:' 標記 📌\n等待修繕人員回覆',status:'待檢'}
    ],
    selectedId:'pent',filters:{floor:'all',status:'all'},undo:null
  }
  await p.locator('#file').setInputFiles({name:'more.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(ledger))})
  await p.locator('#name').getByText('東側家庭套房').waitFor()
  await shot(p,'long-name')
  console.log('長名稱與三樓層',await p.locator('#room').boundingBox(),await p.locator('#list').boundingBox())
  await p.tap('#next')
  assert.equal((await state(p)).selectedId,'a')
  await p.tap('label.done')
  await p.tap('#save')
  assert.equal((await state(p)).rooms[0].note,ledger.rooms[0].note)
  await p.tap('#next')
  assert.equal((await state(p)).selectedId,'a-2')
  await p.tap('#next')
  assert.equal((await state(p)).selectedId,'b')
  console.log('PASS 自訂樓層、非連續排列、前導零、相同房名、只改狀態保留 CRLF 與空格。')
  await p.tap('label.repair')
  await p.fill('#note','草稿')
  const dismissed=new Promise(resolve=>p.once('dialog',async d=>{await d.dismiss();resolve()}))
  await p.selectOption('#filter','待檢')
  await dismissed
  assert.equal(await p.inputValue('#filter'),'all')
  assert.equal(await p.inputValue('#note'),'草稿')
  p.once('dialog',d=>d.accept())
  await p.selectOption('#floor','12F')
  assert.equal((await state(p)).selectedId,'pent')
  assert.equal((await state(p)).rooms[2].note,'地下室')
  console.log('PASS 捨棄提示取消後草稿與篩選保留，確認則按新篩選選房。')
  await p.close()
})
