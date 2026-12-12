module.exports=async({p,side,touch,log,wait,click,txt,role,b,enter,key,shot,snap,geom,data,focus})=>{
 const a=side==='A',path=role('textbox','Path'),short=async()=> (await snap()).split('\n').filter(l=>/version|Restore|Compare|Zoom|Download|notch|dialog|alert|tab |Undo|Redo|Save|cancel|Choose|name|Export|SVG|\.svg|Open|file|path order/i.test(l)).map(l=>l.trim()).join(' | ')
 const switchTab=async name=>click(p.getByRole('tab',{name}).or(b(name)).first())
 log('initial',await short())
 await click(path); await path.fill('M 8.5 12 L 24 12 Q 48 25.125 72 12 L 87.5 12 L 87.5 68 L 8.5 68 Z');await key('Tab');await wait(400)
 if(!a&&touch)await switchTab(/^Versions/)
 if(a)await click(b(/^Save version/i))
 await wait();log('name it',await short(),await focus());await shot('name')
 let input=role('textbox',/name/i).first();if(await input.isVisible()){await input.fill('Outer');await key('Enter');await wait();log('named',await short());await shot('named')}
 await key('Escape')
 if(await b(/download|export/i).first().isVisible()){await click(b(/download|export/i).first());await wait();log('download', (await snap()).slice(-950))}
}
