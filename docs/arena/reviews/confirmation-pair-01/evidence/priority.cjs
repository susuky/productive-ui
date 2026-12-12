module.exports=async({p,side,touch,log,wait,click,txt,role,b,enter,key,shot,snap,geom,data,focus})=>{
 const search=p.getByRole('searchbox'),list=p.getByRole('list'),item=list.getByRole('button',{name:/NGC 884/}).first(), earlier=b(/Move NGC 884 (up|earlier)/).first()
 const info=async(label)=>log(label,(await snap()).split('\n').filter(l=>/button .*?(884|next|earlier|return|make|up|skip)|status:/.test(l.toLowerCase())).map(t=>t.trim()).join(' | '))
 await click(search);await search.fill('NGC 884');await wait(200)
 await info('filtered');await click(item);await wait(200);await info('selected')
 await shot('choices')
 if(await b(/make next/i).isVisible())await click(b(/make next/i))
 else if(await earlier.isEnabled())for(let i=0;i<4;i++)await click(earlier)
 else {await search.fill('');for(let i=0;i<4;i++)await click(earlier)}
 await wait();await info('promoted');await shot('promoted')
 if(!await b(/mark.*observed/i).first().isVisible())await click(item)
 await click(b(/mark.*observed/i).first());await wait();await click(b(/^(up )?next/i).last())
 await wait();await info('advanced');await shot('advanced')
}
