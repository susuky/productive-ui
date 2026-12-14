module.exports=({s,dir,log,keys,a,p,mobile,loc,b,txt,wait,hit,fill,choose,down})=>({
 load:async file=>{await hit('#filesButton');await choose('#importWork',file)},
 save:async (tag,csv=false)=>{await hit('#filesButton');return down(csv?'#exportRows':'#exportWork',tag)},
 begin:()=>hit('#newLoan'),
 person:id=>hit(b(new RegExp('^.+ '+id+'$'))),
 tool:id=>hit(b(new RegExp('^[^·]+ · '+id+'$'))),
 review:async()=>{if(mobile)await hit(b(/^Review/))},
 dates:async(due,note)=>{await fill('#due',due);await fill('#note',note)},
 commit:()=>hit(b(/^Check out/)),
 ret:id=>hit(b(new RegExp('Return .*'+id))),
 find:id=>fill('#search',id)
})
