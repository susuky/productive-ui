const {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']})
const page=await browser.newPage({viewport:{width:320,height:480},isMobile:true,hasTouch:true})
for(const style of ['pool','board']){
await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{background:#e8f1f5;color:#092846;font-family:Arial;margin:12px}
header{padding:16px 0;font-size:18px;font-weight:bold;letter-spacing:-.4px;}
article{overflow:hidden;border-radius:10px;box-shadow:0 1px 3px #0a41561f;background:white}
header span,h2 span{float:right;font-weight:400;font-size:13px;line-height:21px;}
h2{font-size:20px;letter-spacing:-.5px;padding:14px 16px;background:#092846;color:white;margin:0}
h2 span{color:#82f2ef}
section{display:grid;grid-template-columns:42px 1fr auto;gap:11px;position:relative;align-items:center;height:58px;padding-right:12px;}
small{display:block;font-size:12px;color:#425c75;margin-top:3px}
em{font:bold 15px 'Liberation Mono'}
i{font:bold italic 20px Arial;color:white;text-align:center;background:#005877;}
.pool section{background:linear-gradient(100deg,#a9e6ef,#e6fafd 31%,#f2fbfd)}
.pool section+section:before{content:'';position:absolute;inset:-1px 0 auto 0;height:3px;background:repeating-linear-gradient(90deg,transparent 0 6px,#ffffff 6px 7px),linear-gradient(90deg,#d15e42 16%,#7acdda 16% 83%,#dc624b 83%)}
.pool i{align-content:center;height:47px;border-radius:0 4px 4px 0;box-shadow:0 2px #06253d}
.board section{border-bottom:1px solid #d3dee9}
.board i{height:100%;align-content:center;background:#ccf4f9;color:#005877;}
.board section:before{content:'';position:absolute;left:41px;height:100%;width:3px;background:repeating-linear-gradient(#31b8c8 0 5px,white 5px 6px)}
</style><body class="${style}"><header>50 m Freestyle <span>12 entries</span></header><article><h2>Heat 2 <span>6 swimmers</span></h2>
${[['Emma Chen','West','005','33.05'],['Noah Lin','North, Masters','002','31.85'],['Liam Wu','East','004','30.90'],['Chloe Huang','North','009','31.20'],['Ava Chen','North','001','32.40'],['Oliver Tsai','South','008','32.95']].map(([name,team,id,t],i)=>`<section><i>${i+1}</i><div><b>${name}</b><small>${team} · S${id}</small></div><em>00:${t}</em></section>`).join('')}</article>`)
await page.screenshot({path:'output/'+style+'.png'})
}
await browser.close()
})()
