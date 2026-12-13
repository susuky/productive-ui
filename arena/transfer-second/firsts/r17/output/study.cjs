const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu']})
try{
const page=await browser.newPage({viewport:{width:640,height:430}})
const swimmers=[['Lucas Kao','East · S010','00:37.00'],['Ethan Lee','West · S006','00:35.60'],['Mila Wong','East · S003','00:34.20'],['Zoe Wang','West · S011','00:34.75'],['Ava Chen','South · S007','00:36.15'],['Leo Yang','South · S012','Unseeded']]
await page.setContent('<style>*{box-sizing:border-box}body{display:flex;background:#e6f0f7;color:#082546;margin:0;font:15px Arial}section{margin:6px;width:308px;background:white}header{background:#0a4179;color:white;padding:12px;font-size:22px;font-weight:bold}div{display:flex;align-items:center;gap:9px;border-bottom:1px solid #cadbe7}i{background:#e0f6ff;border-left:5px solid #2773ed;font:bold 20px Arial;width:36px;text-align:center;line-height:60px}i.mid{border-color:#ffce46}b{flex:1}small{display:block;margin-top:4px;font-weight:400;color:#586879}strong{font:600 15px monospace;margin-right:10px}.b i{background:#0f437c;border:none;color:white;line-height:30px;border-radius:100%}.b div{height:61px;padding-left:8px}.b small{display:inline}</style>'+['a','b'].map(c=>'<section class="'+c+'"><header>Heat 01</header>'+swimmers.map(([n,t,s],i)=>'<div><i class="'+([2,3].includes(i)?'mid':'')+'">'+(i+1)+'</i><b>'+n+' <small>'+t+'</small></b><strong>'+s+'</strong></div>').join('')+'</section>').join(''))
await page.screenshot({path:'output/study.png'})
}finally{await browser.close()}
})()
