require('./lab.cjs')(async({browser,before})=>{
const p=await browser.newPage({viewport:{width:360,height:600},isMobile:true,hasTouch:true});
await p.goto(before);await p.tap('#sample');await p.waitForSelector('#rows tr');await p.screenshot({path:'output/original.png'});
console.log('mobile',await p.evaluate(()=>[document.querySelector('.table').clientWidth,document.querySelector('.table').scrollWidth,editor.getBoundingClientRect().y,document.querySelector('#rows button').getBoundingClientRect().x]));
await p.selectOption('#session','all');await p.fill('#query','jOrDaN');console.log(await p.locator('tr').allInnerTexts());
await p.getByRole('button',{name:/C109/}).tap();await p.check('#checked');await p.fill('#notes','確認已到');await p.tap('#save');
const get=()=>p.evaluate(()=>{const {attendees,selectedId,undo}=JSON.parse(localStorage['checkin-desk/v1']);return [selectedId,attendees.find(v=>v.id===selectedId),undo]});console.log(await get());await p.tap('#undo');console.log(await get());
})
