'use strict'
const Fair = (() => {
  function cents(value) {
    const text=String(value).trim()
    if(!/^(?:\d+|\d*\.\d{1,2})$/.test(text))throw Error('Enter a positive amount with up to two decimals.')
    const [whole,fraction='']=text.split('.')
    const amount=Number(whole)*100+Number(fraction.padEnd(2,'0'))
    if(!Number.isSafeInteger(amount))throw Error('Amount is too large.')
    return amount
  }
  // Quotients and all amounts are integer cents. The running shortfall
  // only chooses which diner receives a leftover cent on the next line.
  function distribute(amount, weights, shortfall) {
    const sum=BigInt(weights.reduce((a,b)=>a+b,0))
    if(!sum)throw Error('Choose at least one diner for every item.')
    const fractions=[]
    const parts=weights.map((w,i)=>{
      const product=BigInt(amount)*BigInt(w)
      fractions[i]=product%sum
      shortfall[i]+=Number(fractions[i])/Number(sum)
      return Number(product/sum)
    })
    let remaining=amount-parts.reduce((a,b)=>a+b,0)
    const order=weights.map((_,i)=>i).filter(i=>fractions[i]>0n)
      .sort((a,b)=>Math.abs(shortfall[b]-shortfall[a])<1e-10?a-b:shortfall[b]-shortfall[a])
    for(const i of order){
      if(!remaining)break
      parts[i]++
      shortfall[i]--
      remaining--
    }
    return parts
  }
  // Restaurant payments are independent of the dish shares and discount.
  function settle(paid,{net,total,difference}) {
    if(!Array.isArray(paid)||paid.length!==net.length||paid.some(v=>!Number.isSafeInteger(v)||v<0))throw Error('Check the amount paid by each diner.')
    const sum=paid.reduce((a,b)=>a+b,0)
    if(!Number.isSafeInteger(sum))throw Error('Payments are too large.')
    const gap=total-sum,transfers=[]
    if(gap||difference)return {gap,transfers}
    const owing=[],receiving=[]
    net.forEach((share,i)=>{
      const due=share-paid[i]
      if(due)(due>0?owing:receiving).push({i,left:Math.abs(due)})
    })
    const largestFirst=(a,b)=>b.left-a.left
    owing.sort(largestFirst)
    receiving.sort(largestFirst)
    let j=0
    for(const payer of owing)while(payer.left){
      const recipient=receiving[j]
      const amount=Math.min(payer.left,recipient.left)
      transfers.push({from:payer.i,to:recipient.i,amount})
      payer.left-=amount
      recipient.left-=amount
      if(!recipient.left)j++
    }
    return {gap,transfers}
  }
  function split(bill) {
    const {people,items,discount,mode,expected}=bill
    const zeros=()=>people.map(()=>0)
    const gross=zeros(), owed=zeros(), rows=[]
    let subtotal=0
    for(const item of items) {
      if(!Number.isSafeInteger(item.amount)||item.amount<=0)throw Error('Price must be greater than zero.')
      if(item.shares.length!==people.length||item.shares.some(w=>!Number.isSafeInteger(w)||w<0||w>999))throw Error('Use whole shares from 0 to 999.')
      subtotal+=item.amount
      if(!Number.isSafeInteger(subtotal))throw Error('Total is too large.')
      const shares=distribute(item.amount,item.shares,owed)
      shares.forEach((c,i)=>gross[i]+=c)
      rows.push(shares)
    }
    if(!Number.isSafeInteger(discount)||discount<0)throw Error('Enter the discount as a positive number.')
    if(mode==='percent' && discount>10000)throw Error('Discount must be at most 100%.')
    const off=mode==='percent'?Number((BigInt(subtotal)*BigInt(discount)+5000n)/10000n):discount
    if(off>subtotal)throw Error('Reduce the discount to fit the subtotal first.')
    const credit=off?distribute(off,gross,zeros()):zeros()
    const net=gross.map((v,i)=>v-credit[i])
    const total=subtotal-off
    const result={rows,subtotal,gross,off,credit,net,total,difference:expected===null?0:expected-total}
    if(bill.paid!==undefined)result.settlement=settle(bill.paid,result)
    return result
  }
  function verify(bill) {
    const {name,currency,people,items,mode,expected}=bill
    if(typeof name!=='string'||!name.trim()||!['USD','EUR','GBP','TWD','CAD','AUD','HKD'].includes(currency)||
      !['amount','percent'].includes(mode)||!(expected===null||Number.isSafeInteger(expected)&&expected>=0)||
      !Array.isArray(people)||people.length<2||people.some(p=>typeof p!=='string'||!p.trim())||
      new Set(people.map(n=>n.trim().toLowerCase())).size!==people.length||!Array.isArray(items)||
      items.some(i=>typeof i.name!=='string'||!i.name.trim()||!Array.isArray(i.shares)))throw Error('Check the receipt name, currency and diners.')
    return split(bill)
  }
  const decimal=n=>(n<0?'-':'')+Math.floor(Math.abs(n)/100)+'.'+String(Math.abs(n)%100).padStart(2,'0')
  function csv(bill) {
    const s=split(bill)
    const quote=text=>'"'+String(text).replaceAll('"','""')+'"'
    const rows=[['Receipt','Item',bill.currency,...bill.people],
      ...bill.items.map((item,i)=>[bill.name,item.name,decimal(item.amount),...s.rows[i].map(decimal)]),
      [bill.name,'Subtotal',decimal(s.subtotal),...s.gross.map(decimal)],
      [bill.name,'Discount',decimal(-s.off),...s.credit.map(v=>decimal(-v))],
      [bill.name,'Total',decimal(s.total),...s.net.map(decimal)]]
    return rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n'
  }
  return {cents,split,verify,decimal,csv,settle}
})()
