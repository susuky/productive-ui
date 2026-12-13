const {products,sizes,fs}=require('./harness.cjs')
const evidence=products.flatMap(a=>sizes.flatMap(s=>['initial','edited'].map(stage=>'visual/'+a+'/'+s.join('x')+'-'+stage+'.png')))
const v={reviewer:'匿名評審／標籤紙第 3 組',group:3,judgedAt:new Date().toISOString(),token:null,cost:null,entryOrder:products,visualOrder:[['Q25'],['Q02'],['Q01'],['Q21']],visualReason:'Q25 的右列保留兩張票的圖案、完整名稱和日期，320×480 改名後會折行，仍可對照選框、111／16 和全部尺寸。Q02 的橫向票列同樣清楚，桌面有四角控制點與大預覽，390×844 紙張也較大，唯 320×480 提交後只留紙張底部。Q01 在五尺寸都能同看選框與完整編輯欄，但最矮手機的整張紙僅約 88 px 寬，讀兩日期須打開 Stickers，320 寬文字欄末尾被截。Q21 於 390×844 的紙張大且清楚，320×480 提交後票券和工具列都捲出視窗，選取標題也只剩 Studio pass ·…，日期必須逐一核對或展開清單。',evidence}
for(let path of evidence)if(!fs.existsSync(path))throw Error(path)
fs.writeFileSync('visual-first.json',JSON.stringify(v,null,2)+'\n',{flag:'wx'})
console.log(v.judgedAt)
