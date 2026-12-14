const host=require('./host.cjs');
host(async({url,open})=>{
await Promise.all([[1440,900],[390,640],[320,480]].map(async([w,h])=>{
const p=await open(w,h),click=s=>p.locator(s)[w<600?'tap':'click']();
await p.goto(url+'#fixtures/workshop.sqlite');await p.waitForSelector('#result tr');
const shot=async n=>{const file='output/'+(process.argv[2]||'')+n+'-'+w+'.png'; console.log(file,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,editor.value,document.querySelector('#persistence').textContent]));await p.screenshot({path:file})};
await shot('initial');
await click('#save-query');await p.fill('#query-name','Attendees');await click('#submit-query');
await click('#save-query');await p.fill('#query-name','Bookings · confirmed');await p.fill('#query-note','Paid seats only\n核對金額與姓名');await click('#submit-query');
await p.fill('#editor',"SELECT title, name, paid_twd\nFROM confirmed_roster\nORDER BY title;");
await click('#execute');await p.waitForTimeout(180);await shot('active');
if(w===320){await click('#browse');await shot('browse');await click('#switcher .close');await click('#edit-query');await shot('edit');await click('#cancel');await click('#workspace');await shot('files');}
}));
});
