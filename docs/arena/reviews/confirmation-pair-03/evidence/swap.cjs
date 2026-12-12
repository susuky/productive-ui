module.exports=async({p,side,touch,log,wait,click,txt,role,b,enter,key,shot,snap,geom,data,focus})=>{
 const a=side==='A',path=role('textbox','Path'),name=role('textbox','Version name'),save=b('Save version'),original='M 8.5 12 L 24 12 Q 48 25.125 72 12 L 87.5 12 L 87.5 68 L 8.5 68 Z',deep=original.replace('25.125','44.75')
 const state=async l=>log(l, (await snap()).split('\n').filter(u=>/Outer|Deeper|version name|status|compare|working path|in editor/i.test(u)).map(u=>u.trim()).join(' | '))
 const versions=async()=>{if(!await b(/^Restore Outer/).isVisible()&&!await name.isVisible()){await click(b(/^Versions/).first());await wait()}}
 const edit=async s=>{if(!await path.isVisible())await click(b('Path').first());await click(path);await path.fill(s);await key('Tab');await wait();await click(b('Zoom to Fit'))}
 const make=async s=>{if(a)await click(save);else if(touch)await versions();await name.fill(s);await key('Enter');await wait()}
 await edit(original);await make('Outer');await edit(deep);await make('Deeper')
 if(await b(/^Compare.*Outer/).isVisible())await click(b(/^Compare.*Outer/))
 await state('before reload');await p.reload();await wait(520);await state('loaded');await versions()
 if(await b(/^Compare.*Outer/).isVisible())await click(b(/^Compare.*Outer/))
 await click(b('Zoom to Fit'));await state('matched');await shot('before')
 await click(b('Restore Outer'));await wait(330);await state('restored reference');await shot('restored')
 await versions()
 if(await b(/^Compare.*Deeper/).isVisible())await click(b(/^Compare.*Deeper/))
 await state('compared opposite');await shot('opposite')
 await click(b('Download as SVG'));await wait(400);log('opposite print',await data(b('Download'),'outer.svg'))
}
